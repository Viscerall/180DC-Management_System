<?php
require_once __DIR__ . '/../config/db.php';

$id_anggota = trim($_GET['id_anggota'] ?? '');
$id_proyek  = trim($_GET['id_proyek'] ?? '');

if ($id_anggota === '' || $id_proyek === '') {
    $_SESSION['flash'] = ['tipe' => 'error', 'teks' => 'Kunci penugasan tidak lengkap, data tidak dihapus.'];
    header('Location: index.php');
    exit;
}

$q = "DELETE FROM penugasan_anggota WHERE id_anggota = $1 AND id_proyek = $2";
$res = pg_query_params($conn, $q, array($id_anggota, $id_proyek));

if ($res && pg_affected_rows($res) > 0) {
    $_SESSION['flash'] = ['tipe' => 'sukses',
        'teks' => "Penugasan anggota \"$id_anggota\" pada proyek \"$id_proyek\" berhasil dihapus."];
} else {
    $_SESSION['flash'] = ['tipe' => 'error',
        'teks' => 'Gagal menghapus penugasan (data mungkin sudah tidak ada).'];
}

header('Location: index.php');
exit;
