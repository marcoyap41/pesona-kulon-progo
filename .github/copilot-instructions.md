# Repository Copilot Instructions

Ikuti seluruh aturan proyek yang menjadi *single source of truth* pada file berikut:

- Aturan umum monorepo (proteksi branch `main` & review dependency): `AGENTS.md`
- Aturan implementasi frontend (Container, design system, font, aset, anti-emoji, animasi, typecheck & build): `frontend/AGENTS.md`

Ringkasan cepat yang wajib selalu dipatuhi:
1. Cek branch aktif terlebih dahulu; **dilarang bekerja di branch `main`**.
2. Gunakan `<Container>`, token warna `src/styles/theme.css`, `font-headline` (Magic Retro) hanya untuk headline, dan `cn()` dari `@/lib/utils`.
3. Dilarang menggunakan emoji di UI; gunakan `lucide-react` untuk icon.
4. Aset statis bukan dari backend wajib `.webp` (maks. 300 KB, target < 100 KB) atau `.svg`, tanpa duplikasi.
5. Jangan menambah dependency tanpa review ketat & gunakan `pnpm`.
6. Wajib jalankan `pnpm typecheck` dan `pnpm build` di `frontend/` sebelum selesai.
