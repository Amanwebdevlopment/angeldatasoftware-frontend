# Angel Client Frontend (Next.js)

Next.js App Router UI for Angel Client Trade Software.

## Scripts

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm start
```

## Env

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

## Vercel

Framework must be **Next.js**. Leave **Output Directory empty** (do not use `dist` — that was Vite).

Project Settings → Build & Development Settings:
- Framework Preset: `Next.js`
- Build Command: `next build` (default)
- Output Directory: clear / blank (not `dist`)
- Install Command: `npm install`

## Structure

- `src/app` — App Router pages + layouts
- `src/features` — feature screens (auth, master, trade, reports…)
- `src/shared` — API client, shell, UI primitives
- `src/components` — Providers, AuthGuard
