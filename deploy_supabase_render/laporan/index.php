<?php
require_once __DIR__.'/../config/db.php';require_once __DIR__.'/../config/ui.php';
$tab=trim($_GET['tab']??'proyek');
$tabs=['proyek'=>'Rekap Proyek','anggota'=>'Rekap Anggota','deliverable'=>'Rekap Deliverable','evaluasi'=>'Rekap Evaluasi'];
if(!isset($tabs[$tab]))$tab='proyek';
$queries=[
'proyek'=>"select p.id_proyek,p.nama_proyek,p.status_proyek,k.nama_organisasi,p.tanggal_mulai,p.tanggal_selesai,(select count(*) from penugasan_anggota pa where pa.id_proyek=p.id_proyek) as jumlah_tim,(select count(*) from deliverable d where d.id_proyek=p.id_proyek) as total_tugas,(select count(*) from deliverable d where d.id_proyek=p.id_proyek and d.status_tugas='Completed') as tugas_selesai from proyek p join klien k on k.id_klien=p.id_klien order by p.id_proyek",
'anggota'=>"select a.id_anggota,a.nama,a.email,(case when at.id_anggota is not null then 'Tetap' when pr.id_anggota is not null then 'Probies' else 'Belum' end) as tipe,(select count(*) from penugasan_anggota pa where pa.id_anggota=a.id_anggota) as proyek,(select round(avg(e.skor_kinerja)) from evaluasi_kinerja e where e.id_anggota=a.id_anggota) as rata_skor from anggota a left join anggota_tetap at on at.id_anggota=a.id_anggota left join probies pr on pr.id_anggota=a.id_anggota order by a.id_anggota",
'deliverable'=>"select d.id_proyek,p.nama_proyek,d.id_deliverable,d.nama_tugas,d.tenggat_waktu,d.status_tugas from deliverable d join proyek p on p.id_proyek=d.id_proyek order by p.id_proyek,d.id_deliverable",
'evaluasi'=>"select e.id_evaluasi,a.id_anggota,a.nama,p.nama_proyek,e.skor_kinerja,e.tanggal_evaluasi,e.catatan_review from evaluasi_kinerja e join anggota a on a.id_anggota=e.id_anggota join proyek p on p.id_proyek=e.id_proyek order by e.tanggal_evaluasi desc"
];
$rows=semua($queries[$tab]);
if(($_GET['export']??'')==='csv'){
 header('Content-Type: text/csv; charset=utf-8');header('Content-Disposition: attachment; filename="180dc-'.$tab.'-'.date('Ymd').'.csv"');
 $out=fopen('php://output','w');fwrite($out,"\xEF\xBB\xBF");
 if($rows){fputcsv($out,array_keys($rows[0]));foreach($rows as $r)fputcsv($out,array_values($r));}fclose($out);exit;
}
$judul='Laporan & Rekap';$subjudul=count($rows).' baris · ekspor CSV tersedia';$halamanAktif='laporan';$aksi='<a class="btn btn-primary" href="?tab='.urlencode($tab).'&export=csv">Unduh CSV</a>';
require __DIR__.'/../layout/header.php';
?>
<div class="toolbar"><?php foreach($tabs as $key=>$label): ?><a class="btn <?=$tab===$key?'btn-primary':'btn-secondary'?>" href="?tab=<?=$key?>"><?=h($label)?></a><?php endforeach; ?></div>
<div class="card"><div class="table-wrap"><table><thead><tr><?php if($rows): foreach(array_keys($rows[0]) as $col): ?><th><?=h(str_replace('_',' ',$col))?></th><?php endforeach; endif; ?></tr></thead><tbody>
<?php if(!$rows): ?><tr><td><div class="empty">Belum ada data.</div></td></tr><?php else: foreach($rows as $row): ?><tr><?php foreach($row as $key=>$val): ?><td><?=h((string)($val??'–'))?></td><?php endforeach; ?></tr><?php endforeach; endif; ?>
</tbody></table></div></div>
<?php require __DIR__.'/../layout/footer.php'; ?>
