# PrintEase — Deployment & End-to-End Testing Guide

## 1. Supabase Setup (Free Tier)
1. Create a free project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
3. In **Storage**, create a **private** bucket named `print-documents` (disable public access).
4. In **Authentication → Users**, create your first Super Admin user, then run the uncommented template in `supabase/seed.sql` with that user's UUID.
5. Copy `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` (server-side only — never commit `.env` or expose the service role key).

## 2. Backend Deployment
1. Configure `backend/.env` from `backend/.env.example`.
2. Install dependencies: `npm.cmd install`
3. Run locally: `npm.cmd run dev` (or deploy to a free-tier Node host such as Render Free).
4. Verify: `GET /api/health` returns `{ "status": "ok" }`.

## 3. Frontend Deployment (Vercel Free)
1. Push the repository to GitHub (confirm `.env` is ignored).
2. Import the repo into Vercel with **Root Directory** set to `frontend`.
3. Set environment variables:
   - `VITE_API_BASE_URL`
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_APP_URL`
4. Build command: `npm run build` / Output directory: `dist`.

## 4. Windows Print Agent Setup
1. Place the open-source portable **SumatraPDF** executable in a known path on the shop Windows PC.
2. Configure `print-agent/.env` from `print-agent/.env.example`.
3. Install and launch: `npm.cmd install && npm.cmd start`.

## 5. End-to-End Verification Checklist (Real Printer Required)
- [ ] Customer scans valid shop QR (`/print/SHOP001`) and sees active shop
- [ ] Invalid / inactive shop QR returns clear error
- [ ] Upload valid PDF/JPG/PNG succeeds; spoofed/oversized file is rejected
- [ ] Configure B&W, color, paper size, copies, page range, duplex, N-up
- [ ] Duplicate submit with same `Idempotency-Key` does not create duplicate jobs
- [ ] Shop owner sees job and clicks Print (atomic lock `PENDING` → `QUEUED`)
- [ ] Agent downloads via short-lived signed URL and prints on physical printer
- [ ] Offline agent / disconnected printer reported clearly
- [ ] Customer tracks live status with tracking token
- [ ] Expired files are deleted by `cleanupService.js` after 24 hours
