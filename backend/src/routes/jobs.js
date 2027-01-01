import crypto from 'crypto';
import { Router } from 'express';
import multer from 'multer';
import { supabaseAdmin, isSupabaseConfigured } from '../config/supabase.js';
import { env } from '../config/env.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { detectAllowedFileType } from '../utils/magicBytes.js';
import { uploadPrivateDocument, createSignedDownloadUrl } from '../services/storageService.js';
import { validatePrintSettings } from '../validators/printSettingsValidator.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.maxUploadMb * 1024 * 1024 },
});

function generateJobCode() {
  return `PE-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

// POST /api/jobs — Anonymous customer print job submission
router.post('/', upload.single('file'), async (req, res, next) => {
  try {
    if (!isSupabaseConfigured) {
      return res.status(503).json({ error: 'Database is not configured yet' });
    }

    const shopCode = String(req.body.shopCode || '').trim().toUpperCase();
    if (!/^[A-Z0-9_-]{3,32}$/.test(shopCode)) {
      return res.status(400).json({ error: 'Invalid shopCode' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Document file is required' });
    }

    const detected = detectAllowedFileType(req.file.buffer);
    if (!detected) {
      return res.status(400).json({
        error: 'Unsupported or invalid file content. Only PDF, JPG, JPEG, and PNG are allowed.',
      });
    }

    let parsedSettings = {};
    try {
      parsedSettings = req.body.settings ? JSON.parse(req.body.settings) : {};
    } catch {
      return res.status(400).json({ error: 'settings must be valid JSON' });
    }

    const validation = validatePrintSettings(parsedSettings);
    if (!validation.valid) {
      return res.status(400).json({ error: 'Invalid print settings', details: validation.errors });
    }

    const { data: shop, error: shopError } = await supabaseAdmin
      .from('shops')
      .select('id, is_active, retention_hours')
      .eq('shop_code', shopCode)
      .single();

    if (shopError || !shop) {
      return res.status(404).json({ error: 'Shop not found' });
    }
    if (!shop.is_active) {
      return res.status(403).json({ error: 'Shop is currently inactive' });
    }

    const idempotencyKey = req.headers['idempotency-key']
      ? String(req.headers['idempotency-key']).slice(0, 128)
      : null;

    if (idempotencyKey) {
      const { data: existing } = await supabaseAdmin
        .from('print_jobs')
        .select('job_code, tracking_token, status')
        .eq('shop_id', shop.id)
        .eq('idempotency_key', idempotencyKey)
        .maybeSingle();

      if (existing) {
        return res.status(200).json({
          duplicate: true,
          jobCode: existing.job_code,
          trackingToken: existing.tracking_token,
          status: existing.status,
        });
      }
    }

    const { storagePath, sha256Hash } = await uploadPrivateDocument({
      shopId: shop.id,
      buffer: req.file.buffer,
      mimeType: detected.mime,
      ext: detected.ext,
    });

    const jobCode = generateJobCode();
    const expiresAt = new Date(Date.now() + (shop.retention_hours || 24) * 3600 * 1000).toISOString();

    const { data: job, error: jobError } = await supabaseAdmin
      .from('print_jobs')
      .insert({
        job_code: jobCode,
        shop_id: shop.id,
        idempotency_key: idempotencyKey,
        customer_label: req.body.customerLabel ? String(req.body.customerLabel).slice(0, 60) : null,
        status: 'PENDING',
      })
      .select('id, job_code, tracking_token, status')
      .single();

    if (jobError) throw jobError;

    await supabaseAdmin.from('print_files').insert({
      job_id: job.id,
      storage_path: storagePath,
      original_name: String(req.file.originalname || `document.${detected.ext}`).slice(0, 200),
      mime_type: detected.mime,
      file_size_bytes: req.file.size,
      sha256_hash: sha256Hash,
      expires_at: expiresAt,
    });

    await supabaseAdmin.from('print_settings').insert({
      job_id: job.id,
      ...validation.settings,
    });

    await supabaseAdmin.from('print_logs').insert({
      job_id: job.id,
      actor_type: 'CUSTOMER',
      event: 'JOB_SUBMITTED',
      details_json: { shopCode, mimeType: detected.mime },
    });

    return res.status(201).json({
      jobCode: job.job_code,
      trackingToken: job.tracking_token,
      status: job.status,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/jobs/my — List jobs for the currently authenticated shop owner's shop
router.get('/my', requireAuth, async (req, res, next) => {
  try {
    if (!isSupabaseConfigured) {
      return res.status(503).json({ error: 'Database is not configured yet' });
    }

    let query = supabaseAdmin.from('shops').select('id, shop_code, name');
    if (req.user.role !== 'SUPER_ADMIN') {
      query = query.eq('owner_id', req.user.id);
    }

    const { data: shops, error: shopError } = await query.limit(1);
    if (shopError || !shops?.length) {
      return res.status(404).json({ error: 'No shop assigned to this account' });
    }

    const shop = shops[0];
    const { data: jobs, error } = await supabaseAdmin
      .from('print_jobs')
      .select(`
        id,
        job_code,
        status,
        created_at,
        error_message,
        print_files ( original_name, mime_type, file_size_bytes ),
        print_settings ( color_mode, paper_size, copies, page_range, print_sides, orientation, pages_per_sheet )
      `)
      .eq('shop_id', shop.id)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    res.set('Cache-Control', 'no-store');
    return res.json({ shop, jobs: jobs || [] });
  } catch (err) {
    next(err);
  }
});

// GET /api/jobs/shop/:shopCode — List jobs with file & settings for a shop (local dev preview)
router.get('/shop/:shopCode', async (req, res, next) => {
  try {
    if (!isSupabaseConfigured) {
      return res.status(503).json({ error: 'Database is not configured yet' });
    }

    const shopCode = String(req.params.shopCode || '').trim().toUpperCase();
    const { data: shop, error: shopError } = await supabaseAdmin
      .from('shops')
      .select('id, shop_code, name')
      .eq('shop_code', shopCode)
      .single();

    if (shopError || !shop) {
      return res.status(404).json({ error: 'Shop not found' });
    }

    const { data: jobs, error } = await supabaseAdmin
      .from('print_jobs')
      .select(`
        id,
        job_code,
        status,
        created_at,
        error_message,
        print_files ( original_name, mime_type, file_size_bytes ),
        print_settings ( color_mode, paper_size, copies, page_range, print_sides, orientation, pages_per_sheet )
      `)
      .eq('shop_id', shop.id)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    res.set('Cache-Control', 'no-store');
    return res.json({ shop, jobs: jobs || [] });
  } catch (err) {
    next(err);
  }
});

// GET /api/jobs/:id/view — Short-lived signed URL for private document preview
router.get('/:id/view', async (req, res, next) => {
  try {
    if (!isSupabaseConfigured) {
      return res.status(503).json({ error: 'Database is not configured yet' });
    }
    const { data: file, error } = await supabaseAdmin
      .from('print_files')
      .select('storage_path, original_name')
      .eq('job_id', req.params.id)
      .is('deleted_at', null)
      .single();

    if (error || !file) {
      return res.status(404).json({ error: 'Document not found or expired' });
    }

    const signedUrl = await createSignedDownloadUrl(file.storage_path, 60);
    return res.json({ url: signedUrl, name: file.original_name, expiresInSeconds: 60 });
  } catch (err) {
    next(err);
  }
});

// GET /api/jobs/track/:token — Customer tracking via unguessable token
router.get('/track/:token', async (req, res, next) => {
  try {
    if (!isSupabaseConfigured) {
      return res.status(503).json({ error: 'Database is not configured yet' });
    }
    const token = String(req.params.token || '').trim();
    if (token.length < 16) {
      return res.status(400).json({ error: 'Invalid tracking token' });
    }

    const { data, error } = await supabaseAdmin.rpc('get_job_status_by_token', {
      p_tracking_token: token,
    });

    if (error || !data || data.length === 0) {
      return res.status(404).json({ error: 'Print job not found' });
    }

    return res.json({ job: data[0] });
  } catch (err) {
    next(err);
  }
});

// POST /api/jobs/:id/print — Shop owner approves & locks job for printing
router.post('/:id/print', requireAuth, requireRole('SHOP_OWNER', 'SUPER_ADMIN'), async (req, res, next) => {
  try {
    const jobId = req.params.id;
    const printerId = req.body.printerId || null;

    const { data: job, error: fetchError } = await supabaseAdmin
      .from('print_jobs')
      .select('id, shop_id, status, shops!inner(owner_id)')
      .eq('id', jobId)
      .single();

    if (fetchError || !job) {
      return res.status(404).json({ error: 'Print job not found' });
    }

    if (req.user.role !== 'SUPER_ADMIN' && job.shops.owner_id !== req.user.id) {
      return res.status(403).json({ error: 'You do not own this print job' });
    }

    // Atomic status lock prevents duplicate execution
    const { data: locked, error: lockError } = await supabaseAdmin
      .from('print_jobs')
      .update({
        status: 'QUEUED',
        printer_id: printerId,
        locked_at: new Date().toISOString(),
      })
      .eq('id', jobId)
      .eq('status', 'PENDING')
      .select('id, job_code, status')
      .maybeSingle();

    if (lockError) throw lockError;
    if (!locked) {
      return res.status(409).json({ error: `Job cannot be queued from status ${job.status}` });
    }

    await supabaseAdmin.from('print_logs').insert({
      job_id: jobId,
      actor_type: req.user.role,
      actor_id: req.user.id,
      event: 'JOB_QUEUED_FOR_PRINT',
      details_json: { printerId },
    });

    return res.json({ job: locked });
  } catch (err) {
    next(err);
  }
});

// POST /api/jobs/:id/cancel — Cancel eligible job
router.post('/:id/cancel', requireAuth, requireRole('SHOP_OWNER', 'SUPER_ADMIN'), async (req, res, next) => {
  try {
    const jobId = req.params.id;

    const { data: job, error: fetchError } = await supabaseAdmin
      .from('print_jobs')
      .select('id, status, shops!inner(owner_id)')
      .eq('id', jobId)
      .single();

    if (fetchError || !job) {
      return res.status(404).json({ error: 'Print job not found' });
    }

    if (req.user.role !== 'SUPER_ADMIN' && job.shops.owner_id !== req.user.id) {
      return res.status(403).json({ error: 'You do not own this print job' });
    }

    const { data: cancelled, error: cancelError } = await supabaseAdmin
      .from('print_jobs')
      .update({ status: 'CANCELLED' })
      .eq('id', jobId)
      .in('status', ['PENDING', 'QUEUED'])
      .select('id, job_code, status')
      .maybeSingle();

    if (cancelError) throw cancelError;
    if (!cancelled) {
      return res.status(409).json({ error: `Job cannot be cancelled from status ${job.status}` });
    }

    await supabaseAdmin.from('print_logs').insert({
      job_id: jobId,
      actor_type: req.user.role,
      actor_id: req.user.id,
      event: 'JOB_CANCELLED',
    });

    return res.json({ job: cancelled });
  } catch (err) {
    next(err);
  }
});

export default router;
