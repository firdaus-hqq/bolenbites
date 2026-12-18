# DESIGN.md — Bolen Mini-Bites (Mobile-First)

## Gaya Visual
- Clean minimalism + soft modern warmth (nuansa bakery editorial, bukan template SaaS).
- Mobile container max-width: 440px, rata tengah di layar desktop.
- Grid & Spacing: konsisten kelipatan 4px / 8px (8, 12, 16, 24, 32px).

## Palet Warna (Light Mode)
- Background utama: #FAF7F2 (warm cream)
- Surface card: #FFFFFF dengan border 1px solid #EAE3D8 (tanpa drop shadow tebal)
- Text utama: #231F1D (espresso dark)
- Text sekunder: #6E655E
- Accent / CTA: #8B4A2B (warm cinnamon) — hover #703A20
- Status badge PO: #EBF5EE text #206A3E

## Tipografi
- Heading: Serif editorial atau Plus Jakarta Sans SemiBold/Bold, tracking rapat.
- Body & Harga: Plus Jakarta Sans / Inter, angka harga pakai `tabular-nums`.

## Motion & Scroll (Gunakan `framer-motion` — Ringan & Mobile-Safe)
- Gunakan properti GPU-only (`transform` dan `opacity`) agar tidak lag di HP spesifikasi menengah.
- Wajib hormati `prefers-reduced-motion`.
- Efek yang diizinkan (cukup 3 ini saja):
  1. **Marquee Teks Berjalan:** Pita teks horizontal pelan untuk pemisah bagian "BESTSELLERS" / "FRESH DAILY" (loop halus tanpa patah, CSS keyframes saja).
  2. **Scroll Reveal (Fade-Up):** Kartu produk dan teks muncul perlahan dari bawah (`y: 16 -> 0`, `opacity: 0 -> 1`, `duration: 0.45s`, `once: true`) saat masuk layar.
  3. **Parallax Halus Hero:** Gambar hero bergeser sangat tipis mengikuti scroll (`useScroll` + `useTransform`, `y: 0 -> 24px`).

## Aturan Ketat (WAJIB DILARANG)
- DILARANG pakai gradien neon, glassmorphism, atau animasi berlebihan.
- DILARANG menaruh ikon dekoratif di setiap label/judul card.
- DILARANG pakai border-radius berlebihan (pakai 8px untuk chip/tombol kecil, 12px–16px untuk card).
- DILARANG scroll hijacking berat atau animasi yang menghambat tombol stepper & form checkout.
- Prioritaskan whitespace lega dan hierarki tipografi yang tegas.