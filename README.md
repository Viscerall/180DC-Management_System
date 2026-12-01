# Fase 4 — Bagian B: Aplikasi Web CRUD PHP + PostgreSQL

**Mata Kuliah:** KOM2206 Basis Data  
**Kelompok:** 5 (Nizar Adi Saputra, Kanaya Mutia Rasya, Muhammad Dhimas Yudistira)  
**Proyek:** Sistem Informasi Operasional 180 Degrees Consulting IPB  
**Teknologi:** PHP 8.x, PostgreSQL, HTML/CSS/JavaScript

---

## Ringkasan

Aplikasi web mengelola operasional konsultasi 180DC IPB: data klien, proyek, anggota, penugasan tim, deliverable, evaluasi kinerja, dan laporan. Proses bisnis utama adalah penugasan anggota ke proyek (relasi many-to-many melalui tabel `penugasan_anggota`).

Seluruh source code pada folder `source/` sudah dibersihkan dari baris komentar, sehingga hanya berisi pernyataan program.

---

## Struktur folder

```
Fase4_Submission/
├── database_SistemInformasi180DC.sql   # Dump PostgreSQL (8 tabel)
├── Dokumentasi_Fase4.pdf               # Dokumentasi aplikasi + screenshot
├── README.md
├── screenshots/                        # Screenshot antarmuka
└── source/                             # Aplikasi (tanpa file hosting/Docker)
    ├── index.php                       # Dashboard
    ├── config/                         # db.php, helpers.php, rules.php, ui.php
    ├── layout/                         # header.php, footer.php
    ├── klien/  proyek/  anggota/  penugasan/  deliverable/  evaluasi/  laporan/
    ├── assets/style.css
    └── tests/                          # setup_test_db.sql, smoke_rules.php
```

---

## Modul dan fungsi

- **Dashboard** — ringkasan indikator operasional dan navigasi modul.
- **Klien** — tambah, lihat, ubah, hapus data klien.
- **Proyek** — CRUD proyek, halaman detail, perubahan status.
- **Anggota** — CRUD konsultan dengan subtipe anggota tetap dan probies.
- **Penugasan** — hubungkan anggota ke proyek, atur peran, validasi batas proyek aktif.
- **Deliverable** — tugas proyek, status, tenggat, keterangan.
- **Evaluasi kinerja** — catatan penilaian anggota pada proyek.
- **Laporan** — rekapitulasi beberapa entitas dan ekspor CSV.

---

## Aturan bisnis

1. Penugasan hanya dapat dibuat untuk proyek berstatus **Active**.
2. Seorang anggota maksimal memiliki **dua proyek Active** secara bersamaan.
3. Pasangan anggota–proyek tidak boleh duplikat (primary key komposit).
4. Peran dibatasi pada **Project Leader** atau **Consultant**.
5. Deliverable melekat pada proyek; skema tidak menyimpan `id_anggota` di tabel deliverable.

Semua query memakai prepared statement (`pg_query_params`) dan output di-escape melalui helper `h()`.

---

## Cara menjalankan

1. Pasang XAMPP (Apache + PHP 8.x) dan PostgreSQL.
2. Restore basis data:
   ```bash
   psql -U postgres -h localhost -f database_SistemInformasi180DC.sql
   ```
3. Salin isi folder `source/` ke `C:/xampp/htdocs/proyek_180dc/`.
4. Sesuaikan koneksi di `config/db.php` dengan lingkungan lokal.
5. Jalankan Apache, lalu buka `http://localhost/proyek_180dc/`.

---

## Pengujian

Skrip `source/tests/smoke_rules.php` dijalankan dari CLI untuk memeriksa aturan penugasan terhadap basis data. Pengujian manual melalui browser mencakup alur create, read, update, delete serta kasus negatif (duplikat, proyek non-Active, batas dua proyek Active).

---

## Screenshot (`screenshots/`)

`dashboard.png`, `proyek_list.png`, `anggota_list.png`, `penugasan_list.png`, `penugasan_create.png`, `laporan.png`.

---

## Kaitan Fase 1–3

- **Fase 1** — perancangan konseptual ER.
- **Fase 2** — pemetaan logis ke tabel, primary/foreign key, dan constraint.
- **Fase 3** — implementasi fisik pada PostgreSQL.
- **Fase 4** — implementasi aplikasi web CRUD yang menerapkan aturan bisnis pada lapisan aplikasi.

---

*Dibuat untuk submission Proyek Fase 4 Basis Data KOM2206 — Kelompok 5, 180DC IPB.*
