# brandkit.md — Identitas Visual Rumah Pelopor Indonesia (RPI)

## 1. Palet Warna Resmi
| Token | Hex | Penggunaan |
|---|---|---|
| Primary Green (Pelopor) | `#146B43` | Sidebar, CTA utama, badge Dakwah, lower-third video |
| Secondary Navy (Trust) | `#1B4965` | Heading, header tabel, box rekening/legalitas |
| Accent Amber (Urgency) | `#F2A72B` | Highlight kata kunci subtitle, badge "Sedekah Jumat", nominal, deadline, progress bar |
| Surface / Canvas | `#F7FAF8` | Background utama UI web & kartu donasi |
| Dark Overlay | `rgba(11, 46, 31, 0.72)` | Gradient di atas foto agar teks putih terbaca |

## 2. Aturan Logo
- File: `apps/video-studio/public/logo/rpi-logo.png`
- **Wajib White Pill Container:** logo punya hijau neon dan biru terang, jadi TIDAK BOLEH langsung di atas foto/warna gelap. Selalu dalam wadah putih `#FFFFFF`, rounded penuh, padding ±16px, posisi kiri atas di dalam safe zone.

## 3. Tipografi
- **Headline / Hook:** `Plus Jakarta Sans` (Bold/ExtraBold), boleh Uppercase untuk penekanan ("SETIAP ANAK BERHAK BELAJAR").
- **Body / UI / Subtitle:** `Inter` (SemiBold untuk subtitle, text-shadow tipis).
- **Subtitle minimum (1080x1920):** `54px`, maksimal 3–4 kata per baris.

## 4. Data Tetap Kampanye
Konten hard-sell/soft-sell donasi wajib mencantumkan:
- **Rekening:** BSI `2025-2045-09` a.n. **Rumah Pelopor Indonesia**
- **Media sosial:** `@kamipelopor` (Instagram, Facebook, YouTube)
- **Website:** `www.rumahpelopor.org`
- **Paket donasi default** (jika tidak di-override job JSON):
  - Peduli Belajar: `Rp 50.000`
  - Sahabat Literasi: `Rp 100.000`
  - Semangat Cita-Cita: `Rp 150.000`
  - Generasi Cerdas: `Rp 200.000`

## 5. Audio
- **Voice-over / dialog:** -14 LUFS.
- **BGM:** akustik, piano lembut, atau nasyid instrumental tanpa vokal. Volume 15–20%, auto-ducking saat ada suara bicara.
- **SFX:** `public/sfx/whoosh.mp3`, `pop.mp3`, `ding.mp3`.

## 6. Arah Desain Web Planner
Editorial Islamic Minimalist: whitespace lega, sidebar Primary Green tetap di kiri, aksen garis geometris Islami tipis (5–10% opacity) di sudut card dan empty state.
