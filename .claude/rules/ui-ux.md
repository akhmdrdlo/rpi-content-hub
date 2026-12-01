---
paths:
  - "apps/web-planner/**/*"
---

# Web Planner UI/UX Rules

Source of truth: `brandkit.md` (palet, tipografi, arah desain). Jangan hardcode hex di komponen; pakai CSS variables/Tailwind tokens.

## Brand & Arah
- Tokens: Primary Green `#146B43`, Navy `#1B4965`, Amber `#F2A72B`, Canvas `#F7FAF8`. Heading Plus Jakarta Sans, body/UI Inter.
- Editorial Islamic Minimalist: whitespace lega, satu aksen per layar. Amber hanya untuk highlight/deadline/nominal.
- Sidebar Primary Green tetap di kiri (desktop). Aksen garis geometris Islami tipis (5-10% opacity) di sudut card.

## Kalender & Kanban
- Drag target dan tombol ≥ 44x44px. Sediakan alternatif non-drag (menu "Pindahkan ke...") dan reorder via keyboard.
- Item terkunci (aturan kampanye, mis. batas 8 Desember) wajib punya indikator kunci (ikon + teks/tooltip), tidak hanya warna, dan tidak bisa di-drop.
- Warna status konsisten via satu token map; selalu pasangkan dengan label teks/ikon (jangan warna saja).

## Empty State & Copy
- Empty state: ornamen geometris tipis + satu kalimat + satu CTA. Tidak ada kotak placeholder kosong/dashed polos.
- Copy Bahasa Indonesia, hangat, ringkas, aktif. Tanpa lorem ipsum atau teks dummy bahasa Inggris.

## Aksesibilitas
- Kontras WCAG AA (teks 4.5:1, UI 3:1). Amber di atas Canvas bukan teks; pakai Navy untuk teks di atasnya.
- Focus ring terlihat di semua elemen interaktif; seluruh alur bisa lewat keyboard; ikon-only button punya `aria-label`.

## Responsif
- < 768px: sidebar menjadi drawer (tombol menu, focus trap, Esc menutup). Nol horizontal overflow di 375px; kalender/kanban scroll di dalam container sendiri.

## Motion
- Hanya `transform`, `opacity`, `clip-path`. Durasi 150-300ms. Nonaktifkan di `prefers-reduced-motion: reduce`.
