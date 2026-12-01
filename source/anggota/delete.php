<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/ui.php';

$id = trim($_GET['id'] ?? '');
$anggota = satu('select * from anggota where id_anggota = $1', [$id]);
if (!$anggota) { flash_set('error', 'Anggota tidak ditemukan.'); redirect('index.php'); }

$cek = skalar('select count(*) from (
      select 1 from penugasan_anggota where id_anggota=$1
      union all select 1 from evaluasi_kinerja where id_anggota=$1
      union all select 1 from anggota_tetap where id_anggota=$1
      union all select 1 from probies where id_anggota=$1
      union all select 1 from probies where id_mentor=$1
    ) u', [$id]);
if ((int)$cek > 0) {
    flash_set('error', 'Anggota tidak bisa dihapus: masih terkait penugasan, evaluasi, atau subclass.');
    redirect('index.php');
}

$r = @pg_query_params($conn, 'delete from anggota where id_anggota = $1', [$id]);
flash_set($r ? 'sukses' : 'error', $r ? 'Anggota ' . $anggota['nama'] . ' dihapus.' : 'Gagal: ' . pg_last_error($conn));
redirect('index.php');
