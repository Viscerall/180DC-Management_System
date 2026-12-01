<?php
require_once __DIR__.'/../config/db.php';require_once __DIR__.'/../config/ui.php';
$fProyek=trim($_GET['proyek']??'');
$sql="select e.*,a.nama,p.nama_proyek from evaluasi_kinerja e join anggota a on a.id_anggota=e.id_anggota join proyek p on p.id_proyek=e.id_proyek where 1=1";$params=[];
if($fProyek!==''){$params[]=$fProyek;$sql.=" and e.id_proyek=$1";}
$sql.=" order by e.tanggal_evaluasi desc, e.id_evaluasi desc";$data=semua($sql,$params);
$proyekList=semua('select id_proyek,nama_proyek from proyek order by id_proyek');
$rata=skalar('select round(avg(skor_kinerja)) from evaluasi_kinerja');
$judul='Evaluasi Kinerja';$subjudul=count($data).' evaluasi · rata-rata skor '.($rata??'–');$halamanAktif='evaluasi';
$aksi='<a class="btn btn-primary" href="create.php"><span class="icon icon-add"></span> Tambah Evaluasi</a>';
require __DIR__.'/../layout/header.php';
?>
<form class="toolbar" method="get"><select name="proyek" onchange="this.form.submit()"><option value="">Semua proyek</option><?php foreach($proyekList as $p): ?><option value="<?=h(trim($p['id_proyek']))?>" <?=$fProyek===trim($p['id_proyek'])?'selected':''?>><?=h(trim($p['id_proyek']).' · '.$p['nama_proyek'])?></option><?php endforeach; ?></select><?php if($fProyek!==''): ?><a class="btn btn-ghost" href="index.php">Reset</a><?php endif; ?></form>
<div class="card"><div class="table-wrap"><table><thead><tr><th>Anggota</th><th>Proyek</th><th>Skor</th><th>Tanggal</th><th>Catatan</th><th></th></tr></thead><tbody>
<?php if(!$data): ?><tr><td colspan="6"><div class="empty"><div class="empty-title">Belum ada evaluasi</div>Evaluasi hanya untuk anggota yang tercatat di penugasan proyek.</div></td></tr><?php endif; ?>
<?php foreach($data as $e): ?><tr>
<td><strong><?=h($e['nama'])?></strong><div class="form-hint"><?=h(trim($e['id_anggota']))?></div></td>
<td><?=h($e['nama_proyek'])?></td>
<td><span class="badge badge-<?=$e['skor_kinerja']>=85?'success':($e['skor_kinerja']>=70?'primary':'warn')?>"><?=(int)$e['skor_kinerja']?></span></td>
<td class="nowrap"><?=tgl($e['tanggal_evaluasi'])?></td>
<td style="max-width:260px"><?=h($e['catatan_review']?:'–')?></td>
<td class="nowrap"><a class="action-btn edit" href="edit.php?id=<?=(int)$e['id_evaluasi']?>">Edit</a> <a class="action-btn delete" href="delete.php?id=<?=(int)$e['id_evaluasi']?>" data-confirm="Hapus evaluasi ini?">Hapus</a></td>
</tr><?php endforeach; ?></tbody></table></div></div>
<?php require __DIR__.'/../layout/footer.php'; ?>
