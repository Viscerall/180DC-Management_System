<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/ui.php';
$anggotaList = semua('select id_anggota,nama from anggota order by id_anggota');
$proyekList = semua("select id_proyek,nama_proyek,status_proyek from proyek order by id_proyek");
$nilai=['id_anggota'=>trim($_GET['anggota']??''),'id_proyek'=>trim($_GET['proyek']??''),'peran'=>'Consultant']; $error=[];
if($_SERVER['REQUEST_METHOD']==='POST'){
 foreach($nilai as $k=>$_) $nilai[$k]=trim($_POST[$k]??'');
 if(!$nilai['id_anggota']||!$nilai['id_proyek']) $error[]='Anggota dan proyek wajib dipilih.';
 if(!validasiPeran($nilai['peran'])) $error[]='Peran harus Project Leader atau Consultant.';
 if(!$error){$why=alasanTidakBolehDitugaskan($conn,$nilai['id_anggota'],$nilai['id_proyek']); if($why)$error[]=$why;}
 if(!$error){$r=@pg_query_params($conn,'insert into penugasan_anggota(id_anggota,id_proyek,peran) values($1,$2,$3)',[$nilai['id_anggota'],$nilai['id_proyek'],$nilai['peran']]); if($r){flash_set('sukses','Penugasan berhasil dibuat.');redirect('index.php');} $error[]='Gagal: '.pg_last_error($conn);}
}
$judul='Tugaskan Anggota';$halamanAktif='penugasan';$aksi='<a class="btn btn-secondary" href="index.php">Kembali</a>';require __DIR__.'/../layout/header.php';
?>
<?php if($error): ?><div class="alert alert-danger"><?=h(implode(' ',$error))?></div><?php endif; ?>
<div class="card" style="max-width:680px"><div class="card-body"><div class="alert alert-info">Penugasan hanya untuk proyek Active. Maksimal <?=BATA_PROYEK_AKTIF?> proyek Active per anggota.</div><form method="post">
<div class="form-group"><label class="form-label">Proyek *</label><select name="id_proyek" required><option value="">-- Pilih --</option><?php foreach($proyekList as $p): ?><option value="<?=h(trim($p['id_proyek']))?>" <?=$nilai['id_proyek']===trim($p['id_proyek'])?'selected':''?>><?=h(trim($p['id_proyek']).' · '.$p['nama_proyek'].' ('.trim($p['status_proyek']).')')?></option><?php endforeach; ?></select></div>
<div class="form-group"><label class="form-label">Anggota *</label><select name="id_anggota" required><option value="">-- Pilih --</option><?php foreach($anggotaList as $a): ?><option value="<?=h(trim($a['id_anggota']))?>" <?=$nilai['id_anggota']===trim($a['id_anggota'])?'selected':''?>><?=h(trim($a['id_anggota']).' · '.$a['nama'].' — '.hitungProyekAktif($conn,trim($a['id_anggota'])).'/'.BATA_PROYEK_AKTIF.' active')?></option><?php endforeach; ?></select></div>
<div class="form-group"><label class="form-label">Peran *</label><select name="peran"><?php foreach(PERAN_URUTAN as $p): ?><option value="<?=h($p)?>" <?=$nilai['peran']===$p?'selected':''?>><?=h($p)?></option><?php endforeach; ?></select></div>
<div style="display:flex;gap:10px;margin-top:20px"><button class="btn btn-primary">Simpan</button><a class="btn btn-secondary" href="index.php">Batal</a></div></form></div></div>
<?php require __DIR__.'/../layout/footer.php'; ?>
