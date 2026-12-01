<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/ui.php';

$id = trim($_GET['id'] ?? '');
$proyek = satu('select * from proyek where id_proyek = $1', [$id]);
if (!$proyek) { flash_set('error', 'Proyek tidak ditemukan.'); redirect('index.php'); }

$cek = skalar('select count(*) from (select 1 from penugasan_anggota where id_proyek=$1 union all select 1 from deliverable where id_proyek=$1 union all select 1 from evaluasi_kinerja where id_proyek=$1) u', [$id]);
if ((int)$cek > 0) {
    flash_set('error', 'Proyek tidak bisa dihapus: masih memiliki penugasan, deliverable, atau evaluasi.');
    redirect('index.php');
}

$r = @pg_query_params($conn, 'delete from proyek where id_proyek = $1', [$id]);
flash_set($r ? 'sukses' : 'error', $r ? 'Proyek ' . $proyek['nama_proyek'] . ' dihapus.' : 'Gagal: ' . pg_last_error($conn));
redirect('index.php');
