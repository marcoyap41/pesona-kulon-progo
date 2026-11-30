# Frontend Implementation Rules (`pesona-kulon-progo/frontend`)

Panduan wajib untuk seluruh developer dan AI coding agent saat mengembangkan frontend (`Next.js 16` App Router, `React 19`, `TypeScript`, `Tailwind CSS v4`, `pnpm`).

---

## 1. Git & Branching (WAJIB DICEK PERTAMA)

- **DILARANG bekerja di branch `main`.**
- Sebelum membuat atau mengubah kode apa pun, **WAJIB** cek branch aktif (`git branch --show-current`).
- Jika berada di branch `main`, **hentikan pengerjaan kode** dan peringatkan developer untuk berpindah ke branch kerja (contoh: `feat/...`, `fix/...`, `refactor/...`).

---

## 2. Layout & `<Container>`

- **Semua section WAJIB menggunakan komponen `<Container>`** dari `@/components/ui/container` (`src/components/ui/container.tsx`) agar lebar konten dan margin kiri-kanan konsisten di setiap halaman.
- Background full-width diletakkan di pembungkus `<section>`, sedangkan kontennya berada di dalam `<Container>`.
- **Pengecualian (Carousel / Overflow):**
  - Section yang memiliki **carousel** dengan efek *overflow* terpotong keluar layar diperbolehkan tidak membungkus track carousel-nya dengan `<Container>`.
  - Judul/header section dan kontrol navigasi carousel tetap diusahakan sejajar di dalam `<Container>`.

---

## 3. Design System, Warna, & Tipografi

### Warna (`src/styles/theme.css` & `src/lib/design-tokens.ts`)
- **WAJIB utamakan token warna** yang tersedia di `src/styles/theme.css`:
  - Token skala: `primary-100..1000`, `secondary-100..1000`, `neutral-100..1000`, `tertiary-100..1000`, `quaternary-100..1000`, `quinary-100..500`, serta `status-red-*`, `status-yellow-*`, `status-green-*` (termasuk `block100` & `block200`).
  - Token semantik: `background`, `surface`, `surface-muted`, `foreground`, `foreground-muted`, `border`, `ring`, `primary`, `secondary`, `danger`, `warning`, `success`, dst.
- **DILARANG** memakai warna bawaan Tailwind di luar design system (seperti `bg-orange-500`, `text-gray-700`, `bg-blue-600`).
- **Hex code literal hanya diperbolehkan** jika warna yang dibutuhkan memang tidak tersedia di `theme.css` atau dibutuhkan untuk gradient khusus. Untuk gradient, tetap prioritaskan token `theme.css` terlebih dahulu (mis. `from-primary-500 to-quaternary-500`).

### Tipografi (`src/lib/fonts.ts` & `src/styles/theme.css`)
- **Primary body font** adalah **Plus Jakarta Sans** dan sudah aktif otomatis di `body` (tidak perlu menulis `font-sans` berulang).
- **Headline font** adalah **Magic Retro**, dipanggil dengan class **`font-headline`** (atau alias `font-display`) dan **hanya digunakan untuk headline**.
- Selalu pasangkan `font-headline` dengan `font-normal` (hindari `font-semibold`/`font-bold`) karena file font Magic Retro hanya memiliki weight `400` agar tidak memicu *faux-bold* browser.

---

## 4. Icon & Larangan Emoji (Anti AI Slop)

- **DILARANG keras menggunakan emoji** di mana pun pada UI (heading, teks, tombol, badge, placeholder, empty state, maupun alert) untuk menghindari *AI slop*.
- **Gunakan icon dari `lucide-react`** dengan *named import* (`import { MapPin } from "lucide-react"`) agar *tree-shaking* optimal.
- Library icon lain hanya diperbolehkan jika benar-benar terpaksa (icon tidak tersedia di `lucide-react`) dan harus melalui review dependency.

---

## 5. Manajemen Aset & Gambar

- **DILARANG ada aset duplikat.** Sebelum menambah aset baru, cek folder `public/` dan `src/assets/`. Jika menemukan aset yang sama/duplikat, **hapus salah satunya** dan arahkan semua referensi ke satu file.
- **Format & batas ukuran aset statis (bukan dari backend):**
  - **Logo, ikon custom, & ilustrasi vektor:** gunakan **`SVG`** (atau `.webp` jika raster), target ukuran **`< 100 KB`**.
  - **Semua gambar raster statis (bukan dari backend):** **WAJIB berformat `.webp`**, target ideal **`< 100 KB`** (thumbnail/card/ilustrasi), dengan **batas maksimal keras `300 KB`** (khusus hero/banner besar).
  - Jangan masukkan file `.png` / `.jpg` / `.jpeg` mentah ke repo jika bisa dikonversi ke `.webp` atau `.svg`.
- **Gambar dari backend:** gunakan `next/image` dengan atribut `alt` yang jelas dan `sizes` responsif.

---

## 6. Animasi Ringan

- Semua animasi **WAJIB ringan** menggunakan CSS transition / `@keyframes` bawaan Tailwind v4.
- Hanya animasikan properti GPU-composited (`transform`, `opacity`). Hindari menganimasikan `width`, `height`, `top`, `left`, atau `margin`.
- Hormati preferensi aksesibilitas dengan `motion-reduce:transition-none` / `motion-reduce:animate-none`.
- **DILARANG** meng-install library animasi berat (`framer-motion`, `gsap`, `lottie`, dll.) tanpa persetujuan Tech Lead.

---

## 7. Dependencies & Package Manager

- **WAJIB gunakan `pnpm`** (dilarang menggunakan `npm` atau `yarn` agar lockfile `pnpm-lock.yaml` tetap bersih).
- Setiap instalasi dependency harus melalui **review ketat** terkait kegunaan, urgensi, dan bobot terhadap repositori.
- **DILARANG** menambah dependency yang memberatkan repositori atau meng-install library untuk hal yang bisa diselesaikan secara ringan dengan CSS/TypeScript native.
- AI agent **WAJIB meminta konfirmasi** developer/Tech Lead sebelum menjalankan `pnpm add`.

---

## 8. Standar Implementasi Next.js & Tailwind v4

- Gunakan **Server Component secara default**. Tambahkan `"use client"` hanya pada komponen terkecil (*leaf component*) yang benar-benar membutuhkan state, event handler, atau browser API.
- Gunakan helper **`cn()`** dari `@/lib/utils` saat menggabungkan class Tailwind dinamis atau menerima prop `className`.
- Gunakan pola React 19 native (`ref` sebagai prop biasa, tanpa `forwardRef`).
- Hindari membuat file konfigurasi Tailwind v3 (`tailwind.config.*`); seluruh konfigurasi tema dilakukan secara CSS-first di `src/styles/theme.css`.

---

## 9. Verifikasi Wajib Sebelum Selesai (Type Check & Build Check)

Sebelum menyatakan implementasi selesai atau mengajukan PR, AI agent dan developer **WAJIB** menjalankan dan memastikan kedua perintah berikut lulus tanpa error di direktori `frontend/`:

```bash
pnpm typecheck
pnpm build
```

- Jangan menandai tugas sebagai selesai jika masih ada error TypeScript, error kompilasi Tailwind/Next.js, atau warning kritis yang merusak build.
