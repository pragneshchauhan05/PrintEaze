# PrintEase — QR-Based Smart Printing Automation System

PrintEase lets customers scan a shop-specific QR code, upload documents (PDF/JPG/JPEG/PNG), configure print settings, preview the output, and submit a print job that the shop owner prints directly to a local Windows printer via the PrintEase Electron Print Agent.

## Monorepo Structure

- `frontend/` — React + Vite + Tailwind CSS (Customer, Shop Owner, Super Admin UIs)
- `backend/` — Node.js + Express REST API
- `print-agent/` — Electron Windows desktop print agent
- `supabase/` — PostgreSQL migrations, RLS policies, and seed files
- `docs/` — Architecture, setup, database, deployment, and progress documentation

## Prerequisites

- Node.js 18+ (verified on v24.18.0)
- Git
- Supabase project (Free tier)
- Windows PC with connected printer (for Print Agent testing)

> **Windows PowerShell Note**: If `npm.ps1` is blocked by execution policy, use `npm.cmd` instead of `npm`.

## Quick Start (Phase 1)

1. Copy `.env.example` to `.env` in `frontend/`, `backend/`, and `print-agent/`.
2. Install dependencies in each package using `npm.cmd install`.
3. See `docs/progress.md` for current development phase status.
