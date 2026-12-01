<?php
require_once __DIR__.'/../config/db.php';require_once __DIR__.'/../config/ui.php';
$idP=trim($_GET['id']??($_POST['id']??''));$dlv=(int)($_GET['dlv']??($_POST['dlv']??0));
$row=satu('select * from deliverable where id_proyek=$1 and id_deliverable=$2',[$idP,$dlv]);if(!$row){flash_set('error','Deliverable tidak ditemukan.');redirect('index.php');}
$error=[];if($_SERVER['REQUEST_METHOD']==='POST'){
 $nama=trim($_POST['nama_tugas']??'');$tgl=trim($_POST['tenggat_waktu']??'');$st=trim($_POST['status_tugas']??'');
 if($nama==='')$error[]='Nama tugas wajib diisi.';if(!in_array($st,STATUS_TUGAS_URUTAN,true))$error[]='Status tidak valid.';
 if(!$error){$r=@pg_query_params($conn,'update deliverable set nama_tugas=$3,tenggat_waktu=$4,status_tugas=$5 where id_proyek=$1 and id_deliverable=$2',[$idP,$dlv,$nama,$tgl?:null,$st]);
  if($r){flash_set('sukses','Deliverable diperbarui.');redirect('index.php');}$error[]='Gagal: '.pg_last_error($conn);}
}
$judul='Edit Deliverable';$halamanAktif='deliverable';$aksi='<a class="btn btn-secondary" href="index.php">Kembali</a>';require __DIR__.'/../layout/header.php';
?>
<?php if($error): ?><div class="alert alert-danger"><?=h(implode(' ',$error))?></div><?php endif; ?>
<div class="card" style="max-width:640px"><div class="card-body"><form method="post"><input type="hidden" name="id" value="<?=h($idP)?>"><input type="hidden" name="dlv" value="<?=$dlv?>">
<div class="form-group"><label class="form-label">Nama Tugas</label><input type="text" name="nama_tugas" value="<?=h($row['nama_tugas'])?>" required></div>
<div class="form-row"><div class="form-group"><label class="form-label">Tenggat</label><input type="date" name="tenggat_waktu" value="<?=h($row['tenggat_waktu'])?>"></div>
<div class="form-group"><label class="form-label">Status</label><select name="status_tugas"><?php foreach(STATUS_TUGAS_URUTAN as $s): ?><option value="<?=h($s)?>" <?=trim($row['status_tugas'])===$s?'selected':''?>><?=h($s)?></option><?php endforeach; ?></select></div></div>
<div style="display:flex;gap:10px;margin-top:18px"><button class="btn btn-primary">Simpan</button><a class="btn btn-secondary" href="index.php">Batal</a></div></form></div></div>
<?php require __DIR__.'/../layout/footer.php'; ?>
