<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/ui.php';

$id = trim($_GET['id'] ?? '');
$anggota = satu('select * from anggota where id_anggota = $1', [$id]);
if (!$anggota) { flash_set('error', 'Anggota tidak ditemukan.'); redirect('index.php'); }

$sub = ambilSubkelas($conn, $id);
$nProyek = (int)skalar('select count(*) from penugasan_anggota where id_anggota = $1', [$id]);
$nAktif = hitungProyekAktif($conn, $id);
$nEval = (int)skalar('select count(*) from evaluasi_kinerja where id_anggota = $1', [$id]);
$avgSkor = skalar('select round(avg(skor_kinerja)) from evaluasi_kinerja where id_anggota = $1', [$id]);
$penugasan = semua('select p.id_proyek, p.nama_proyek, p.status_proyek, pa.peran from penugasan_anggota pa
                    join proyek p on p.id_proyek = pa.id_proyek
                    where pa.id_anggota = $1 order by p.id_proyek', [$id]);
$evaluasi = semua('select e.*, p.nama_proyek from evaluasi_kinerja e
                   join proyek p on p.id_proyek = e.id_proyek
                   where e.id_anggota = $1 order by e.tanggal_evaluasi desc', [$id]);

$tipe = $sub['tetap'] ? 'Tetap' : ($sub['probie'] ? 'Probies' : 'Belum diklasifikasi');

$judul = 'Detail Anggota';
$subjudul = h($anggota['nama']);
$halamanAktif = 'anggota';
$aksi = '<a class="btn btn-primary" href="edit.php?id=' . urlencode($id) . '">Edit Anggota</a>';
require __DIR__ . '/../layout/header.php';
?>
<div class="stats-grid">
  <div class="stat-card"><div class="stat-label">Tipe</div><div class="stat-value" style="font-size:16px"><?= h($tipe) ?></div></div>
  <div class="stat-card"><div class="stat-label">Proyek</div><div class="stat-value"><?= $nProyek ?> (Aktif <?= $nAktif ?>)</div></div>
  <div class="stat-card"><div class="stat-label">Evaluasi</div><div class="stat-value"><?= $nEval ?></div></div>
  <div class="stat-card"><div class="stat-label">Skor Rata-rata</div><div class="stat-value"><?= $avgSkor ?? '–' ?></div></div>
</div>

<?php if ($sub['tetap']): ?>
  <div class="alert alert-info">Jabatan: <strong><?= h($sub['tetap']['jabatan_functional']) ?></strong> · Tingkat keahlian: <?= h($sub['tetap']['tingkat_keahlian'] ?: '–') ?></div>
<?php elseif ($sub['probie']): ?>
  <div class="alert alert-warn">Batch: <strong><?= h($sub['probie']['batch_probation']) ?></strong> · Lulus: <?= $sub['probie']['status_lulus'] === 'Y' ? 'LULUS' : 'Belum lulus' ?> · Mentor: <?= $sub['probie']['id_mentor'] ? h($sub['probie']['id_mentor']) : '–' ?></div>
<?php endif; ?>

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(400px,1fr));gap:24px">
  <div class="card">
    <div class="card-header"><h3 class="card-title">Penugasan (<?= $nProyek ?>)</h3></div>
    <div class="card-body">
      <?php if (!$penugasan): ?><div class="empty"><div class="empty-title">Belum ditugaskan</div></div>
      <?php else: ?>
      <div class="table-wrap"><table>
        <thead><tr><th>ID Proyek</th><th>Nama Proyek</th><th>Status</th><th>Peran</th><th></th></tr></thead>
        <tbody>
        <?php foreach ($penugasan as $p): ?>
          <tr>
            <td class="nowrap" style="font-family:monospace;color:var(--muted)"><?= h(trim($p['id_proyek'])) ?></td>
            <td><?= h($p['nama_proyek']) ?></td>
            <td><?= badge_proyek($p['status_proyek']) ?></td>
            <td><?= badge_peran($p['peran']) ?></td>
            <td><a class="action-btn delete" href="penugasan/delete.php?anggota=<?= urlencode($id) ?>&proyek=<?= urlencode($p['id_proyek']) ?>" data-confirm="Hapus penugasan ini?">Hapus</a></td>
          </tr>
        <?php endforeach; ?>
        </tbody>
      </table></div>
      <?php endif; ?>
    </div>
  </div>

  <div class="card">
    <div class="card-header"><h3 class="card-title">Evaluasi (<?= $nEval ?>)</h3></div>
    <div class="card-body">
      <?php if (!$evaluasi): ?><div class="empty"><div class="empty-title">Belum ada evaluasi</div></div>
      <?php else: ?>
      <div class="table-wrap"><table>
        <thead><tr><th>Proyek</th><th>Skor</th><th>Tanggal</th><th></th></tr></thead>
        <tbody>
        <?php foreach ($evaluasi as $e): ?>
          <tr>
            <td><?= h($e['nama_proyek']) ?></td>
            <td><span class="badge badge-<?= $e['skor_kinerja'] >= 85 ? 'success' : ($e['skor_kinerja'] >= 70 ? 'primary' : 'warn') ?>"><?= (int)$e['skor_kinerja'] ?></span></td>
            <td class="nowrap"><?= tgl($e['tanggal_evaluasi']) ?></td>
            <td><a class="action-btn delete" href="evaluasi/delete.php?id=<?= (int)$e['id_evaluasi'] ?>" data-confirm="Hapus evaluasi?">Hapus</a></td>
          </tr>
        <?php endforeach; ?>
        </tbody>
      </table></div>
      <?php endif; ?>
    </div>
  </div>
</div>
<?php require __DIR__ . '/../layout/footer.php'; ?>
