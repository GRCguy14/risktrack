# RiskTrack

Cybersecurity risk tracker built with **Next.js (App Router)**, **InstantDB**, and **Tailwind**.

## Features (MVP)
- Magic-code auth (email + 6-digit code)
- Risk dashboard + risk register table (filters + search)
- Admin-only: create risks, assign owners, set severity
- Member: update status on risks assigned to them
- Risk detail page with comments

## Local development
1. Install deps

```bash
npm install
```

2. Set env var (PowerShell)

```powershell
$env:NEXT_PUBLIC_INSTANT_APP_ID="d34d5984-66f9-4be2-8d9e-e0888a86f204"
```

3. Run the app

```bash
npm run dev
```

Open `http://localhost:3000`.

## Deploy to Vercel
- Add **Environment Variables**:
  - `NEXT_PUBLIC_INSTANT_APP_ID`
  - `ANTHROPIC_API_KEY` (server-side, used for AI risk description generation)
- Deploy (no extra config required)
