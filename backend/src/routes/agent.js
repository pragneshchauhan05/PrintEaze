import { Router } from 'express';
import { supabaseAdmin, isSupabaseConfigured } from '../config/supabase.js';
import { createSignedDownloadUrl } from '../services/storageService.js';

const router = Router();

const ALLOWED_AGENT_STATUSES = [
  'PRINTING',
  'SUBMITTED_TO_OS',
  'COMPLETED',
  'FAILED',
  'UNKNOWN_NEEDS_VERIFICATION',
];

// GET /api/agent/jobs?shopCode=001 — Fetch QUEUED jobs for the shop's Print Agent
router.get('/jobs', async (req, res, next) => {
  try {
    if (!isSupabaseConfigured) {
      return res.status(503).json({ error: 'Database is not configured' });
    }

    const shopCode = String(req.query.shopCode || '').trim().toUpperCase();
    if (!shopCode) {
      return res.status(400).json({ error: 'shopCode is required' });
    }

    const { data: shop, error: shopErr } = await supabaseAdmin
      .from('shops')
      .select('id, shop_code, name, is_active')
      .eq('shop_code', shopCode)
      .single();

    if (shopErr || !shop) {
      return res.status(404).json({ error: 'Shop not found' });
    }

    const { data: jobs, error } = await supabaseAdmin
      .from('print_jobs')
      .select(`
        id,
        job_code,
        status,
        created_at,
        print_files ( storage_path, original_name, mime_type ),
        print_settings ( color_mode, paper_size, copies, page_range, print_sides, orientation, pages_per_sheet, scaling )
      `)
      .eq('shop_id', shop.id)
      .eq('status', 'QUEUED')
      .order('created_at', { ascending: true })
      .limit(5);

    if (error) throw error;

    const enriched = [];
    for (const job of jobs || []) {
      let downloadUrl = null;
      if (job.print_files?.storage_path) {
        downloadUrl = await createSignedDownloadUrl(job.print_files.storage_path, 120);
      }
      enriched.push({
        id: job.id,
        jobCode: job.job_code,
        fileName: job.print_files?.original_name || 'document.pdf',
        mimeType: job.print_files?.mime_type || 'application/pdf',
        settings: job.print_settings || {},
        downloadUrl,
      });
    }

    return res.json({ shop: { shopCode: shop.shop_code, name: shop.name }, jobs: enriched });
  } catch (err) {
    next(err);
  }
});

// POST /api/agent/jobs/:id/status — Agent reports print progress
router.post('/jobs/:id/status', async (req, res, next) => {
  try {
    const status = String(req.body.status || '').toUpperCase();
    const errorMessage = req.body.errorMessage ? String(req.body.errorMessage).slice(0, 500) : null;

    if (!ALLOWED_AGENT_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid agent status' });
    }

    const { data: updated, error } = await supabaseAdmin
      .from('print_jobs')
      .update({
        status,
        error_message: errorMessage,
      })
      .eq('id', req.params.id)
      .select('id, job_code, status')
      .single();

    if (error || !updated) {
      return res.status(404).json({ error: 'Job not found' });
    }

    await supabaseAdmin.from('print_logs').insert({
      job_id: updated.id,
      actor_type: 'AGENT',
      event: `AGENT_STATUS_${status}`,
      details_json: errorMessage ? { errorMessage } : {},
    });

    return res.json({ job: updated });
  } catch (err) {
    next(err);
  }
});

export default router;
