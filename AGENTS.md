# Pesona Kulon Progo — Monorepo Agent Rules

Aturan ini berlaku untuk seluruh kontributor dan AI coding agent yang bekerja di repositori `pesona-kulon-progo`.

## 1. Proteksi Branch `main` (WAJIB)

- **DILARANG bekerja, mengedit kode, atau melakukan commit di branch `main`.**
- Sebelum melakukan perubahan file apa pun, AI agent **WAJIB** mengecek branch aktif (`git branch --show-current`).
- Jika branch aktif adalah `main`, **hentikan proses edit** dan segera peringatkan developer untuk pindah atau membuat branch baru terlebih dahulu (mis. `feat/<nama-fitur>`, `fix/<nama-bug>`, `chore/<tugas>`).

## 2. Review Ketat Dependencies

- Setiap penambahan dependency baru harus ditinjau secara ketat kegunaan, urgensi, dan dampaknya terhadap ukuran repositori/bundle.
- AI agent **DILARANG** meng-install package baru secara sepihak tanpa menjelaskan alasan, alternatif tanpa library, serta meminta konfirmasi developer/Tech Lead terlebih dahulu.

## 3. Aturan Spesifik Workspace

- Pekerjaan di folder `frontend/` **WAJIB** mengikuti [`frontend/AGENTS.md`](./frontend/AGENTS.md).
- Pekerjaan di folder `backend/` mengikuti aturan pada folder `backend/` (jika `backend/AGENTS.md` tersedia).
