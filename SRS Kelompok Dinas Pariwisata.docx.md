# **Software Requirements** 

# **Specification**

# **untuk**

# **Pesona Kulon Progo**

# 

# 

# 

# **Disusun oleh:**

**Dhimas Putra Sulistio (24/537952/PA/22811)**  
**Maulana Faris Al Ghifari (24/544029/PA/23119)**  
**Rafael Mahardika Arya Dewamurti (24/536279/PA/22755)**  
**Marco Christian (24/539714/PA/22915)**  
**Christiano Jose Intoro (24/546891/PA/23217)**  
**Hammam Muhammad Yazid (24/534894/PA/22687)**

# **9 November 2026**

# **Bab 1\. Pendahuluan**

## **1.1 Tujuan Dokumen**

Dokumen ini menjabarkan spesifikasi fungsional dan teknis Pesona Kulon Progo, yaitu website informasi dan promosi pariwisata hasil revitalisasi OpenTrip milik Dinas Pariwisata Kabupaten Kulon Progo. Website ini menyajikan informasi delapan objek wisata teretribusi, paket wisata, desa wisata, dan galeri dokumentasi, serta data kunjungan bulanan, Wisnus/Wisman, dan realisasi PAD secara terstruktur. Website juga menyediakan area admin agar Dinas dapat memperbarui konten dan data tanpa mengubah kode.

Pembaca yang dituju: tim pengembang, dosen pembimbing, perwakilan Dinas Pariwisata, dan Kominfo sebagai pengelola server dan proses deployment.

## **1.2 Lingkup Sistem**

Lingkup dokumen ini adalah website responsif sebagai MVP. Sistem terdiri dari modul-modul berikut:

| No | Modul | Cakupan Fungsi | Pengguna | Ref. Fitur |
| :---: | ----- | ----- | ----- | ----- |
| M1 | Beranda dan Navigasi | Website responsif; beranda dengan hero, pencarian, dan pintasan ke kategori utama; navigasi konsisten; penanda tautan eksternal. | Wisatawan | F01, F02 |
| M2 | Pencarian dan Katalog Objek Wisata | Daftar delapan objek wisata teretribusi dalam kartu seragam; pencarian berdasarkan nama; empty state. | Wisatawan | F03, F04 |
| M3 | Detail Objek Wisata dan Directions | Halaman detail (foto, deskripsi, harga tiket, aktivitas, fasilitas, lokasi, kontak);  map view, tombol Google Maps. | Wisatawan | F05, F06 |
| M4 | Paket Wisata dan Desa Wisata | Daftar dan detail paket wisata; profil desa wisata. | Wisatawan | F07 |
| M5 | Galeri Dokumentasi | Galeri foto per objek dan umum; caption dan kredit bila tersedia. | Wisatawan | F08 |
| M6 | Data Pariwisata | Kunjungan bulanan per objek; pemisahan Wisnus/Wisman; realisasi PAD; metadata periode, sumber, satuan, dan tanggal pembaruan; grafik dan tabel dengan filter. | Wisatawan | F09–F12 |
| M7 | Autentikasi dan Manajemen Pengguna Admin | Login area admin yang terpisah dari jalur publik; peran dan hak akses; pengelolaan akun; audit log. | Admin, Super Admin | — |
| M8 | Dashboard Admin dan Manajemen Konten | Ringkasan konten; CRUD objek wisata, paket wisata, dan desa wisata; unggah dan kelola foto galeri dengan preview; status Draft/Terbit. | Admin, Super Admin | F13, Admin Dashboard |
| M9 | Manajemen Data Statistik | Input dan koreksi data kunjungan bulanan (Wisnus/Wisman) dan PAD per objek; validasi; status publikasi Internal/Publik. | Admin, Super Admin | F09–F12 |
| M10 | Fitur Lanjutan (Could Have) | Live CCTV gerbang, panduan persiapan kunjungan, notifikasi, dan prediksi keramaian. Tidak termasuk MVP; dibangun hanya setelah divalidasi. | Wisatawan | F14, F17, Less Priority |

## **1.3 Definisi dan Singkatan**

| Istilah | Definisi |
| ----- | ----- |
| **Pesona Kulon Progo** | Nama platform hasil revitalisasi OpenTrip; kanal informasi dan promosi wisata resmi Dinas Pariwisata. |
| **OpenTrip** | Platform/halaman informasi wisata yang sudah dimiliki Dinas Pariwisata (dinpar.kulonprogokab.go.id/opentrip) dan menjadi dasar revitalisasi. |
| **Dinas / Dinpar** | Dinas Pariwisata Kabupaten Kulon Progo; klien, pemilik konten, dan penyetuju data publik. |
| **Kominfo** | Instansi yang memelihara server, menetapkan SOP deployment, dan melakukan pentest/security review. |
| **Objek wisata teretribusi** | Delapan objek wisata yang memungut retribusi dan menjadi cakupan utama website. |
| **Paket Wisata** | Penawaran kunjungan yang menggabungkan satu atau beberapa destinasi/aktivitas. |
| **Desa Wisata** | Desa yang dikembangkan sebagai destinasi berbasis potensi lokal. |
| **Wisnus** | Wisatawan Nusantara (domestik). |
| **Wisman** | Wisatawan Mancanegara. |
| **PAD** | Pendapatan Asli Daerah. Realisasi PAD pada dokumen ini adalah nilai pendapatan per objek per periode sesuai definisi sumber Dinas. |
| **Data kunjungan bulanan** | Rekap jumlah kunjungan per objek per bulan dari Excel/database Dinas. Bukan data real-time dan bukan ukuran keramaian saat ini. |
| **Metadata statistik** | Keterangan wajib pada setiap angka statistik: periode laporan, sumber, satuan/definisi, dan tanggal pembaruan. |
| **E-ticketing** | Sistem tiket elektronik yang saat ini masih tahap pilot di Pantai Glagah dan Pantai Congot. |
| **Draft / Terbit** | Status konten. Draft hanya terlihat di area admin; Terbit tampil di website publik. |
| **Internal / Publik** | Status publikasi data statistik. Internal tidak tampil di website; Publik tampil dengan metadata. |
| **PIC** | Person in charge; penanggung jawab data, konten, atau akses. |
| **MVP** | Minimum Viable Product; cakupan rilis pertama. |
| **F-ID** | Kode fitur F01–F17 dari Magic Brainstorming pada board UX Research. |
| **MoSCoW** | Metode prioritas: Must Have, Should Have, Could Have, Won’t Have. |
| **CRUD** | Create, Read, Update, Delete. |
| **Prioritas P1 / P2 / P3** | P1 \= wajib ada pada MVP (Must Have); P2 \= sebaiknya ada bila data/waktu siap (Should Have); P3 \= kandidat lanjutan yang divalidasi dahulu (Could Have). |

## **1.4 Referensi**

* Presentasi “Pesona Kulon Progo – Dinas Pariwisata” (Kelompok Dinas Pariwisata, UGM): masalah, solusi, rencana platform, rencana fitur, batasan, dan timeline.

* Board UX Research “UXR Pesona Kulon Progo” (FigJam): PRD, Design Brief, Source Findings, Mental Model Wisatawan dan Dinas, Magic Brainstorming, MoSCoW, Flow Principles, Information Architecture, User Flows, dan Handoff Checklist.

* Notulensi pertemuan dengan Dinas Pariwisata, 3 September 2026\.

* Ringkasan wawancara wisatawan: David (21), Alif (21), dan Dea (49).

* Website Dinas Pariwisata dan halaman OpenTrip yang berjalan saat ini.

# **Bab 2\. Deskripsi Umum**

## **2.1 Latar Belakang dan Permasalahan**

Dinas Pariwisata telah memiliki platform digital, tetapi pemanfaatannya belum optimal sehingga informasi dan data pariwisata belum tersaji secara terstruktur dan mudah dimanfaatkan. Riset terhadap wisatawan menunjukkan pola yang sama: inspirasi destinasi datang dari Instagram/TikTok, lalu informasi lanjutan dicari lewat Google dan Google Maps. Pemetaan masalah ke respons sistem terdapat pada tabel berikut.

| Permasalahan | Respons Sistem |
| ----- | ----- |
| Platform digital (OpenTrip) belum terpelihara dan dikembangkan secara optimal; sebagian detail objek mengarah ke Instagram objek wisata. | Revitalisasi menjadi website responsif dengan area admin sehingga Dinas dapat memperbarui konten sendiri (M1, M8). |
| Informasi destinasi belum terintegrasi; wisatawan berpindah antara media sosial, Google, Google Maps, dan situs ticketing untuk melengkapi informasi. | Halaman detail objek yang memusatkan informasi praktis dari sumber resmi dalam satu halaman (M2, M3). |
| Harga tiket, kondisi terbaru, dan kontak pengelola sulit ditemukan atau tidak tersedia. | Struktur field detail yang seragam, ditampilkan bila tersedia, disertai tanggal pembaruan dan kontak resmi (M3, M8). |
| Informasi resmi tidak selalu mudah muncul di hasil pencarian teratas. | Kebutuhan SEO: URL ramah, meta tag per halaman, sitemap, Open Graph, dan data terstruktur (NFR-6). |
| Data kunjungan dikelola melalui Excel/database dan belum disajikan sebagai informasi yang mudah dipahami publik. | Halaman Data Pariwisata dengan grafik dan tabel, serta menu input data statistik untuk Dinas (M6, M9). |
| Angka bulanan berisiko disalahartikan sebagai kondisi hari ini; PAD berisiko tampil tanpa konteks. | Metadata wajib (periode, sumber, satuan, tanggal pembaruan) dan larangan label real-time (M6). |
| Dinas membutuhkan cara sederhana untuk memperbarui foto destinasi. | Alur unggah foto dengan validasi, preview, dan konfirmasi hasil (M8). |
| Ruang lingkup berisiko melebar ke aplikasi native, CCTV, dan rute kendaraan khusus. | Prioritas MoSCoW; fitur tersebut ditempatkan sebagai Could Have atau di luar lingkup MVP (M10, Subbab 2.5). |

## **2.2 Perspektif Produk**

Pesona Kulon Progo merevitalisasi OpenTrip menjadi kanal informasi dan promosi wisata resmi. Website tidak menggantikan media sosial maupun Google Maps; website berperan sebagai sumber informasi resmi di antara keduanya: wisatawan datang setelah terinspirasi media sosial, memeriksa detail resmi di website, lalu melanjutkan navigasi ke Google Maps.

Pengembangan mengikuti empat value utama yang dipaparkan kepada Dinas:

| Value | Wujud pada Sistem |
| ----- | ----- |
| **Terstruktur** | Kartu destinasi seragam, struktur field detail yang konsisten, dan navigasi kategori yang jelas (M2–M4). |
| **Informatif** | Integrasi informasi destinasi, lokasi, tiket, foto, dan data kunjungan yang dilengkapi metadata (M3, M6). |
| **Mudah Digunakan** | Pencarian, pintasan dari beranda, directions satu ketukan ke Google Maps, dan tampilan responsif (M1–M3). |
| **Menarik & Relevan** | Tampilan visual modern berbasis foto destinasi dan galeri dokumentasi (M1, M5). |

Website memuat dua kategori informasi yang perlu dibedakan karena sumber, sifat waktu, dan pengelolanya berbeda:

| Aspek | Informasi Destinasi (M2–M5) | Data Pariwisata (M6) |
| ----- | ----- | ----- |
| **Tujuan** | Membantu wisatawan memilih dan mempersiapkan kunjungan. | Transparansi data kunjungan dan pendapatan. |
| **Isi** | Profil objek, harga tiket, aktivitas, fasilitas, lokasi, kontak, foto, paket dan desa wisata. | Jumlah kunjungan per objek per bulan, Wisnus/Wisman, realisasi PAD. |
| **Sumber** | Konten resmi Dinas/pengelola objek. | Rekap Excel/database Dinas (PIC data). |
| **Sifat waktu** | Relatif tetap; diperbarui saat ada perubahan. | Laporan periode bulanan; bukan real-time. |
| **Pengelola** | Admin, Super Admin | Admin, Super Admin |
| **Risiko salah tafsir** | Informasi usang → tampilkan tanggal pembaruan. | Angka bulanan dianggap kondisi hari ini → tampilkan metadata periode. |

Rencana platform. Presentasi menampilkan dua platform: website dan aplikasi. Hasil riset mencatat bahwa pandangan stakeholder tentang urgensi aplikasi native belum seragam dan pemeliharaan dua kanal sekaligus menambah beban. Karena itu SRS ini menetapkan website responsif sebagai MVP. Aplikasi native (F16) dicatat sebagai iterasi lanjutan dan akan dispesifikasikan dalam dokumen terpisah.

## **2.3 Peran Pengguna**

| Peran | Deskripsi | Hak Akses Utama |
| ----- | ----- | ----- |
| **Wisatawan / Masyarakat Umum** | Calon pengunjung yang mencari inspirasi melalui media sosial dan informasi lanjutan melalui Google/Google Maps. Tidak memiliki akun. | Melihat seluruh halaman publik dan konten berstatus Terbit; melihat data statistik berstatus Publik; menggunakan pencarian dan filter; membuka Google Maps serta tautan eksternal resmi. |
| **Super Admin** | Pengelola teknis utama sistem (perwakilan yang ditunjuk Dinas Pariwisata atau Kominfo). | Mengelola akun pengguna area admin (menambah akun, mengubah peran, mengatur ulang kata sandi, dan menonaktifkan akun); melihat riwayat aktivitas pada audit log; serta memiliki seluruh hak akses Admin. |
| **Admin** | Staf atau PIC Dinas Pariwisata yang mengelola konten promosi wisata sekaligus pembaruan data statistik pariwisata.   | Login ke area admin; melakukan CRUD objek wisata, paket wisata, desa wisata, serta unggah dan kelola foto galeri; mengatur status konten (Draft/Terbit); menginput dan mengoreksi data kunjungan bulanan (Wisnus/Wisman) serta realisasi PAD; mengatur status publikasi statistik (Internal/Publik). |

Pemangku kepentingan lain. Kominfo tidak menggunakan aplikasi secara langsung, tetapi menentukan infrastruktur server, SOP deployment, dan pemeriksaan keamanan. Dinas berperan sebagai penyetuju kebutuhan, konten, dan data publik.

## **2.4 Alur Utama Sistem**

Sistem memiliki tiga alur utama. Alur wisatawan diturunkan dari User Flow A pada board UX Research; alur unggah foto dan data kunjungan dari User Flow B1 dan B2; alur pengelolaan konten melengkapi kebutuhan Admin Dashboard pada rencana fitur.

| Alur | Aktor | Modul | Ringkasan |
| ----- | ----- | ----- | ----- |
| **2.4.1 Mencari informasi destinasi** | Wisatawan | M1-M3 | Beranda → pencarian atau daftar objek → detail resmi → Google Maps, kontak pengelola, atau destinasi lain. |
| **2.4.2 Memperbarui data kunjungan bulanan** | Admin, Super Admin | M6, M9 | Rekap sumber → input data dan metadata → cek kelengkapan dan kesesuaian → status Internal atau Publik. |
| **2.4.3 Mengelola objek, paket, dan desa wisata** | Admin, Super Admin | M7, M8 | Pilih jenis konten → tambah/ubah/hapus → validasi → Draft atau Terbit → audit log. |

### 

### **2.4.1 Wisatawan Mencari Informasi Destinasi**

Wisatawan masuk dari beranda, menemukan objek melalui pencarian atau daftar, memeriksa detail praktis, lalu melanjutkan ke Google Maps, menghubungi pengelola, atau membandingkan destinasi lain.

![][image1]

*Gambar 2.1 Alur wisatawan mencari informasi destinasi*

### **2.4.2 Admin Memperbarui Data Kunjungan Bulanan**

Data bersumber dari rekap Excel/database Dinas, diperiksa kelengkapan dan kesesuaiannya, lalu ditayangkan bila publikasi diizinkan. Alur ini tidak mengasumsikan fitur impor Excel.

![][image2]

*Gambar 2.2 Alur pembaruan data kunjungan bulanan*

### **2.4.3 Admin Mengelola Objek, Paket, dan Desa Wisata**

Alur CRUD konten dari dashboard admin. Setiap perubahan disimpan sebagai Draft atau langsung Terbit, dan seluruh aksi tercatat di audit log.

![][image3]

*Gambar 2.3 Alur pengelolaan konten oleh Admin*

## **2.5 Batasan Aplikasi**

Pengembangan Pesona Kulon Progo difokuskan sebagai platform informasi dan promosi destinasi wisata, bukan sistem transaksi, sistem operasional pengelolaan objek wisata, maupun sistem administratif internal Dinas.

| No | Batasan | Implikasi pada SRS |
| :---: | ----- | ----- |
| 1 | Tidak mencakup pembelian/reservasi tiket dan pembayaran online. | Tidak ada modul transaksi. Harga tiket hanya ditampilkan sebagai informasi. |
| 2 | Tidak menghasilkan data baru dan tidak mendeteksi jumlah pengunjung secara real-time. | Data Pariwisata hanya menampilkan rekap bulanan dari Dinas; label real-time dilarang (FR-F5). |
| 3 | Tidak mencakup pengelolaan tiket, transaksi, maupun pendataan pengunjung di lapangan. | Tidak ada fitur kasir atau pencatatan pengunjung. Data statistik diinput dari rekap yang sudah ada (FR-I). |
| 4 | Data yang ditampilkan bergantung pada data yang disediakan dan diperbarui oleh Dinas. | Setiap data publik wajib bersumber; field kosong tidak diisi tebakan; tanggal pembaruan ditampilkan (FR-C2, FR-F4). |
| 5 | Navigasi mengandalkan layanan eksternal seperti Google Maps. | Tidak membangun peta atau rute sendiri; tombol directions membuka Google Maps (FR-C3). Rute kendaraan kecil/besar (F15) di luar lingkup karena dokumentasi rute belum tersedia. |
| 6 | Berfokus pada kebutuhan informasi masyarakat dan wisatawan. | Tidak ada akun wisatawan, sistem review internal, atau fitur administrasi internal Dinas di luar pengelolaan konten website. |
| 7 | Website responsif menjadi MVP; aplikasi native (F16) bukan bagian MVP. | SRS ini hanya mencakup website. Aplikasi dispesifikasikan terpisah setelah website stabil. |
| 8 | Server, deployment, dan pentest dikelola Kominfo. | Stack menyesuaikan sistem yang berjalan (Laravel 12 \+ MySQL); rilis mengikuti SOP deployment dan security review Kominfo (NFR-7, NFR-16). |
| 9 | CCTV gerbang dan prediksi keramaian belum dikunci sebagai fitur. | F14 berstatus Could Have dan prediksi berbasis machine learning berstatus diskusi; sistem tidak mengklaim kepadatan seluruh area destinasi (FR-J). |

## **2.6 Asumsi dan Ketergantungan**

* PIC data Dinas menyediakan file Excel/database kunjungan terbaru beserta definisi kolom dan periodenya.

* Konten resmi tiap objek (deskripsi, harga tiket, aktivitas, fasilitas, foto, koordinat lokasi, dan kontak) disediakan dan disetujui Dinas.

* Hak penggunaan foto yang ditayangkan telah dikonfirmasi oleh Dinas.

* Publikasi realisasi PAD memerlukan izin Dinas beserta definisi dan unit yang jelas.

* Repository/source code OpenTrip dan informasi teknis server dapat diakses melalui Kominfo (GitHub).

* Kominfo menyediakan lingkungan staging dan produksi, domain, serta sertifikat SSL.

# **Bab 3\. Kebutuhan Antarmuka (Interface Requirements)**

## **3.1 Antarmuka Pengguna (UI)**

### **Umum**

* Responsif untuk desktop, tablet, dan ponsel (lebar layar minimal 360 px) dan berbahasa Indonesia.

* Navigasi utama: Beranda, Objek Wisata, Paket & Desa Wisata, Galeri, dan Data Pariwisata, ditambah kolom Telusuri (pencarian) sesuai mockup.

* Setiap halaman memiliki state loading, kosong (empty), galat (error), dan sukses.

* Tautan eksternal (Google Maps, Instagram, platform review) diberi ikon penanda dan dibuka di tab baru.

* Identitas visual mengikuti mockup Pesona Kulon Progo: logo, foto destinasi sebagai elemen utama, dan tipografi yang konsisten.

### **M1. Beranda**

* Hero dengan logo, tagline, dan tombol ajakan eksplorasi.

* Kolom pencarian dan pintasan ke Objek Wisata, Paket & Desa Wisata, Data Pariwisata, serta Galeri.

* Sorotan objek wisata dalam kartu destinasi seragam.

* Footer berisi identitas, kontak resmi Dinas, dan tautan media sosial resmi.

### **M2. Objek Wisata (Daftar dan Pencarian)**

* Kolom pencarian di bagian atas daftar.

* Grid kartu delapan objek: foto representatif, nama resmi, dan ringkasan/lokasi singkat.

* Empty state dengan pesan dan tombol reset pencarian.

### **M3. Detail Objek Wisata**

* Urutan informasi: nama dan foto utama → deskripsi → harga tiket → aktivitas dan fasilitas → lokasi dengan tombol “Buka di Google Maps” → kontak pengelola → tautan review dan Instagram resmi → ringkasan kunjungan bulanan dengan metadata → galeri objek → tanggal pembaruan.

* Field yang belum tersedia disembunyikan atau diberi keterangan “Informasi belum tersedia” beserta kontak resmi bila ada.

### **M4. Paket & Desa Wisata**

* Dua bagian (tab atau segmen): Paket Wisata dan Desa Wisata, masing-masing dalam bentuk kartu dan halaman detail.

### **M5. Galeri**

* Grid foto dengan filter per objek, tampilan diperbesar (lightbox), serta caption dan kredit bila tersedia.

### **M6. Data Pariwisata**

* Filter periode (bulan, tahun) dan objek wisata di bagian atas halaman.

* Kartu angka ringkasan (total kunjungan, Wisnus, Wisman) dengan label periode yang jelas.

* Grafik tren bulanan dan tabel rincian per objek; bagian realisasi PAD bila sudah terbit.

* Blok metadata (periode, sumber, satuan/definisi, tanggal pembaruan) dan catatan “Data rekap bulanan, bukan kondisi real-time”.

### **M7-M9. Area Admin**

* Halaman login yang tidak ditautkan dari navigasi publik.

* Dashboard ringkasan dan menu: Objek Wisata, Paket Wisata, Desa Wisata, Galeri/Foto, Data Statistik, Pengguna (khusus Super Admin), dan Log Aktivitas.

* Formulir dengan validasi inline yang mempertahankan isian ketika validasi gagal.

* Unggah foto melalui pilih file atau drag-and-drop, dengan preview, indikator proses, serta pesan sukses/gagal.

* Dialog konfirmasi sebelum menghapus.

* Tabel data statistik per periode dengan penanda status Internal/Publik.

## **3.2 Antarmuka Perangkat Lunak (API)**

Endpoint berikut berlaku untuk implementasi berbasis REST pada Laravel. Bila halaman publik dirender di sisi server (Blade), rute web memiliki fungsi yang sama.

| Endpoint | Metode | Deskripsi | Akses |
| ----- | ----- | ----- | ----- |
| /api/destinasi | GET | Daftar objek berstatus Terbit; parameter q untuk pencarian nama. | Publik |
| /api/destinasi/{slug} | GET | Detail objek beserta foto dan ringkasan statistik Publik terakhir. | Publik |
| /api/paket-wisata, /api/paket-wisata/{slug} | GET | Daftar dan detail paket wisata Terbit. | Publik |
| /api/desa-wisata, /api/desa-wisata/{slug} | GET | Daftar dan detail desa wisata Terbit. | Publik |
| /api/galeri | GET | Daftar foto; filter per objek. | Publik |
| /api/statistik/kunjungan | GET | Data kunjungan berstatus Publik; filter periode dan objek; menyertakan metadata. | Publik |
| /api/statistik/pad | GET | Realisasi PAD berstatus Publik; filter periode dan objek. | Publik |
| /api/admin/auth/login, /logout | POST | Login dan logout admin. | Admin, Super Admin |
| /api/admin/dashboard | GET | Ringkasan konten dan tanggal pembaruan statistik. | Admin, Super Admin |
| /api/admin/destinasi | GET/POST/PUT/DELETE | CRUD objek wisata, termasuk status Draft/Terbit. | Admin, Super Admin |
| /api/admin/destinasi/{id}/foto | POST | Unggah foto untuk objek (validasi format dan ukuran). | Admin, Super Admin |
| /api/admin/foto/{id} | PATCH/DELETE | Ubah caption, kredit, urutan, atau foto utama; hapus foto. | Admin, Super Admin |
| /api/admin/paket-wisata, /api/admin/desa-wisata | GET/POST/PUT/DELETE | CRUD paket wisata dan desa wisata. | Admin, Super Admin |
| /api/admin/statistik/kunjungan, /api/admin/statistik/pad | GET/POST/PUT | Input dan koreksi data statistik per objek per periode. | Admin, Super Admin |
| /api/admin/statistik/{id}/publikasi | PATCH | Mengubah status Internal/Publik. | Admin, Super Admin |
| /api/admin/pengguna | GET/POST/PUT/PATCH | Kelola akun dan peran admin; nonaktifkan akun. | Super Admin |
| /api/admin/audit-log | GET | Riwayat aktivitas admin dengan filter waktu, pengguna, dan entitas. | Super Admin |

## **3.3 Antarmuka Eksternal**

| Layanan | Bentuk Integrasi | Catatan |
| ----- | ----- | ----- |
| **Google Maps** | Tautan directions berbasis URL (format https\://www\.google.com/maps/dir/?api=1\&destination=\<lat\>,\<lng\>). | Tanpa API key untuk MVP. Map View (FR-C3) dapat memakai Maps Embed. |
| **Platform review pihak ketiga dan Instagram objek** | Tautan keluar dari halaman detail. | Tidak ada sinkronisasi data review ke website. |
| **Server Kominfo** | Hosting, domain, SSL, backup, dan pipeline deployment. | Mengikuti SOP deployment dan pentest Kominfo. |
| **CCTV IP gerbang (Could Have)** | Tautan/embed tayangan bila diizinkan. | Hanya setelah akses, izin, dan keamanan disetujui (FR-J1). |

## **3.4 Antarmuka Perangkat Keras**

Tidak ada perangkat keras khusus. Website diakses melalui browser pada perangkat pengguna dan dijalankan di server yang dikelola Kominfo.

# **Bab 4\. Kebutuhan Fungsional**

Prioritas mengikuti hasil MoSCoW pada board UX Research dan rencana fitur pada presentasi: P1 \= Must Have (MVP), P2 \= Should Have, P3 \= Could Have. Kolom Ref. menunjuk Feature ID, alur, atau artefak riset asal kebutuhan.

## **4.1 FR-A. Beranda dan Navigasi (M1)**

| ID | Kebutuhan | Prioritas | Ref. |
| :---: | ----- | :---: | ----- |
| FR-A1 | Sistem harus berupa website responsif yang dapat diakses publik tanpa login melalui browser desktop, tablet, dan ponsel. | P1 | F01 |
| FR-A2 | Beranda harus menampilkan hero berisi identitas Pesona Kulon Progo dan pengantar singkat, kolom pencarian, serta pintasan langsung ke Objek Wisata, Paket & Desa Wisata, Data Pariwisata, dan Galeri. | P1 | F02 |
| FR-A3 | Navigasi utama dan kolom pencarian harus konsisten di seluruh halaman publik. | P1 | F01, F02 |
| FR-A4 | Beranda menampilkan sorotan objek wisata dalam kartu destinasi seragam tanpa menjejalkan seluruh detail ke hero. | P2 | F02, F04 |
| FR-A5 | Setiap tautan keluar (Google Maps, Instagram, platform review, situs pihak lain) harus diberi penanda tautan eksternal dan dibuka di tab baru. | P1 | Guardrail flow |
| FR-A6 | Footer memuat identitas dan kontak resmi Dinas Pariwisata serta tautan media sosial resmi yang disediakan Dinas. | P2 | Identitas Web App |

## **4.2 FR-B. Pencarian dan Katalog Objek Wisata (M2)**

| ID | Kebutuhan | Prioritas | Ref. |
| :---: | ----- | :---: | ----- |
| FR-B1 | Sistem harus menampilkan daftar delapan objek wisata teretribusi berstatus Terbit dalam kartu destinasi seragam: foto representatif, nama resmi, dan ringkasan/lokasi singkat. | P1 | F03, F04 |
| FR-B2 | Sistem harus menyediakan pencarian berdasarkan nama objek wisata dari halaman Objek Wisata dan kolom Telusuri pada navigasi. | P1 | F03 |
| FR-B3 | Bila pencarian tidak menemukan hasil, sistem harus menampilkan empty state berisi saran mengubah kata kunci dan tombol reset yang mengembalikan daftar lengkap. | P1 | F03, Flow A |
| FR-B4 | Kartu dan daftar tidak boleh menampilkan rating, tingkat keramaian, atau informasi lain yang tidak didukung sumber resmi. | P1 | F04 |
| FR-B5 | Pencarian dapat diperluas ke Paket Wisata dan Desa Wisata, dengan hasil dikelompokkan per kategori. | P2 | F03 |

## **4.3 FR-C. Detail Objek Wisata dan Directions (M3)**

| ID | Kebutuhan | Prioritas | Ref. |
| :---: | ----- | :---: | ----- |
| FR-C1 | Halaman detail harus memuat nama resmi, foto utama, dan deskripsi, serta field berikut bila tersedia: harga tiket, aktivitas/objek di dalam destinasi, fasilitas, alamat/lokasi, dan kontak pengelola. | P1 | F05 |
| FR-C2 | Field yang belum tersedia tidak boleh diisi tebakan. Sistem menyembunyikannya atau menampilkan keterangan bahwa informasi belum tersedia, beserta kontak resmi bila ada. | P1 | F05, Flow A |
| FR-C3 | Sistem harus menyediakan tombol “Buka di Google Maps” yang membuka directions ke titik lokasi terverifikasi yang tersimpan pada data objek. | P1 | F06 |
| FR-C4 | Kontak pengelola (telepon, WhatsApp, atau email) dapat langsung diketuk atau diklik bila tersedia. | P2 | Flow A |
| FR-C5 | Sistem dapat menampilkan tautan ke kanal review pihak ketiga yang sudah ada (mis. Google Maps) dan akun Instagram resmi objek bila tersedia. Sistem tidak membangun fitur review internal. | P2 | F05 |
| FR-C6 | Halaman detail harus menampilkan galeri foto milik objek tersebut. | P1 | F05, F08 |
| FR-C7 | Halaman detail dapat menampilkan ringkasan kunjungan bulanan objek dari periode terakhir berstatus Publik, lengkap dengan metadata (FR-F4). | P2 | F09, F12 |
| FR-C8 | Halaman detail harus menampilkan tanggal terakhir konten diperbarui. | P1 | Risiko informasi usang |
| FR-C9 | Bila halaman gagal dimuat karena gangguan jaringan, sistem harus menampilkan pesan galat dengan opsi coba lagi atau kembali. | P1 | Flow A |

## **4.4 FR-D. Paket Wisata dan Desa Wisata (M4)**

| ID | Kebutuhan | Prioritas | Ref. |
| :---: | ----- | :---: | ----- |
| FR-D1 | Sistem harus menampilkan daftar Paket Wisata dan halaman detailnya sesuai materi yang tersedia (nama, deskripsi, destinasi yang dicakup, informasi harga/penyelenggara dan kontak bila tersedia). | P1 | F07 |
| FR-D2 | Sistem harus menampilkan daftar Desa Wisata beserta profilnya (nama, deskripsi, lokasi, foto, kontak bila tersedia). | P1 | F07 |
| FR-D3 | Detail atau tautan paket/desa wisata hanya ditampilkan bila didukung sumber; sistem tidak membuat URL atau detail yang tidak ada. | P1 | F07 |
| FR-D4 | Paket wisata dapat ditautkan ke objek wisata yang dicakup sehingga pengguna dapat berpindah ke halaman detail objek. | P2 | F07 |

## **4.5 FR-E. Galeri Dokumentasi (M5)**

| ID | Kebutuhan | Prioritas | Ref. |
| :---: | ----- | :---: | ----- |
| FR-E1 | Sistem harus menyediakan halaman galeri foto dokumentasi destinasi yang dapat difilter per objek wisata. | P1 | F08 |
| FR-E2 | Caption, lokasi, dan kredit foto hanya ditampilkan bila informasinya tersedia. | P1 | F08 |
| FR-E3 | Foto dapat diperbesar (lightbox) dan dinavigasi secara berurutan. | P2 | F08 |

## **4.6 FR-F. Data Pariwisata (M6)**

| ID | Kebutuhan | Prioritas | Ref. |
| :---: | ----- | :---: | ----- |
| FR-F1 | Sistem harus menampilkan jumlah kunjungan per objek wisata per bulan berdasarkan data berstatus Publik. | P1 | F09 |
| FR-F2 | Jumlah kunjungan harus dipisah menjadi Wisnus dan Wisman, dengan label dan satuan sesuai definisi sumber. | P1 | F10 |
| FR-F3 | Sistem menampilkan realisasi PAD per objek per bulan bila data tersedia dan publikasinya diizinkan Dinas, lengkap dengan unit (Rupiah) dan definisi sumber. | P2 | F11 |
| FR-F4 | Setiap komponen statistik (kartu angka, grafik, tabel) wajib menampilkan metadata: periode laporan, sumber, satuan/definisi, dan tanggal pembaruan. | P1 | F12 |
| FR-F5 | Sistem tidak boleh memakai label “hari ini”, “saat ini”, “live”, atau “real-time” untuk data bulanan, dan harus menampilkan catatan bahwa data merupakan rekap periode bulanan. | P1 | F09, F12  |
| FR-F6 | Sistem harus menyediakan filter periode (bulan dan tahun) dan objek wisata. Filter berlaku serentak pada kartu angka, grafik, dan tabel di halaman yang sama. Tampilan default adalah periode terakhir berstatus Publik. | P1 | F09 |
| FR-F7 | Data harus disajikan dalam grafik tren bulanan dan tabel rincian per objek agar mudah dipahami. | P1 | Masalah 5 (Subbab 2.1) |
| FR-F8 | Bila data periode yang dipilih belum tersedia, sistem harus menampilkan keterangan “data belum tersedia”, bukan angka nol. | P1 | Data contract IA |
| FR-F9 | Perbandingan antarperiode atau antarobjek hanya ditampilkan bila unit dan definisi datanya sama. | P2 | F11 |

## **4.7 FR-G. Autentikasi dan Manajemen Pengguna Admin (M7)**

| ID | Kebutuhan | Prioritas | Ref. |
| :---: | ----- | :---: | ----- |
| FR-G1 | Area admin harus terpisah dari jalur publik dan hanya dapat diakses setelah login. Halaman login tidak ditautkan dari navigasi publik. | P1 | IA Area Dinas |
| FR-G2 | Sistem harus menerapkan kontrol akses berbasis peran (Super Admin dan Admin). Setiap menu dan aksi dibatasi sesuai peran. | P1 | Admin Dashboard |
| FR-G3 | Super Admin harus dapat menambah akun, mengubah peran, menonaktifkan akun, dan mengatur ulang kata sandi admin. | P1 | — |
| FR-G4 | Bila akses ditolak (kredensial salah, akun nonaktif, atau peran tidak sesuai), sistem harus menampilkan pesan yang jelas dan mengarahkan pengguna ke PIC akses. | P1 | Flow B1 |
| FR-G5 | Sistem harus mencatat audit log untuk login serta setiap penambahan, perubahan, penghapusan, dan perubahan status konten, data, dan akun (siapa, kapan, apa yang berubah). Super Admin dapat melihat log ini. | P1 | Handoff checklist |
| FR-G6 | Mekanisme autentikasi menyesuaikan ketentuan Kominfo; bila diwajibkan, login diintegrasikan dengan sistem akun Pemkab yang berlaku. | P2 | Flow B1 |

## **4.8 FR-H. Dashboard Admin dan Manajemen Konten (M8)**

| ID | Kebutuhan | Prioritas | Ref. |
| :---: | ----- | :---: | ----- |
| FR-H1 | Sistem harus menyediakan dashboard admin yang menampilkan ringkasan jumlah objek, paket, desa wisata, dan foto; konten berstatus Draft; serta tanggal pembaruan data statistik terakhir. | P1 | Admin Dashboard |
| FR-H2 | Admin dan Super Admin harus dapat menambah, melihat, mengubah, dan menghapus (CRUD) objek wisata beserta seluruh field pada FR-C1, koordinat lokasi, tautan Instagram/review, dan foto utama. | P1 | CRUD tempat wisata |
| FR-H3 | Admin dan Super Admin harus dapat melakukan CRUD paket wisata. | P1 | CRUD paket wisata |
| FR-H4 | Admin dapat melakukan CRUD desa wisata. | P2 | F07 |
| FR-H5 | Sistem harus menyediakan alur unggah foto: pilih objek → pilih/unggah file → validasi → preview pada objek terpilih → simpan → konfirmasi sukses atau gagal. | P1 | F13 |
| FR-H6 | Sistem harus memvalidasi file foto (format JPG, PNG, atau WebP; ukuran maksimal 5 MB, dapat dikonfigurasi). Bila tidak valid, sistem menjelaskan format/ukuran yang diterima dan mempertahankan objek yang sudah dipilih. | P1 | F13, Flow B1 |
| FR-H7 | Admin dan Super  Admin harus dapat mengelola foto galeri tiap objek: mengubah caption dan kredit, mengatur urutan, menetapkan foto utama, dan menghapus foto. | P1 | CRUD foto galeri |
| FR-H8 | Setiap konten memiliki status Draft atau Terbit; hanya konten Terbit yang tampil di website publik. Konten hasil migrasi dari OpenTrip masuk sebagai Draft hingga diverifikasi. | P1 | F01 (risiko reuse) |
| FR-H9 | Sistem harus meminta konfirmasi sebelum menghapus konten atau foto, dan menampilkan dampaknya (mis. foto yang ikut terhapus). | P1 | Flow kelola konten |
| FR-H10 | Sistem harus mencatat otomatis tanggal pembaruan dan akun (Admin/Super Admin) yang terakhir mengubah setiap konten. | P1 | FR-C8 |
| FR-H11 | Sistem mengompres foto dan membuat beberapa ukuran (thumbnail dan ukuran tampilan) secara otomatis saat diunggah. | P2 | NFR-3 |
| FR-H12 | Formulir harus memvalidasi field wajib secara inline dan mempertahankan isian ketika validasi gagal. | P1 | Flow kelola konten |

## **4.9 FR-I. Manajemen Data Statistik (M9)**

| ID | Kebutuhan | Prioritas | Ref. |
| :---: | ----- | :---: | ----- |
| FR-I1 | Admin dan Super Admin harus dapat menginput dan mengubah data kunjungan bulanan per objek: periode (bulan, tahun), objek, jumlah Wisnus, jumlah Wisman, sumber, dan catatan. Total kunjungan dihitung otomatis. | P1 | F09, F10, Flow B2 |
| FR-I2 | Admin dan Super Admin harus dapat menginput realisasi PAD per objek per bulan beserta nilai (Rupiah), definisi, dan sumber. | P2 | F11 |
| FR-I3 | Sistem harus memvalidasi input statistik: bilangan bulat non-negatif, satu record per objek per periode (tanpa duplikasi), dan sumber wajib diisi. | P1 | Flow B2 |
| FR-I4 | Setiap record statistik memiliki status publikasi Internal atau Publik. Hanya record Publik yang ditampilkan di website; record baru berstatus Internal secara default. | P1 | Flow B2 |
| FR-I5 | Sistem harus mencatat otomatis tanggal pembaruan record statistik dan menampilkannya sebagai metadata di halaman publik. | P1 | F12 |
| FR-I6 | Setiap koreksi angka pada record yang sudah Publik tercatat dalam riwayat perubahan (nilai lama, nilai baru, akun pengubah, waktu, dan alasan). | P2 | Flow B2 |
| FR-I7 | Sistem dapat menyediakan impor data dari file Excel dengan template baku. Fitur ini menunggu konfirmasi format file dan mekanisme kerja Dinas; tanpa konfirmasi, input dilakukan melalui formulir (FR-I1). | P3 | \- |

## **4.10 FR-J. Fitur Lanjutan / Could Have (M10)**

Kebutuhan berikut tidak termasuk MVP. Pengembangan hanya dilakukan setelah syarat yang disebutkan terpenuhi dan divalidasi bersama Dinas.

| ID | Kebutuhan | Prioritas | Ref. |
| :---: | ----- | :---: | ----- |
| FR-J1 | Tombol Live CCTV Gerbang: tautan atau tombol ke tayangan IP camera di gerbang/pos retribusi, hanya bila akses, izin, dan keamanan disetujui. Tayangan diberi label “kondisi gerbang” dan tidak diklaim sebagai kepadatan seluruh area destinasi. | P3 | F14 |
| FR-J2 | Panduan Persiapan Kunjungan (trip planner): checklist dan tautan ke harga, aktivitas, lokasi/jarak, akses, transportasi, budget, dan kebutuhan sebelum berangkat. Tidak membuat itinerary otomatis atau estimasi biaya. Perlu validasi ke wisatawan selain responden awal. | P3 | F17 |
| FR-J3 | Notifikasi/pengumuman: banner informasi penting yang dikelola Admin (mis. penutupan sementara objek). Bentuk dan kanal notifikasi perlu dikonfirmasi. | P3 | Less Priority |
| FR-J4 | Prediksi pola keramaian hari kunjungan berbasis machine learning. Status masih diskusi; membutuhkan riwayat kunjungan harian (mis. dari e-ticketing) karena data saat ini berskala bulanan. | P3 (diskusi) | Discussion |

# **Bab 5\. Kebutuhan Non-Fungsional**

| ID | Kebutuhan | Kategori |
| :---: | ----- | ----- |
| NFR-1 | Wisatawan dapat mencapai detail objek wisata dari beranda dalam maksimal tiga klik/ketukan. Label dan istilah konsisten dan berbahasa Indonesia. Target ini merupakan target awal yang difinalkan pada uji usability. | Usability |
| NFR-2 | Tampilan berfungsi baik pada lebar layar 360–1920 px tanpa scroll horizontal; target sentuh minimal 44 × 44 px pada ponsel. | Responsif |
| NFR-3 | Halaman publik memuat konten utama (LCP) dalam kurang dari 3 detik pada jaringan 4G. Gambar dikompresi (WebP) dan dimuat secara lazy-load agar website ringan. | Performa |
| NFR-4 | Kompatibel dengan dua versi terbaru Chrome, Firefox, Safari, dan Edge, termasuk Chrome Android dan Safari iOS. | Kompatibilitas |
| NFR-5 | Memenuhi prinsip dasar WCAG 2.1 level AA: teks alternatif pada gambar, kontras teks minimal 4,5:1, navigasi keyboard, label pada form, dan grafik yang tidak hanya mengandalkan warna. | Aksesibilitas |
| NFR-6 | URL berbasis slug, title dan meta description unik per halaman, Open Graph untuk tautan yang dibagikan di media sosial, sitemap.xml, dan data terstruktur schema.org (TouristAttraction) agar informasi resmi mudah ditemukan di mesin pencari. | SEO |
| NFR-7 | Seluruh komunikasi melalui HTTPS; kata sandi disimpan dengan hash (bcrypt/Argon2); proteksi CSRF, XSS, dan SQL injection; pembatasan percobaan login; batas waktu sesi admin; kontrol akses diperiksa di server; validasi unggahan berdasarkan MIME dan ekstensi dengan nama file acak dan tanpa eksekusi; security header. Sistem harus lolos security review dan pentest Kominfo sebelum produksi. | Keamanan |
| NFR-8 | Tidak ada data, harga, kontak, rating, atau tingkat keramaian fiktif di lingkungan produksi. Data dummy hanya dipakai di staging dan ditandai jelas. Setiap statistik publik memiliki metadata lengkap. | Integritas data |
| NFR-9 | Setiap endpoint memiliki penanganan galat yang informatif tanpa membocorkan detail teknis. Backup database dan file mengikuti kebijakan server Kominfo. | Keandalan |
| NFR-10 | Audit log menyimpan identitas admin, waktu, aksi, dan entitas yang berubah, serta disimpan minimal satu tahun. | Auditabilitas |
| NFR-11 | Dibangun dengan Laravel 12 dan MySQL sesuai sistem yang berjalan; kode mengikuti konvensi Laravel dan diberi komentar; source code dikelola di repository GitHub; konten dapat diperbarui melalui area admin tanpa mengubah kode. | Pemeliharaan |
| NFR-12 | API terdokumentasi; tersedia README, panduan deployment, dan panduan singkat penggunaan area admin untuk Dinas. | Dokumentasi |
| NFR-13 | Sistem tetap responsif saat lonjakan kunjungan pada musim liburan dengan caching halaman publik dan aset statis. | Skalabilitas |
| NFR-14 | Website tidak mengumpulkan data pribadi pengunjung. Data admin dibatasi pada yang diperlukan untuk autentikasi dan audit. Analitik, bila dipakai, tidak menyimpan identitas pribadi. | Privasi |
| NFR-15 | Pengujian fungsional, integrasi, dan UAT dijalankan di staging sebelum produksi, termasuk skenario empty state, galat jaringan, unggah foto gagal, dan data statistik kosong. | Pengujian |
| NFR-16 | Deployment mengikuti SOP Kominfo dengan lingkungan staging dan produksi yang terpisah. | Deployment |

[image1]: <data:image/png;base64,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>

[image2]: <data:image/png;base64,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>

[image3]: <data:image/png;base64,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>