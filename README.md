# RPI Content Engine

AI Content Planner + Claude Code video studio untuk Rumah Pelopor Indonesia. Sumber: "Struktur Website Content Planner Majelis.pdf".

```
CLAUDE.md / brandkit.md / rules.md   aturan untuk Claude Code & tim
shared/schemas/job-spec.schema.json  kontrak Web Planner -> Claude Code
shared/data/                         dalil-bank, campaigns, asset-index
shared/jobs/{pending,completed}/     antrean render
supabase/migrations/                 skema database
apps/web-planner/                    Next.js + shadcn + Supabase (belum di-scaffold)
apps/video-studio/                   Remotion + scripts FFmpeg/yt-dlp/Whisper
```

## Langkah setup berikutnya

1. Scaffold web planner:
   `npx create-next-app@latest apps/web-planner --ts --tailwind --app --src-dir --eslint --use-npm`
   lalu `cd apps/web-planner && npx shadcn@latest init` dan `npm i @supabase/supabase-js @supabase/ssr @anthropic-ai/sdk zod @dnd-kit/core`.
2. Scaffold video studio: `npx create-video@latest apps/video-studio` (pilih template Blank + Tailwind), lalu `npm i @remotion/captions @remotion/install-whisper-cpp`.
3. Supabase: `npx supabase init` lalu `npx supabase db push` (atau tempel `supabase/migrations/0001_init.sql` di SQL editor).
4. Tools CLI: `winget install yt-dlp.yt-dlp` (FFmpeg sudah ada).
5. Isi `apps/video-studio/public/logo/rpi-logo.png`, `bgm/`, `sfx/`, `media/`.
6. Verifikasi isi `shared/data/dalil-bank.json`, lalu set `"verified": true`.

## Halaman web planner (sitemap)
- `/` Dashboard: campaign tracker, weekly content mix, quick actions
- `/planner` Calendar (Masehi + Hijriah), Kanban, List; auto-plan Haiku 5.5 + lock
- `/viral-radar` Trend monitor, hook deconstructor, one-click remix
- `/studio` Caption & Persuasion Studio, framework selector, CTA & hashtag bank
- `/assets` Asset index dengan tag
- `api/ai-plan`, `api/export-job` (tulis JSON ke `shared/jobs/pending/`)
