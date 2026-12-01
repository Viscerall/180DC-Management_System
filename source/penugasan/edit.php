<?php
require_once __DIR__.'/../config/db.php';require_once __DIR__.'/../config/ui.php';
$idA=trim($_GET['anggota']??($_POST['anggota']??''));$idP=trim($_GET['proyek']??($_POST['proyek']??''));
$row=satu('select * from penugasan_anggota where id_anggota=$1 and id_proyek=$2',[$idA,$idP]);if(!$row){flash_set('error','Penugasan tidak ditemukan.');redirect('index.php');}
$error=[];if($_SERVER['REQUEST_METHOD']==='POST'){$peran=trim($_POST['peran']??'');if(!validasiPeran($peran))$error[]='Peran tidak valid.';else{$r=@pg_query_params($conn,'update penugasan_anggota set peran=$3 where id_anggota=$1 and id_proyek=$2',[$idA,$idP,$peran]);if($r){flash_set('sukses','Peran penugasan diperbarui.');redirect('index.php');}$error[]='Gagal: '.pg_last_error($conn);}}
$judul='Ubah Peran';$halamanAktif='penugasan';$aksi='<a class="btn btn-secondary" href="index.php">Kembali</a>';require __DIR__.'/../layout/header.php';
?>
<?php if($error): ?><div class="alert alert-danger"><?=h(implode(' ',$error))?></div><?php endif; ?><div class="card" style="max-width:480px"><div class="card-body"><form method="post"><input type="hidden" name="anggota" value="<?=h($idA)?>"><input type="hidden" name="proyek" value="<?=h($idP)?>"><div class="form-group"><label class="form-label">Peran</label><select name="peran"><?php foreach(PERAN_URUTAN as $p): ?><option value="<?=h($p)?>" <?=$row['peran']===$p?'selected':''?>><?=h($p)?></option><?php endforeach; ?></select></div><button class="btn btn-primary">Simpan</button></form></div></div><?php require __DIR__.'/../layout/footer.php'; ?>
