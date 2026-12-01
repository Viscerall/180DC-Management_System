<?php
require_once __DIR__.'/../config/db.php';require_once __DIR__.'/../config/ui.php';
$aktif=semua("select id_proyek,nama_proyek from proyek where status_proyek='Active' order by id_proyek");
$nilai=['id_proyek'=>trim($_GET['proyek']??''),'nama_tugas'=>'','tenggat_waktu'=>'','status_tugas'=>'To Do'];$error=[];
if($_SERVER['REQUEST_METHOD']==='POST'){
 foreach($nilai as $k=>$_)$nilai[$k]=trim($_POST[$k]??'');
 if(!$nilai['id_proyek'])$error[]='Proyek wajib dipilih.';
 if($nilai['nama_tugas']==='')$error[]='Nama tugas wajib diisi.';
 if(!in_array($nilai['status_tugas'],STATUS_TUGAS_URUTAN,true))$error[]='Status tugas tidak valid.';
 if(!$error){$st=skalar('select status_proyek from proyek where id_proyek=$1',[$nilai['id_proyek']]);$why=$st?validasiDeliverableProyek($st):'Proyek tidak ditemukan.';if($why)$error[]=$why;}
 if(!$error){$next=(int)skalar('select coalesce(max(id_deliverable),0)+1 from deliverable where id_proyek=$1',[$nilai['id_proyek']]);
  $r=@pg_query_params($conn,'insert into deliverable(id_proyek,id_deliverable,nama_tugas,tenggat_waktu,status_tugas) values($1,$2,$3,$4,$5)',[$nilai['id_proyek'],$next,$nilai['nama_tugas'],$nilai['tenggat_waktu']?:null,$nilai['status_tugas']]);
  if($r){flash_set('sukses','Deliverable ditambahkan.');redirect('index.php');}$error[]='Gagal: '.pg_last_error($conn);}
}
$judul='Tambah Deliverable';$halamanAktif='deliverable';$aksi='<a class="btn btn-secondary" href="index.php">Kembali</a>';require __DIR__.'/../layout/header.php';
?>
<?php if($error): ?><div class="alert alert-danger"><?=h(implode(' ',$error))?></div><?php endif; ?>
<?php if(!$aktif): ?><div class="alert alert-warn">Belum ada proyek berstatus <strong>Active</strong>. Ubah status proyek terlebih dahulu.</div><?php endif; ?>
<div class="card" style="max-width:680px"><div class="card-body"><form method="post">
<div class="form-group"><label class="form-label">Proyek (hanya Active) *</label><select name="id_proyek" required><option value="">-- Pilih --</option><?php foreach($aktif as $p): ?><option value="<?=h(trim($p['id_proyek']))?>" <?=$nilai['id_proyek']===trim($p['id_proyek'])?'selected':''?>><?=h(trim($p['id_proyek']).' · '.$p['nama_proyek'])?></option><?php endforeach; ?></select></div>
<div class="form-group"><label class="form-label">Nama Tugas *</label><input type="text" name="nama_tugas" value="<?=h($nilai['nama_tugas'])?>" required></div>
<div class="form-row">
<div class="form-group"><label class="form-label">Tenggat</label><input type="date" name="tenggat_waktu" value="<?=h($nilai['tenggat_waktu'])?>"></div>
<div class="form-group"><label class="form-label">Status</label><select name="status_tugas"><?php foreach(STATUS_TUGAS_URUTAN as $s): ?><option value="<?=h($s)?>" <?=$nilai['status_tugas']===$s?'selected':''?>><?=h($s)?></option><?php endforeach; ?></select></div></div>
<div style="display:flex;gap:10px;margin-top:18px"><button class="btn btn-primary">Simpan</button><a class="btn btn-secondary" href="index.php">Batal</a></div></form></div></div>
<?php require __DIR__.'/../layout/footer.php'; ?>
