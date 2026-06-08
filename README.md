# SITTA — Sistem Informasi Distribusi Bahan Ajar

**SITTA** (*Sistem Informasi Distribusi Bahan Ajar*) adalah aplikasi web interaktif yang dirancang untuk memantau, melacak, dan mengelola stok serta distribusi bahan ajar (Buku Materi Pokok / BMP) di Universitas Terbuka. Aplikasi ini mengusung antarmuka modern bertema **Dark Mode** dengan sentuhan **Glassmorphism**, mikro-animasi halus, dan tata letak responsif (*Mobile-First Design*).

Proyek ini dibuat untuk memenuhi **Tugas 1** pada mata kuliah **Pemrograman Berbasis Web (STSI4209)**.

---

## 🚀 Fitur Utama

1. **Sistem Autentikasi Pengguna**:
   - Fitur login dengan validasi formulir sisi klien.
   - Pendaftaran akun baru yang disimulasikan secara dinamis.
   - Modal pemulihan kata sandi jika pengguna lupa kata sandi mereka.
   - Proteksi rute berbasis sesi (`sessionStorage`). Jika belum login, pengguna otomatis diarahkan kembali ke halaman login.
2. **Dashboard Statistik & Katalog**:
   - Kartu statistik dinamis (Total Bahan Ajar, Total Stok, Lokasi Distribusi, Pengiriman Aktif).
   - Katalog visual kartu bahan ajar dengan fitur pencarian instan (*real-time*).
   - Fitur pembesaran cover buku secara *fullscreen overlay* saat gambar diklik.
3. **Manajemen Stok Bahan Ajar**:
   - Tabel data inventaris bahan ajar yang rapi.
   - Pencarian berdasarkan kode lokasi, kode barang, nama, atau jenis.
   - Fitur pengurutan data (*sorting*) naik/turun (Ascending/Descending) di setiap kolom tabel.
   - Fitur **Tambah Stok** melalui formulir interaktif di dalam modal dengan validasi penuh.
   - Fitur **Hapus Stok** (khusus role *Administrator*).
   - Fitur **Cetak** halaman stok yang dioptimalkan untuk media cetak/PDF.
4. **Pelacakan Pengiriman (Tracking)**:
   - Pencarian riwayat pengiriman menggunakan Nomor DO (*Delivery Order*).
   - Tampilan alur perjalanan paket menggunakan visualisasi *vertical timeline* interaktif.
   - Informasi detail pengiriman seperti ekspedisi, tanggal pengiriman, penerima, dan total biaya.
5. **Responsivitas & Efek Visual Premium**:
   - Animasi latar belakang melayang (*floating background orbs*).
   - Efek *shimmer/skeleton loading* untuk simulasi pemuatan data.
   - Sistem notifikasi dinamis (*Toast Notification*) untuk memberi umpan balik aksi pengguna.
   - Sidebar navigasi yang dapat diciutkan (*collapsible sidebar menu*) di layar perangkat seluler.

---

## 🛠️ Teknologi yang Digunakan

- **Struktur**: HTML5 (Elemen semantik untuk aksesibilitas dan SEO).
- **Gaya & Desain**: Vanilla CSS3 (Variabel CSS/HSL untuk tema, Flexbox, CSS Grid, Media Queries, Keyframe Animations, Backdrop-filter).
- **Logika & Interaksi**: Vanilla JavaScript ES6 (Manipulasi DOM, Event Listener, `sessionStorage` & `localStorage`, penanganan array & objek dinamis).
- **Tipografi**: Google Fonts (Inter & Outfit).

---

## 📂 Struktur Direktori Proyek

```text
SITTA/
│
├── index.html            # File entri utama (mengalihkan ke login/dashboard berdasarkan sesi)
├── login.html            # Halaman login, registrasi, dan lupa password
├── dashboard.html        # Halaman dashboard & katalog utama
├── stok.html             # Halaman manajemen stok bahan ajar
├── tracking.html         # Halaman pencarian & pelacakan pengiriman bahan ajar
│
├── css/
│   └── style.css         # Desain tema, tata letak, komponen, dan animasi
│
├── js/
│   ├── data.js           # Berisi data mock/dummy pengguna, bahan ajar, dan data pelacakan
│   └── script.js         # Logika operasional aplikasi, validasi form, sorting, routing, dll.
│
├── img/                  # Aset gambar cover buku dan media pendukung
└── README.md             # Dokumentasi proyek (file ini)
```

---

## 🔑 Kredensial Akun Pengujian

Anda dapat menggunakan salah satu akun berikut untuk masuk dan menguji fungsionalitas aplikasi:

| No | Email | Password | Role / Hak Akses | Lokasi / Penempatan |
|:---|:---|:---|:---|:---|
| 1 | `rina@ut.ac.id` | `rina123` | UPBJJ-UT | UPBJJ Jakarta |
| 2 | `agus@ut.ac.id` | `agus123` | UPBJJ-UT | UPBJJ Makassar |
| 3 | `siti@ut.ac.id` | `siti123` | Puslaba | Pusat |
| 4 | `doni@ut.ac.id` | `doni123` | Fakultas | FISIP |
| 5 | `admin@ut.ac.id` | `admin123` | Administrator (Bisa hapus stok) | Pusat |

---

## ⚙️ Cara Menjalankan Aplikasi

Aplikasi ini sepenuhnya berjalan di sisi klien (*Client-Side*) dan tidak memerlukan instalasi basis data atau server web eksternal untuk dijalankan secara lokal:

1. Unduh atau salin seluruh folder proyek `SITTA`.
2. Buka file `index.html` dengan cara klik dua kali, atau klik kanan lalu pilih **Open With** dan gunakan browser favorit Anda (Google Chrome, Mozilla Firefox, Microsoft Edge, Safari, dll.).
3. **Rekomendasi Pengembangan**: Buka folder `SITTA` menggunakan text editor seperti VS Code, lalu jalankan ekstensi **Live Server** untuk performa routing lokal yang optimal.

---

*Hak Cipta &copy; 2025 SITTA — Universitas Terbuka. Sistem Informasi Distribusi Bahan Ajar.*
