<?php
/**
 * Aturan bisnis penugasan anggota ke proyek (berdasarkan Fase 1 & Fase 3).
 * Diterapkan di lapisan aplikasi (Fase 4).
 *
 * Fungsi di sini murni logika + query, sehingga mudah diuji (lihat tests/test_rules.php).
 */

/** Batas maksimal proyek "Active" yang boleh diikuti satu konsultan sekaligus. */
const BATA_PROYEK_AKTIF = 2;

/** Peran yang valid pada relasi penugasan (sesuai CHECK di tabel penugasan_anggota). */
function validasiPeran($peran)
{
    $peran = is_string($peran) ? trim($peran) : '';
    return in_array($peran, ['Project Leader', 'Consultant'], true);
}

/** Jumlah proyek berstatus Active yang sedang diikuti anggota tertentu. */
function hitungProyekAktif($conn, $id_anggota)
{
    $q = "SELECT COUNT(*) AS n
          FROM penugasan_anggota p
          JOIN proyek pr ON p.id_proyek = pr.id_proyek
          WHERE p.id_anggota = $1 AND pr.status_proyek = 'Active'";
    $r = pg_query_params($conn, $q, array($id_anggota));
    $row = pg_fetch_assoc($r);
    pg_free_result($r);
    return (int)$row['n'];
}

/**
 * Mengecek apakah anggota boleh ditugaskan ke proyek tertentu.
 * @return string|null  null = boleh; string = alasan penolakan.
 *
 * Aturan yang dicek:
 *  1) Anggota sudah ditugaskan di proyek ini (duplikat PK)          -> tolak.
 *  2) Proyek bukan "Active"                                          -> tolak (proyek belum berjalan).
 *  3) Jumlah proyek Active anggota sudah >= BATA_PROYEK_AKTIF      -> tolak.
 */
function alasanTidakBolehDitugaskan($conn, $id_anggota, $id_proyek)
{
    // 1) sudah ditugaskan di proyek yang sama
    $q1 = "SELECT 1 FROM penugasan_anggota WHERE id_anggota = $1 AND id_proyek = $2";
    $r1 = pg_query_params($conn, $q1, array($id_anggota, $id_proyek));
    $duplikat = pg_num_rows($r1) > 0;
    pg_free_result($r1);
    if ($duplikat) {
        return 'Anggota ini sudah ditugaskan pada proyek tersebut.';
    }

    // 2) status proyek
    $q2 = "SELECT status_proyek FROM proyek WHERE id_proyek = $1";
    $r2 = pg_query_params($conn, $q2, array($id_proyek));
    $status = pg_num_rows($r2) ? trim(pg_fetch_assoc($r2)['status_proyek']) : null;
    pg_free_result($r2);
    if ($status === null) {
        return 'Proyek tidak ditemukan.';
    }
    if ($status !== 'Active') {
        return 'Penugasan hanya dapat dilakukan pada proyek berstatus Active.';
    }

    // 3) batasan jumlah proyek aktif
    $jumlahAktif = hitungProyekAktif($conn, $id_anggota);
    if ($jumlahAktif >= BATA_PROYEK_AKTIF) {
        return 'Anggota ini sudah mengikuti ' . $jumlahAktif .
               ' proyek Active (maksimal ' . BATA_PROYEK_AKTIF . ').';
    }

    return null;
}
