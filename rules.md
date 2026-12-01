# rules.md — Aturan Editorial, Syariah & Teknis RPI

## 1. Guardrail Syariah & Validasi Dalil (Kritis)
- **Dilarang mengarang dalil:** Haiku 5.5 maupun Claude Code DILARANG mencantumkan ayat Al-Qur'an atau hadits yang tidak ada di `shared/data/dalil-bank.json` dengan `"verified": true`. Dalil baru harus diverifikasi manusia dulu, baru dimasukkan ke bank.
- **Akurasi potongan kajian (Tipe A):** dilarang memotong ucapan ustadz di tengah kalimat sehingga mengubah makna hukum atau konteks syar'i. Cantumkan nama ustadz dan sumber kajian.
- **No clickbait menyesatkan:** hook 3 detik pertama harus menarik dan relatable, tapi jujur dan sesuai isi video.
- **Animasi Sirah (Tipe C):** tidak memvisualisasikan wajah/sosok Nabi, keluarga Nabi, sahabat utama, atau malaikat.
- **Musik:** hanya instrumental/nasyid tanpa vokal yang bertabrakan; konten dengan dalil dibacakan tanpa BGM di atas lantunan ayat.

## 2. Etika Storytelling Filantropi (Dignified Storytelling)
- **Dhuafa & anak yatim:** dilarang eksploitasi kesedihan (*poverty porn*). Fokus pada semangat, harapan, dan dampak nyata. Wajah anak hanya dengan izin wali.
- **Lansia produktif:** sudut pandang memuliakan kemandirian dan etos kerja, bukan sekadar rasa kasihan.

## 3. Aturan Keras Kampanye
- **Sedekah Alat Tulis:**
  - Konten ajakan/penggalangan dana WAJIB tayang paling lambat **8 Desember**.
  - Setelah 8 Desember kampanye pindah ke fase **Update & Penyaluran**, tayang **14–18 Desember**.
- **Sedekah Dhuafa:** 1–2x seminggu, utamakan Kamis malam / Jumat pagi.
- **Lansia Produktif:** 1x seminggu, carousel atau Reels 45–60 detik.
- **Dakwah & Retensi:** 3–4x seminggu, tanpa hard-selling donasi.
- **Momentum mingguan:** Kamis sore – Jumat pagi prioritas konten Sedekah Jumat (Tipe B, atau Tipe A bertema rezeki).
- **Rasio konten mingguan:** 60% Dakwah/Hiburan/Retensi (Tipe A, C, D) : 40% Penggalangan & Penyaluran (Tipe B).

## 4. Status Workflow & Gerbang Persetujuan
`IDEA → SCRIPTING → PRODUCTION → REVIEW → READY_TO_RENDER → SCHEDULED → PUBLISHED`

Kartu hanya boleh pindah ke `READY_TO_RENDER` jika:
- [ ] Ayat/hadits sudah dicek keabsahannya (atau konten tanpa dalil).
- [ ] Tidak mengeksploitasi kesedihan penerima manfaat.
- [ ] Data rekening & handle sesuai `brandkit.md`.

## 5. Technical Safe Zone & Video QA Checklist
Sebelum `.mp4` dinyatakan selesai:
- [ ] **Safe zone Reels/TikTok:** tidak ada teks, logo, atau nomor rekening di 15% teratas, 20% terbawah, dan 15% sisi kanan.
- [ ] **Hook 3 detik:** hook muncul di frame 0 tanpa fade-in lambat.
- [ ] **No blank frame** di awal maupun akhir.
- [ ] **Format:** 1080x1920, 30fps, H.264, `yuv420p`, audio AAC.
- [ ] **Ukuran:** maksimal 50 MB per 60 detik.
- [ ] **Loudness:** dialog -14 LUFS, BGM 15–20%.
