import { Router } from 'express';
import { supabaseAdmin, isSupabaseConfigured } from '../config/supabase.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth, requireRole('SUPER_ADMIN'));

// GET /api/admin/overview
router.get('/overview', async (_req, res, next) => {
  try {
    if (!isSupabaseConfigured) {
      return res.status(503).json({ error: 'Database is not configured' });
    }

    const [{ data: shops, error: sErr }, { count: totalJobs }, { count: onlineAgents }] =
      await Promise.all([
        supabaseAdmin
          .from('shops')
          .select('id, shop_code, name, address, is_active, created_at, users!inner(email, full_name)')
          .order('created_at', { ascending: false }),
        supabaseAdmin.from('print_jobs').select('*', { count: 'exact', head: true }),
        supabaseAdmin
          .from('agent_devices')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'ONLINE'),
      ]);

    if (sErr) throw sErr;

    const list = shops || [];
    return res.json({
      stats: {
        totalShops: list.length,
        activeShops: list.filter((s) => s.is_active).length,
        totalJobs: totalJobs || 0,
        onlineAgents: onlineAgents || 0,
      },
      shops: list,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/shops — Create shop + owner account in one step
router.post('/shops', async (req, res, next) => {
  try {
    const shopCode = String(req.body.shopCode || '').trim().toUpperCase();
    const shopName = String(req.body.shopName || '').trim();
    const address = String(req.body.address || '').trim();
    const ownerName = String(req.body.ownerName || shopName).trim();
    const ownerEmail = String(req.body.ownerEmail || '').trim().toLowerCase();
    const ownerPassword = String(req.body.ownerPassword || '');

    if (!/^[A-Z0-9_-]{3,32}$/.test(shopCode)) {
      return res.status(400).json({ error: 'Shop code must be 3-32 letters, numbers, _ or -' });
    }
    if (!shopName || !ownerEmail || ownerPassword.length < 6) {
      return res.status(400).json({
        error: 'Shop name, owner email, and password (min 6 chars) are required.',
      });
    }

    // Create Auth user for shop owner
    const { data: createdAuth, error: authErr } = await supabaseAdmin.auth.admin.createUser({
      email: ownerEmail,
      password: ownerPassword,
      email_confirm: true,
    });
    if (authErr) {
      return res.status(400).json({ error: authErr.message });
    }

    const ownerId = createdAuth.user.id;

    // Insert public.users profile
    const { error: profileErr } = await supabaseAdmin.from('users').insert({
      id: ownerId,
      email: ownerEmail,
      full_name: ownerName,
      role: 'SHOP_OWNER',
      is_active: true,
    });
    if (profileErr) {
      return res.status(400).json({ error: profileErr.message });
    }

    // Insert shop
    const { data: shop, error: shopErr } = await supabaseAdmin
      .from('shops')
      .insert({
        owner_id: ownerId,
        shop_code: shopCode,
        name: shopName,
        address: address || null,
        is_active: true,
      })
      .select('id, shop_code, name, address, is_active, created_at')
      .single();

    if (shopErr) {
      return res.status(400).json({ error: shopErr.message });
    }

    return res.status(201).json({ shop });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/shops/:id/toggle — Activate / deactivate shop
router.patch('/shops/:id/toggle', async (req, res, next) => {
  try {
    const { data: existing, error: fetchErr } = await supabaseAdmin
      .from('shops')
      .select('id, is_active')
      .eq('id', req.params.id)
      .single();

    if (fetchErr || !existing) {
      return res.status(404).json({ error: 'Shop not found' });
    }

    const { data: updated, error: updErr } = await supabaseAdmin
      .from('shops')
      .update({ is_active: !existing.is_active })
      .eq('id', req.params.id)
      .select('id, is_active')
      .single();

    if (updErr) throw updErr;
    return res.json({ shop: updated });
  } catch (err) {
    next(err);
  }
});

export default router;
