# Panduan Deploy — Supabase (database) + Render (PHP)

Aplikasi: **Sistem Manajemen Operasional 180 Degrees Consulting IPB** — Fase 4 Bagian B (KOM2206).
Arsitektur: PHP 8 + Apache di Render (Docker) → PostgreSQL di Supabase.

---

## 0. Ringkasan yang sudah disiapkan

| Berkas | Fungsi |
|---|---|
| `config/db.php` | Koneksi DB. Membaca `DATABASE_URL` (URI Supabase), lalu `DB_*` terpisah, lalu default lokal XAMPP. Menambahkan `sslmode=require` otomatis untuk host non-lokal. |
| `_deploy/setup_supabase.sql` | Skema + data (9 tabel, 13 penugasan). Dump lokal yang sudah dibersihkan dari setelan khusus PG 17/18 dan `search_path` disetel ke `public`. |
| `Dockerfile` | `php:8.3-apache` + ekstensi `pgsql`. |
| `docker-entrypoint.sh` | Memetakan port Apache ke `$PORT` milik Render. |
| `.htaccess` | Menolak akses ke `.sql`, `.md`, `.sh`. |

---

## 1. Impor skema ke Supabase

**Cara A — SQL Editor (tanpa terminal)**

1. Supabase Dashboard → project `180dc-management-system` → **SQL Editor** → **New query**.
2. Buka `_deploy/setup_supabase.sql`, salin seluruh isinya, tempel, lalu **Run**.
3. Cek **Table Editor**: harus ada 9 tabel (`anggota`, `anggota_tetap`, `deliverable`, `evaluasi_kinerja`, `klien`, `penugasan_anggota`, `probies`, `proyek`, `proyek_anggota`→ tidak ada).
4. `select count(*) from public.penugasan_anggota;` → **13**.

**Cara B — psql dari laptop**

```bash
psql "postgresql://postgres.<ref>:<password>@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres?sslmode=require" \
     -f _deploy/setup_supabase.sql
```

> Pakai **Session pooler** (IPv4). Koneksi langsung `db.<ref>.supabase.co:5432` hanya IPv6 dan sering gagal dari jaringan rumah/render.

---

## 2. Ambil connection string

Supabase Dashboard → tombol **Connect** (kanan atas) → tab **Session pooler** → **Copy**.

Bentuknya:

```
postgresql://postgres.psoobctyfoxudqnkqdqdo:[YOUR-PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres
```

Ganti `[YOUR-PASSWORD]` dengan password database project. **Jangan commit URI ini ke repo.**

---

## 3. Deploy ke Render

1. [render.com](https://render.com) → **New +** → **Web Service**.
2. **Public Git repository** → `https://github.com/Viscerall/kom2206-fase4-180dc`
3. Branch: **`deploy-supabase`**
4. **Root Directory**: `deploy_supabase_render`
5. Runtime: **Docker** · Dockerfile Path: `./Dockerfile`
6. Instance Type: **Free**
7. **Environment Variables** → `DATABASE_URL` = connection string langkah 2.
8. **Create Web Service**. Build pertama ±3–5 menit.
9. URL akhir: `https://<nama-service>.onrender.com`

---

## 4. Batasan free tier (penting, jujur)

- **Render free**: service tidur setelah ±15 menit tanpa trafik. Buka pertama kali bisa 30–60 detik.
- **Supabase free**: project **di-pause otomatis setelah 7 hari tanpa aktivitas**. Kalau di-pause, aplikasi error sampai project di-restore dari dashboard (1 klik, ±1 menit).
- Supabase free: 500 MB database, 5 GB egress — data kita 14 KB, jauh di bawah batas.

Untuk pemakaian kelas/demo, batasan ini wajar. Kalau mau selalu hidup, perlu paket berbayar (±$7/bln Supabase + $7/bln Render).

---

## 5. Verifikasi setelah deploy

```bash
curl -o /dev/null -w '%{http_code}\n' https://<service>.onrender.com/
curl -o /dev/null -w '%{http_code}\n' https://<service>.onrender.com/penugasan/
```

Harus `200`. Lalu uji di UI:
- Tambah penugasan **duplikat** → ditolak ("sudah ditugaskan").
- Tambah ke proyek **bukan Active** → ditolak ("hanya proyek Active").
- Anggota dengan **2 proyek Active** → ditolak (batas maksimal 2).
- Tambah/edit/hapus valid → berhasil dan data berubah di Table Editor Supabase.