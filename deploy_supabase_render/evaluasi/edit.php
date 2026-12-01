<?php
require_once __DIR__.'/../config/db.php';require_once __DIR__.'/../config/ui.php';
$id=(int)($_GET['id']??($_POST['id']??0));
$row=satu('select e.*,a.nama,p.nama_proyek from evaluasi_kinerja e join anggota a on a.id_anggota=e.id_anggota join proyek p on p.id_proyek=e.id_proyek where e.id_evaluasi=$1',[$id]);
if(!$row){flash_set('error','Evaluasi tidak ditemukan.');redirect('index.php');}
$error=[];if($_SERVER['REQUEST_METHOD']==='POST'){
 $skor=(int)($_POST['skor_kinerja']??0);$tgl=trim($_POST['tanggal_evaluasi']??'');$cat=trim($_POST['catatan_review']??'');
 if($skor<0||$skor>100)$error[]='Skor harus 0-100.';if($tgl==='')$error[]='Tanggal wajib diisi.';
 if(!$error){$r=@pg_query_params($conn,'update evaluasi_kinerja set skor_kinerja=$2,catatan_review=$3,tanggal_evaluasi=$4 where id_evaluasi=$1',[$id,$skor,$cat?:null,$tgl]);
  if($r){flash_set('sukses','Evaluasi diperbarui.');redirect('index.php');}$error[]='Gagal: '.pg_last_error($conn);}
}
$judul='Edit Evaluasi';$subjudul=h($row['nama']).' · '.h($row['nama_proyek']);$halamanAktif='evaluasi';$aksi='<a class="btn btn-secondary" href="index.php">Kembali</a>';require __DIR__.'/../layout/header.php';
?>
<?php if($error): ?><div class="alert alert-danger"><?=h(implode(' ',$error))?></div><?php endif; ?>
<div class="card" style="max-width:640px"><div class="card-body"><form method="post"><input type="hidden" name="id" value="<?=$id?>">
<div class="form-row"><div class="form-group"><label class="form-label">Skor (0-100)</label><input type="number" min="0" max="100" name="skor_kinerja" value="<?=(int)$row['skor_kinerja']?>" required></div>
<div class="form-group"><label class="form-label">Tanggal</label><input type="date" name="tanggal_evaluasi" value="<?=h($row['tanggal_evaluasi'])?>" required></div></div>
<div class="form-group"><label class="form-label">Catatan Review</label><textarea name="catatan_review" rows="4"><?=h($row['catatan_review'])?></textarea></div>
<div style="display:flex;gap:10px;margin-top:18px"><button class="btn btn-primary">Simpan</button><a class="btn btn-secondary" href="index.php">Batal</a></div></form></div></div>
<?php require __DIR__.'/../layout/footer.php'; ?>
