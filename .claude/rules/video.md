---
paths:
  - "apps/video-studio/**/*"
  - "shared/jobs/**/*"
---

# Video Studio Rules

- Baca `brandkit.md` dan `rules.md` sebelum membuat/mengubah komposisi; SOP per `pipeline_type` ada di `CLAUDE.md`.
- Output 1080x1920, 30fps. Teks dan logo di dalam safe zone (atas/bawah dihindari dari UI platform).
- Hook terlihat di frame 0 (jujur, sesuai isi video).
- Logo selalu dalam White Pill (`#FFFFFF`, rounded penuh, padding ~16px, kiri atas); tidak langsung di atas foto/warna gelap.
- Dalil hanya dari `shared/data/dalil-bank.json` dengan `"verified": true`. Dilarang mengarang.
- Job JSON wajib valid terhadap `shared/schemas/job-spec.schema.json` sebelum render.
- Pindahkan job ke `shared/jobs/completed/` hanya setelah lolos QA di `rules.md` (ffprobe + inspeksi visual).
