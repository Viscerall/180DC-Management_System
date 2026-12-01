<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/ui.php';
$cari = trim($_GET['q'] ?? '');
$params = ['%' . $cari . '%'];
$data = semua("select pa.*, a.nama as nama_anggota, p.nama_proyek, p.status_proyek
               from penugasan_anggota pa join anggota a on a.id_anggota=pa.id_anggota
               join proyek p on p.id_proyek=pa.id_proyek
               where p.nama_proyek ilike $1 or a.nama ilike $1 or a.id_anggota ilike $1 or p.id_proyek ilike $1
               order by p.id_proyek, a.id_anggota", $params);
$judul = 'Penugasan Anggota';
$subjudul = 'Maksimal ' . BATA_PROYEK_AKTIF . ' proyek Active per konsultan';
$halamanAktif = 'penugasan';
$aksi = '<a class="btn btn-primary" href="create.php"><span class="icon icon-add"></span> Tugaskan Anggota</a>';
require __DIR__ . '/../layout/header.php';
?>
<form class="toolbar" method="get"><div class="search"><input type="text" name="q" value="<?= h($cari) ?>" placeholder="Cari anggota, proyek, ID..."></div><button class="btn btn-secondary">Cari</button><?php if($cari!==''): ?><a class="btn btn-ghost" href="index.php">Reset</a><?php endif; ?></form>
<div class="card"><div class="table-wrap"><table><thead><tr><th>ID Anggota</th><th>Nama</th><th>Proyek</th><th>Status</th><th>Peran</th><th></th></tr></thead><tbody>
<?php if(!$data): ?><tr><td colspan="6"><div class="empty"><div class="empty-title">Tidak ada penugasan</div></div></td></tr><?php endif; ?>
<?php foreach($data as $r): ?><tr><td><?= h(trim($r['id_anggota'])) ?></td><td><?= h($r['nama_anggota']) ?></td><td><strong><?= h($r['nama_proyek']) ?></strong><div class="form-hint"><?= h(trim($r['id_proyek'])) ?></div></td><td><?= badge_proyek($r['status_proyek']) ?></td><td><?= badge_peran($r['peran']) ?></td><td class="nowrap"><a class="action-btn edit" href="edit.php?anggota=<?= urlencode(trim($r['id_anggota'])) ?>&proyek=<?= urlencode(trim($r['id_proyek'])) ?>">Edit</a> <a class="action-btn delete" href="delete.php?anggota=<?= urlencode(trim($r['id_anggota'])) ?>&proyek=<?= urlencode(trim($r['id_proyek'])) ?>" data-confirm="Hapus penugasan ini?">Hapus</a></td></tr><?php endforeach; ?>
</tbody></table></div></div>
<?php require __DIR__ . '/../layout/footer.php'; ?>
