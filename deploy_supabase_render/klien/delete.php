<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/ui.php';

$id = trim($_GET['id'] ?? '');
$klien = satu('select * from klien where id_klien = $1', [$id]);
if (!$klien) { flash_set('error', 'Klien tidak ditemukan.'); redirect('index.php'); }

$jmlProyek = (int)skalar('select count(*) from proyek where id_klien = $1', [$id]);
if ($jmlProyek > 0) {
    flash_set('error', 'Klien tidak bisa dihapus: masih terkait ' . $jmlProyek . ' proyek. Hapus atau pindahkan proyeknya lebih dulu.');
    redirect('index.php');
}

$r = @pg_query_params($conn, 'delete from klien where id_klien = $1', [$id]);
flash_set($r ? 'sukses' : 'error', $r ? 'Klien ' . $klien['nama_organisasi'] . ' berhasil dihapus.' : 'Gagal menghapus: ' . pg_last_error($conn));
redirect('index.php');
