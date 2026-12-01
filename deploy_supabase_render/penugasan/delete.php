<?php
require_once __DIR__.'/../config/db.php';require_once __DIR__.'/../config/ui.php';
$idA=trim($_GET['anggota']??'');$idP=trim($_GET['proyek']??'');$r=@pg_query_params($conn,'delete from penugasan_anggota where id_anggota=$1 and id_proyek=$2',[$idA,$idP]);flash_set($r?'sukses':'error',$r?'Penugasan dihapus.':'Gagal: '.pg_last_error($conn));redirect('index.php');
