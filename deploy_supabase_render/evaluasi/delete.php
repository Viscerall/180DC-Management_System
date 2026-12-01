<?php
require_once __DIR__.'/../config/db.php';require_once __DIR__.'/../config/ui.php';
$id=(int)($_GET['id']??0);$r=@pg_query_params($conn,'delete from evaluasi_kinerja where id_evaluasi=$1',[$id]);flash_set($r?'sukses':'error',$r?'Evaluasi dihapus.':'Gagal: '.pg_last_error($conn));redirect('index.php');
