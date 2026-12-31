import { Router } from 'express';
import { supabaseAdmin, isSupabaseConfigured } from '../config/supabase.js';

const router = Router();

// GET /api/shops/public/:shopCode
// Validates whether a scanned QR code maps to an active shop.
router.get('/public/:shopCode', async (req, res, next) => {
  try {
    const shopCode = String(req.params.shopCode || '').trim().toUpperCase();
    if (!/^[A-Z0-9_-]{3,32}$/.test(shopCode)) {
      return res.status(400).json({ error: 'Invalid shop code format' });
    }

    if (!isSupabaseConfigured) {
      return res.status(503).json({ error: 'Database is not configured yet' });
    }

    const { data, error } = await supabaseAdmin
      .from('shops')
      .select('id, shop_code, name, logo_url, address, is_active')
      .eq('shop_code', shopCode)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'Shop not found' });
    }

    if (!data.is_active) {
      return res.status(403).json({ error: 'This shop is currently inactive' });
    }

    return res.json({
      shop: {
        id: data.id,
        shopCode: data.shop_code,
        name: data.name,
        logoUrl: data.logo_url,
        address: data.address,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
