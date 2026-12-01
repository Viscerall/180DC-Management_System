<?php
require_once __DIR__.'/../config/db.php';require_once __DIR__.'/../config/ui.php';
$idP=trim($_GET['id']??'');$dlv=(int)($_GET['dlv']??0);
$r=@pg_query_params($conn,'delete from deliverable where id_proyek=$1 and id_deliverable=$2',[$idP,$dlv]);flash_set($r?'sukses':'error',$r?'Deliverable dihapus.':'Gagal: '.pg_last_error($conn));redirect('index.php');
