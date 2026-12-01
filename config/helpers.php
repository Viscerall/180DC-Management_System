<?php
/**
 * Helper & aturan bisnis universal untuk seluruh modul CRUD 180DC.
 */

/** Kumpulan status proyek yang diizinkan (urutan: Proposed -> Active -> Under Review -> Completed). */
const STATUS_PROYEK_URUTAN = ['Proposed', 'Active', 'Under Review', 'Completed'];

/** Status tugas deliverable. */
const STATUS_TUGAS_URUTAN = ['To Do', 'In Progress', 'Completed'];

/** Jenis organisasi klien (CHECK di DB). */
const JENIS_ORGANISASI_URUTAN = ['NPO', 'Social Enterprise', 'UMKM'];

/** Peran penugasan (CHECK di DB). */
const PERAN_URUTAN = ['Project Leader', 'Consultant'];

/** Status lulus probies. */
const STATUS_LULUS_URUTAN = ['Y', 'N'];

/** Batas maksimal proyek "Active" yang boleh diikuti satu konsultan sekaligus. */
const BATA_PROYEK_AKTIF = 2;

/**
 * Generate ID unik berikutnya: prefix + nomor urut (dipad nol).
 * Contoh: nextId('KLN', 'klien', 'id_klien', $conn, 2) => 'KLN06'
 */
function nextId(string $prefix, string $tabel, string $kolom, $conn, int $pad = 3): string
{
    $offset = strlen($prefix) + 1;
    $q = "select coalesce(max(substr($kolom, $offset)::int), 0) + 1 as next from $tabel";
    $r = pg_query($conn, $q);
    $row = pg_fetch_assoc($r);
    pg_free_result($r);
    $nomor = (int)($row['next'] ?? 1);
    return $prefix . str_pad((string)$nomor, $pad, '0', STR_PAD_LEFT);
}

/**
 * Apakah status proyek ini adalah "Active" (bisa buat deliverable / ditugaskan).
 */
function proyekActive(string $status): bool
{
    return trim($status) === 'Active';
}

/**
 * Apakah anggota boleh ditugaskan ke proyek tertentu.
 * @return string|null  null = boleh; string = alasan tolak.
 */
function validasiPenugasan($conn, string $id_anggota, string $id_proyek, string $peran = ''): ?string
{
    // 1) proyek harus Active
    $r = pg_query_params($conn, 'select status_proyek from proyek where id_proyek = $1', [$id_proyek]);
    $row = pg_fetch_assoc($r);
    pg_free_result($r);
    if (!$row) return 'Proyek tidak ditemukan.';
    if (trim($row['status_proyek']) !== 'Active') {
        return 'Penugasan hanya dapat dilakukan pada proyek berstatus Active.';
    }

    // 2) sudah ditugaskan
    $r = pg_query_params($conn, 'select 1 from penugasan_anggota where id_anggota = $1 and id_proyek = $2', [$id_anggota, $id_proyek]);
    $dup = pg_num_rows($r) > 0;
    pg_free_result($r);
    if ($dup) return 'Anggota ini sudah ditugaskan pada proyek tersebut.';

    // 3) batasan 2 proyek aktif
    $r = pg_query_params($conn, "select count(*) as n from penugasan_anggota p join proyek pr on p.id_proyek=pr.id_proyek where p.id_anggota=$1 and pr.status_proyek='Active'");
    $row = pg_fetch_assoc($r);
    pg_free_result($r);
    $n = (int)$row['n'];
    if ($n >= BATA_PROYEK_AKTIF) {
        return 'Anggota ini sudah mengikuti ' . $n . ' proyek Active (maksimal ' . BATA_PROYEK_AKTIF . ').';
    }

    // 4) peran valid
    if ($peran !== '') {
        if (!in_array($peran, PERAN_URUTAN, true)) return 'Peran harus Project Leader atau Consultant.';
    }

    return null;
}

/**
 * Apakah anggota bisa naik status: hanya ke status berikutnya dalam urutan.
 * @return string|null
 */
function validasiPerubahanStatusProyek(string $statusLama, string $statusBaru): ?string
{
    $idxLama = array_search($statusLama, STATUS_PROYEK_URUTAN, true);
    $idxBaru = array_search($statusBaru, STATUS_PROYEK_URUTAN, true);
    if ($idxLama === false) return 'Status lama tidak dikenal.';
    if ($idxBaru === false) return 'Status baru tidak dikenal.';
    if ($idxBaru <= $idxLama) {
        return 'Perubahan status hanya boleh maju: ' . implode(' > ', STATUS_PROYEK_URUTAN);
    }
    return null;
}

/**
 * Validasi evaluasi: hanya untuk anggota yang tercatat di penugasan proyek.
 * Skor 0-100.
 * @return string|null
 */
function validasiEvaluasi($conn, string $id_anggota, string $id_proyek, int $skor): ?string
{
    if ($skor < 0 || $skor > 100) return 'Skor kinerja harus 0-100.';
    $r = pg_query_params($conn, 'select 1 from penugasan_anggota where id_anggota=$1 and id_proyek=$2', [$id_anggota, $id_proyek]);
    if (pg_num_rows($r) === 0) {
        pg_free_result($r);
        return 'Evaluasi hanya dapat diberikan kepada anggota yang tercantum dalam penugasan proyek tersebut.';
    }
    pg_free_result($r);
    return null;
}

/**
 * Apakah deliverable boleh dibuat untuk proyek ini.
 * @return string|null
 */
function validasiDeliverableProyek(string $statusProyek): ?string
{
    if (trim($statusProyek) !== 'Active') {
        return 'Deliverable hanya dapat dibuat untuk proyek berstatus Active.';
    }
    return null;
}

/**
 * Cek duplikasi email anggota.
 * @return string|null
 */
function validasiAnggota($conn, string $email, ?string $id_abaikan = null): ?string
{
    $q = $id_abaikan
        ? 'select 1 from anggota where lower(email)=lower($1) and id_anggota<>$2 limit 1'
        : 'select 1 from anggota where lower(email)=lower($1) limit 1';
    $params = $id_abaikan ? [$email, $id_abaikan] : [$email];
    $r = pg_query_params($conn, $q, $params);
    $dup = pg_num_rows($r) > 0;
    pg_free_result($r);
    return $dup ? 'Email sudah terdaftar pada anggota lain.' : null;
}

/**
 * Ambil data subclass (tetap / probie) dari id_anggota.
 * @return array{tetap: array|null, probie: array|null}
 */
function ambilSubkelas($conn, string $id_anggota): array
{
    $r = pg_query_params($conn, 'select * from anggota_tetap where id_anggota=$1', [$id_anggota]);
    $tetap = pg_fetch_assoc($r);
    pg_free_result($r);
    $r2 = pg_query_params($conn, 'select * from probies where id_anggota=$1', [$id_anggota]);
    $probie = pg_fetch_assoc($r2);
    pg_free_result($r2);
    return ['tetap' => $tetap ? $tetap : null, 'probie' => $probie ? $probie : null];
}

/** Escape HTML untuk menampilkan data dari DB secara aman. */
function h(?string $s): string
{
    return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
}

/** Jumlah proyek berstatus Active yang sedang diikuti seorang anggota. */
function hitungProyekAktif($conn, string $id_anggota): int
{
    $r = pg_query_params($conn,
        "select count(*) as n from penugasan_anggota p
         join proyek pr on pr.id_proyek = p.id_proyek
         where p.id_anggota = $1 and pr.status_proyek = 'Active'", [$id_anggota]);
    $row = pg_fetch_assoc($r);
    pg_free_result($r);
    return (int)($row['n'] ?? 0);
}

/** Alias kompatibilitas: alasan penolakan penugasan (null = boleh). */
function alasanTidakBolehDitugaskan($conn, string $id_anggota, string $id_proyek): ?string
{
    return validasiPenugasan($conn, $id_anggota, $id_proyek);
}

/** Validasi nilai peran penugasan. */
function validasiPeran(string $peran): bool
{
    return in_array($peran, PERAN_URUTAN, true);
}
