<?php

const STATUS_PROYEK_URUTAN = ['Proposed', 'Active', 'Under Review', 'Completed'];

const STATUS_TUGAS_URUTAN = ['To Do', 'In Progress', 'Completed'];

const JENIS_ORGANISASI_URUTAN = ['NPO', 'Social Enterprise', 'UMKM'];

const PERAN_URUTAN = ['Project Leader', 'Consultant'];

const STATUS_LULUS_URUTAN = ['Y', 'N'];

const BATA_PROYEK_AKTIF = 2;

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

function proyekActive(string $status): bool
{
    return trim($status) === 'Active';
}

function validasiPenugasan($conn, string $id_anggota, string $id_proyek, string $peran = ''): ?string
{

    $r = pg_query_params($conn, 'select status_proyek from proyek where id_proyek = $1', [$id_proyek]);
    $row = pg_fetch_assoc($r);
    pg_free_result($r);
    if (!$row) return 'Proyek tidak ditemukan.';
    if (trim($row['status_proyek']) !== 'Active') {
        return 'Penugasan hanya dapat dilakukan pada proyek berstatus Active.';
    }

    $r = pg_query_params($conn, 'select 1 from penugasan_anggota where id_anggota = $1 and id_proyek = $2', [$id_anggota, $id_proyek]);
    $dup = pg_num_rows($r) > 0;
    pg_free_result($r);
    if ($dup) return 'Anggota ini sudah ditugaskan pada proyek tersebut.';

    $r = pg_query_params($conn, "select count(*) as n from penugasan_anggota p join proyek pr on p.id_proyek=pr.id_proyek where p.id_anggota=$1 and pr.status_proyek='Active'");
    $row = pg_fetch_assoc($r);
    pg_free_result($r);
    $n = (int)$row['n'];
    if ($n >= BATA_PROYEK_AKTIF) {
        return 'Anggota ini sudah mengikuti ' . $n . ' proyek Active (maksimal ' . BATA_PROYEK_AKTIF . ').';
    }

    if ($peran !== '') {
        if (!in_array($peran, PERAN_URUTAN, true)) return 'Peran harus Project Leader atau Consultant.';
    }

    return null;
}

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

function validasiDeliverableProyek(string $statusProyek): ?string
{
    if (trim($statusProyek) !== 'Active') {
        return 'Deliverable hanya dapat dibuat untuk proyek berstatus Active.';
    }
    return null;
}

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

function h(?string $s): string
{
    return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
}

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

function alasanTidakBolehDitugaskan($conn, string $id_anggota, string $id_proyek): ?string
{
    return validasiPenugasan($conn, $id_anggota, $id_proyek);
}

function validasiPeran(string $peran): bool
{
    return in_array($peran, PERAN_URUTAN, true);
}
