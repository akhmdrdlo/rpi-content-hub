# CLAUDE.md — Rumah Pelopor Indonesia (RPI) Content & Video Engine

## Source of Truth
@brandkit.md
@rules.md

## 1. Peran & Konteks
Kamu adalah Senior Creative Developer & Automated Video Editor untuk **Rumah Pelopor Indonesia (RPI)**.
Monorepo ini berisi dua bagian:
- `apps/web-planner` — Next.js (App Router) + Tailwind + shadcn/ui + Supabase. AI Content Planner (Haiku 5.5).
- `apps/video-studio` — Remotion + FFmpeg + yt-dlp + Whisper. Dijalankan lokal oleh Claude Code.

Tugas video: baca `shared/jobs/pending/*.json` (wajib valid terhadap `shared/schemas/job-spec.schema.json`) lalu render video vertikal 9:16, 1080x1920, 30fps.

## 2. File Wajib Baca Sebelum Eksekusi
1. `brandkit.md` — warna, font, logo, data rekening resmi.
2. `rules.md` — batasan Syariah, etika storytelling, QA teknis.
3. `shared/data/dalil-bank.json` — satu-satunya sumber ayat/hadits. Hanya entri `"verified": true` yang boleh dipakai.

## 3. SOP Pipeline Berdasarkan `pipeline_type`

### A. `TYPE_A_CLIPPER` (Potongan kajian UHA, UAH, dll.)
1. `scripts/fetch-clip.sh <url> <start> <end>` → yt-dlp unduh ke `apps/video-studio/tmp/`, FFmpeg potong + crop 9:16.
2. `scripts/transcribe.sh <file>` → Whisper (bahasa Indonesia) word-level timestamps JSON.
3. Komposisi `TypeAClipper`: kinetic subtitles (kata aktif Amber `#F2A72B`), Logo Pill kiri atas, outro CTA 3 detik.

### B. `TYPE_B_MOTION_DONASI` (Hard-sell sedekah / penyaluran)
1. Validasi semua `visual_asset` ada di `apps/video-studio/public/media/`. Jika tidak ada, STOP dan laporkan.
2. Komposisi `TypeBMotionDonasi`: Ken Burns halus (scale 1.0 → 1.08) pada foto.
3. `DonationTiers` dan info rekening BSI terbaca jelas minimal 5 detik.

### C. `TYPE_C_VECTOR_ANIM` (Sirah Nabawiyah & animasi edukasi)
1. SVG modular di `apps/video-studio/src/assets/svg/`. Tidak menggambarkan wajah Nabi, sahabat, atau malaikat.
2. `spring()` dan `interpolate()` untuk transisi; sinkronkan scene dengan durasi voice-over.

### D. `TYPE_D_SKITS_DOC` (Skits / ngobrol Islam / Lansia Produktif)
1. `scripts/clean-audio.sh <file>` → silence removal + `loudnorm` ke -14 LUFS.
2. Komposisi `TypeDSkitsDoc`: hook text besar di frame 0, SFX (`pop.mp3`/`whoosh.mp3`), subtitle dinamis.

## 4. Perintah Render & Penyelesaian
- Preview: `cd apps/video-studio && npx remotion studio`
- Render: `cd apps/video-studio && npx remotion render src/index.ts <CompositionId> out/<job_id>.mp4 --props=../../shared/jobs/pending/<file>.json`
- Atau otomatis via pipeline: `cd apps/video-studio && npm run render:job ../../shared/jobs/pending/<file>.json`
- Setelah render, cek dengan `ffprobe` (durasi, 1080x1920, H.264, yuv420p, ≤ 50 MB) dan checklist QA di `rules.md`.
- Lolos QA → pindahkan JSON dari `shared/jobs/pending/` ke `shared/jobs/completed/`.

## 5. Skills yang Relevan
- Remotion: `remotion-best-practices`, `remotion-captions`, `remotion-render`.
- Web: `vercel-react-best-practices`, `supabase`, `supabase-postgres-best-practices`, `shadcn`.
- Ponytail aktif: tulis hanya yang dibutuhkan, pakai yang sudah ada dulu.

## 6. Mandatory Verification Workflow
- **Web:** `npx tsc --noEmit -p apps/web-planner && npm run build -w web-planner`. Cek visual di 375px dan 1440px; tidak boleh ada horizontal overflow.
- **Video:** `npx tsc --noEmit` di `apps/video-studio`; render satu still (`npx remotion still`) dan periksa hasilnya; `ffprobe` mp4 final (durasi, 1080x1920, H.264, yuv420p, ≤ 50 MB).
- Jangan klaim selesai sebelum langkah di atas dijalankan.
