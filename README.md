# Fase 4 — Bagian B: Aplikasi Web CRUD PHP + PostgreSQL
**Mata Kuliah:** KOM2206 Basis Data  
**Semester:** Ganjil 2026/2027  
**Kelompok:** 5 (Nizar Adi Saputra, Kanaya Mutia Rasya, Muhammad Dhimas Yudistira)  
**Proyek:** Sistem Informasi Operasional 180 Degrees Consulting IPB

---

## 🎯 Proses Bisnis yang Diimplementasikan
**Manajemen Penugasan Anggota ke Proyek**  
Sistem ini memungkinkan pengelolaan tim proyek konsultasi dengan aturan bisnis:
- Relasi many-to-many `penugasan_anggota` (PK komposit: `id_anggota` + `id_proyek`)
- Anggota memiliki peran **Project Leader** atau **Consultant**
- **Maksimal 2 proyek berstatus *Active* sekaligus per konsultan** (aturan Fase 1)
- Penugasan **hanya diperbolehkan pada proyek berstatus *Active*** (aturan Fase 1)

---

## 🗂️ Struktur Folder
```
Fase4_Submission/
├── database_SistemInformasi180DC.sql   # Export skema + data (PostgreSQL 18)
├── source/                             # Kode aplikasi (letakan di XAMPP htdocs/proyek_180dc)
│   ├── config/
│   │   ├── db.php         # Koneksi DB + helper h() & ambil_flash()
│   │   └── rules.php      # Aturan bisnis (validation maks 2 Active, duplikat, status)
│   ├── layout/
│   │   ├── header.php     # Topbar, flash, CSS
│   │   └── footer.php
│   ├── penugasan/
│   │   ├── index.php      # List penugasan (Read + aksi Edit/Hapus)
│   │   ├── create.php     # Form Tambah (Create) — validasi aturan bisnis
│   │   ├── edit.php       # Form Ubah peran (Update)
│   │   └── delete.php     # Hapus penugasan (Delete + confirm JS)
│   ├── index.php          # Dashboard ringkasan + komposisi tim
│   └── tests/
│       ├── setup_test_db.sql  # Basis data uji terpisah
│       └── test_rules.php     # 12 unit test aturan bisnis (PASS 12/12)
├── screenshots/            # Screenshot UI (5 gambar)
└── Dokumentasi_Fase4.pdf    # Dokumentasi singkat 1–2 halaman
```

---

## 🚀 Cara Menjalankan
1. **Prasyarat**: XAMPP (Apache + PHP 8.x), PostgreSQL 18.
2. **Restore database**:
   ```bash
   psql -U postgres -h localhost -f database_SistemInformasi180DC.sql
   ```
   (Membuat database `SistemInformasi180DC` dengan 8 tabel + 67 record)
3. **Letakkan folder `source/`** di `C:/xampp/htdocs/proyek_180dc/`
4. **Pastikan koneksi** di `config/db.php` cocok (default: host=localhost, db=SistemInformasi180DC, user=postgres, pass='').
5. **Jalankan Apache** dari XAMPP Control Panel.
6. **Buka browser**:
   - `http://localhost/proyek_180dc/` — Dashboard
   - `http://localhost/proyek_180dc/penugasan/` — CRUD Penugasan

---

## ✅ Fitur CRUD
| Operasi | Halaman | Validasi |
|---------|---------|----------|
| **Create** | `create.php` | Anggota & proyek wajib, peran valid, proyek *Active*, max 2 proyek *Active* per anggota, tidak duplikat |
| **Read** | `index.php` (list) | Tampil anggota + nama, proyek + nama, status badge, peran badge, aksi Edit/Hapus |
| **Update** | `edit.php` | Hanya peran yang diubah (PK komposit tidak diubah), validasi peran |
| **Delete** | `delete.php` | Konfirmasi JS, redirect ke list + flash message |

**Keamanan**: Semua query pakai `pg_query_params()` (prepared statement). Output di-escape `h()`.

---

## 🧪 Testing
- Unit test aturan bisnis: `php tests/test_rules.php` → **12/12 PASS**
- E2E manual via browser: Create → Edit → Delete + kasus negatif (duplikat, non-Active, limit 2) → semua benar

---

## 📸 Screenshot (di folder `screenshots/`)
1. `dashboard.png` — Ringkasan proyek & komposisi tim
2. `penugasan_list.png` — Daftar penugasan dengan badge & aksi
3. `penugasan_create.png` — Form tambah dengan dropdown anggota/proyek
4. `penugasan_edit.png` — Form ubah peran
5. `penugasan_delete_confirm.png` — Konfirmasi hapus di browser

---

## 📄 Dokumentasi Lengkap
Lihat `Dokumentasi_Fase4.pdf` (1–2 halaman): deskripsi sistem, diagram ER singkat, alur proses bisnis, struktur tabel, langkah eksekusi, bukti testing.

---

## 🔗 Kaitan Fase 1–3
- **Fase 1**: Konseptual ER (entitas ANGGOTA, PROYEK, PENUGASAN_ANGGOTA, DELIVERABLE, KLIEN, EVALUASI_KINERJA)
- **Fase 2**: Logical 3NF → 8 tabel, PK/FK, CHECK constraints
- **Fase 3**: Fisik PostgreSQL 18, skema `public`, 8 tabel, indeks, query Mission Objective (anggota aktif, proyek "Strategy"/"Data", statistik evaluasi)
- **Fase 4 (ini)**: Implementasi fisik CRUD web pada proses **Penugasan Anggota**, menerapkan aturan bisnis di lapisan aplikasi.

---

*Dibuat untuk submission Proyek Fase 4 Basis Data KOM2206 — Kelompok 5, 180DC IPB.*