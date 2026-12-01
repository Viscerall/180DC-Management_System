<?php
require_once __DIR__.'/../config/db.php';require_once __DIR__.'/../config/ui.php';
$pasangan=semua("select pa.id_anggota,pa.id_proyek,a.nama,p.nama_proyek from penugasan_anggota pa join anggota a on a.id_anggota=pa.id_anggota join proyek p on p.id_proyek=pa.id_proyek order by p.id_proyek,a.id_anggota");
$nilai=['pasangan'=>'','skor_kinerja'=>'','catatan_review'=>'','tanggal_evaluasi'=>date('Y-m-d')];$error=[];
$pre=trim($_GET['proyek']??'');
if($_SERVER['REQUEST_METHOD']==='POST'){
 foreach($nilai as $k=>$_)$nilai[$k]=trim($_POST[$k]??'');
 if($nilai['pasangan']==='')$error[]='Pilih anggota dan proyek.';
 $skor=(int)$nilai['skor_kinerja'];
 if($nilai['skor_kinerja']===''||$skor<0||$skor>100)$error[]='Skor harus 0-100.';
 if($nilai['tanggal_evaluasi']==='')$error[]='Tanggal wajib diisi.';
 if(!$error){[$idA,$idP]=explode('|',$nilai['pasangan']);$why=validasiEvaluasi($conn,$idA,$idP,$skor);if($why)$error[]=$why;}
 if(!$error){[$idA,$idP]=explode('|',$nilai['pasangan']);
  $next=(int)skalar('select coalesce(max(id_evaluasi),0)+1 from evaluasi_kinerja');
  $r=@pg_query_params($conn,'insert into evaluasi_kinerja(id_evaluasi,skor_kinerja,catatan_review,tanggal_evaluasi,id_anggota,id_proyek) values($1,$2,$3,$4,$5,$6)',
   [$next,$skor,$nilai['catatan_review']?:null,$nilai['tanggal_evaluasi'],$idA,$idP]);
  if($r){flash_set('sukses','Evaluasi tersimpan (skor '.$skor.').');redirect('index.php');}$error[]='Gagal: '.pg_last_error($conn);}
}
$judul='Tambah Evaluasi';$halamanAktif='evaluasi';$aksi='<a class="btn btn-secondary" href="index.php">Kembali</a>';require __DIR__.'/../layout/header.php';
?>
<?php if($error): ?><div class="alert alert-danger"><?=h(implode(' ',$error))?></div><?php endif; ?>
<div class="card" style="max-width:680px"><div class="card-body"><div class="alert alert-info">Evaluasi hanya bisa diberikan kepada anggota yang sudah ditugaskan pada proyek tersebut.</div><form method="post">
<div class="form-group"><label class="form-label">Anggota — Proyek *</label><select name="pasangan" required><option value="">-- Pilih --</option><?php foreach($pasangan as $x): $v=trim($x['id_anggota']).'|'.trim($x['id_proyek']); ?><option value="<?=h($v)?>" <?=$nilai['pasangan']===$v?'selected':($pre!==''&&trim($x['id_proyek'])===$pre?'selected':'')?>><?=h(trim($x['id_anggota']).' · '.$x['nama'].' → '.$x['nama_proyek'])?></option><?php endforeach; ?></select></div>
<div class="form-row"><div class="form-group"><label class="form-label">Skor (0-100) *</label><input type="number" min="0" max="100" name="skor_kinerja" value="<?=h($nilai['skor_kinerja'])?>" required></div>
<div class="form-group"><label class="form-label">Tanggal Evaluasi *</label><input type="date" name="tanggal_evaluasi" value="<?=h($nilai['tanggal_evaluasi'])?>" required></div></div>
<div class="form-group"><label class="form-label">Catatan Review</label><textarea name="catatan_review" rows="3"><?=h($nilai['catatan_review'])?></textarea></div>
<div style="display:flex;gap:10px;margin-top:18px"><button class="btn btn-primary">Simpan Evaluasi</button><a class="btn btn-secondary" href="index.php">Batal</a></div></form></div></div>
<?php require __DIR__.'/../layout/footer.php'; ?>
