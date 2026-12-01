<?php
require_once __DIR__.'/../config/db.php';require_once __DIR__.'/../config/ui.php';
$fProyek=trim($_GET['proyek']??'');$fStatus=trim($_GET['status']??'');
$sql="select d.*, p.nama_proyek, p.status_proyek from deliverable d join proyek p on p.id_proyek=d.id_proyek where 1=1";$params=[];
if($fProyek!==''){$params[]=$fProyek;$sql.=" and d.id_proyek=$".count($params);}
if($fStatus!==''){$params[]=$fStatus;$sql.=" and d.status_tugas=$".count($params);}
$sql.=" order by p.id_proyek, d.id_deliverable";$data=semua($sql,$params);
$proyekList=semua('select id_proyek,nama_proyek from proyek order by id_proyek');
$judul='Deliverable';$subjudul=count($data).' tugas';$halamanAktif='deliverable';
$aksi='<a class="btn btn-primary" href="create.php"><span class="icon icon-add"></span> Tambah Deliverable</a>';
require __DIR__.'/../layout/header.php';
?>
<form class="toolbar" method="get">
<select name="proyek" onchange="this.form.submit()"><option value="">Semua proyek</option><?php foreach($proyekList as $p): ?><option value="<?=h(trim($p['id_proyek']))?>" <?=$fProyek===trim($p['id_proyek'])?'selected':''?>><?=h(trim($p['id_proyek']).' · '.$p['nama_proyek'])?></option><?php endforeach; ?></select>
<select name="status" onchange="this.form.submit()"><option value="">Semua status</option><?php foreach(STATUS_TUGAS_URUTAN as $s): ?><option value="<?=h($s)?>" <?=$fStatus===$s?'selected':''?>><?=h($s)?></option><?php endforeach; ?></select>
<?php if($fProyek!==''||$fStatus!==''): ?><a class="btn btn-ghost" href="index.php">Reset</a><?php endif; ?>
</form>
<div class="card"><div class="table-wrap"><table><thead><tr><th>Proyek</th><th>#</th><th>Tugas</th><th>Tenggat</th><th>Status</th><th></th></tr></thead><tbody>
<?php if(!$data): ?><tr><td colspan="6"><div class="empty"><div class="empty-title">Belum ada deliverable</div>Deliverable hanya bisa dibuat untuk proyek Active.</div></td></tr><?php endif; ?>
<?php foreach($data as $d): ?><tr>
<td><strong><?=h($d['nama_proyek'])?></strong><div class="form-hint"><?=h(trim($d['id_proyek']))?></div></td>
<td style="font-family:monospace;color:var(--muted)"><?=(int)$d['id_deliverable']?></td>
<td><?=h($d['nama_tugas'])?></td>
<td class="nowrap"><?=tgl($d['tenggat_waktu'])?></td>
<td><?=badge_tugas($d['status_tugas'])?></td>
<td class="nowrap"><a class="action-btn edit" href="edit.php?id=<?=urlencode(trim($d['id_proyek']))?>&dlv=<?=(int)$d['id_deliverable']?>">Edit</a> <a class="action-btn delete" href="delete.php?id=<?=urlencode(trim($d['id_proyek']))?>&dlv=<?=(int)$d['id_deliverable']?>" data-confirm="Hapus deliverable ini?">Hapus</a></td>
</tr><?php endforeach; ?></tbody></table></div></div>
<?php require __DIR__.'/../layout/footer.php'; ?>
