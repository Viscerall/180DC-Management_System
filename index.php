<?php
require_once __DIR__.'/config/db.php';require_once __DIR__.'/config/ui.php';
$map=['Klien'=>'klien','Proyek'=>'proyek','Anggota'=>'anggota','Penugasan'=>'penugasan_anggota','Deliverable'=>'deliverable','Evaluasi'=>'evaluasi_kinerja'];
$counts=[];foreach($map as $label=>$t)$counts[$label]=(int)skalar("select count(*) from $t");
$proyek=semua("select p.id_proyek,p.nama_proyek,p.status_proyek,k.nama_organisasi,
 (select count(*) from deliverable d where d.id_proyek=p.id_proyek) as tugas,
 (select count(*) from deliverable d where d.id_proyek=p.id_proyek and d.status_tugas='Completed') as selesai,
 (select count(*) from penugasan_anggota pa where pa.id_proyek=p.id_proyek) as tim
 from proyek p join klien k on k.id_klien=p.id_klien
 order by case p.status_proyek when 'Active' then 1 when 'Under Review' then 2 when 'Proposed' then 3 else 4 end,p.id_proyek limit 8");
$soon=semua("select d.id_deliverable,d.nama_tugas,d.tenggat_waktu,d.status_tugas,p.nama_proyek from deliverable d join proyek p on p.id_proyek=d.id_proyek where d.status_tugas <> 'Completed' order by d.tenggat_waktu nulls last limit 6");
$judul='Dashboard';$subjudul='Ringkasan operasional 180 Degrees Consulting IPB';$halamanAktif='dashboard';
require __DIR__.'/layout/header.php';
?>
<div class="stats-grid">
<?php foreach($counts as $label=>$n): $slug=['Klien'=>'klien','Proyek'=>'proyek','Anggota'=>'anggota','Penugasan'=>'penugasan','Deliverable'=>'deliverable','Evaluasi'=>'evaluasi'][$label]; ?>
<a class="stat-card" href="<?=BASE_URL?>/<?=$slug?>/index.php" style="text-decoration:none"><div class="stat-label"><?=h($label)?></div><div class="stat-value"><?=$n?></div></a>
<?php endforeach; ?>
</div>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:22px">
<div class="card"><div class="card-header"><h3 class="card-title">Proyek terbaru</h3><a class="btn btn-ghost btn-sm" href="<?=BASE_URL?>/proyek/index.php">Lihat semua</a></div><div class="table-wrap"><table><thead><tr><th>Proyek</th><th>Status</th><th>Tim</th><th>Progress</th></tr></thead><tbody>
<?php foreach($proyek as $p): $total=(int)$p['tugas'];$done=(int)$p['selesai'];$pct=pct($done,$total); ?>
<tr><td><a href="<?=BASE_URL?>/proyek/detail.php?id=<?=urlencode(trim($p['id_proyek']))?>"><?=h($p['nama_proyek'])?></a><div class="form-hint"><?=h($p['nama_organisasi'])?></div></td><td><?=badge_proyek($p['status_proyek'])?></td><td><?=(int)$p['tim']?></td><td><?=$done?>/<?=$total?> · <?=$pct?>%</td></tr>
<?php endforeach; ?>
<?php if(!$proyek): ?><tr><td colspan="4"><div class="empty">Belum ada proyek.</div></td></tr><?php endif; ?></tbody></table></div></div>
<div class="card"><div class="card-header"><h3 class="card-title">Tenggat mendatang</h3><a class="btn btn-ghost btn-sm" href="<?=BASE_URL?>/deliverable/index.php">Semua tugas</a></div><div class="table-wrap"><table><thead><tr><th>Tugas</th><th>Proyek</th><th>Tenggat</th><th>Status</th></tr></thead><tbody>
<?php foreach($soon as $d): ?><tr><td><?=h($d['nama_tugas'])?></td><td><?=h($d['nama_proyek'])?></td><td class="nowrap"><?=tgl($d['tenggat_waktu'])?></td><td><?=badge_tugas($d['status_tugas'])?></td></tr><?php endforeach; ?>
<?php if(!$soon): ?><tr><td colspan="4"><div class="empty">Tidak ada tenggat terbuka.</div></td></tr><?php endif; ?></tbody></table></div></div>
</div>
<div class="card"><div class="card-header"><h3 class="card-title">Akses cepat</h3></div><div class="card-body" style="display:flex;gap:10px;flex-wrap:wrap">
<a class="btn btn-primary" href="<?=BASE_URL?>/proyek/create.php">+ Proyek</a>
<a class="btn btn-secondary" href="<?=BASE_URL?>/anggota/create.php">+ Anggota</a>
<a class="btn btn-secondary" href="<?=BASE_URL?>/klien/create.php">+ Klien</a>
<a class="btn btn-secondary" href="<?=BASE_URL?>/penugasan/create.php">+ Penugasan</a>
<a class="btn btn-secondary" href="<?=BASE_URL?>/deliverable/create.php">+ Deliverable</a>
<a class="btn btn-secondary" href="<?=BASE_URL?>/evaluasi/create.php">+ Evaluasi</a>
<a class="btn btn-ghost" href="<?=BASE_URL?>/laporan/index.php">Laporan →</a></div></div>
<?php require __DIR__.'/layout/footer.php'; ?>
