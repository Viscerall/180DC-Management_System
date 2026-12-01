<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/ui.php';

$id = trim($_GET['id'] ?? '');
$proyek = satu('select p.*, k.nama_organisasi, k.jenis_organisasi, k.kontak_person, k.email
                from proyek p join klien k on k.id_klien = p.id_klien
                where p.id_proyek = $1', [$id]);
if (!$proyek) { flash_set('error', 'Proyek tidak ditemukan.'); redirect('index.php'); }

// Di skema produksi, deliverable tidak punya kolom anggota (hanya per proyek).
// Hitung total deliverable proyek; per anggota ditampilkan hanya sebagai "bertugas di proyek ini".
$tim = semua('select pa.id_anggota, a.nama, pa.peran,
              (select count(*) from deliverable d where d.id_proyek = pa.id_proyek) as dlv
              from penugasan_anggota pa join anggota a on a.id_anggota = pa.id_anggota
              where pa.id_proyek = $1', [$id]);
$dlv = semua('select * from deliverable where id_proyek = $1 order by id_deliverable', [$id]);
$eval = semua('select e.*, a.nama from evaluasi_kinerja e join anggota a on a.id_anggota = e.id_anggota where e.id_proyek = $1 order by e.tanggal_evaluasi desc', [$id]);
$avg = skalar('select round(avg(skor_kinerja)) from evaluasi_kinerja where id_proyek = $1', [$id]);
$totalDlv = count($dlv); $selesaiDlv = 0; foreach ($dlv as $d) if (trim($d['status_tugas']) === 'Completed') $selesaiDlv++;
$persen = pct($selesaiDlv, $totalDlv);

$judul = 'Detail Proyek';
$subjudul = h($proyek['nama_proyek']);
$halamanAktif = 'proyek';
$aksi = '<div style="display:flex;gap:8px;flex-wrap:wrap">
  <a class="btn btn-primary" href="status.php?id=' . urlencode($id) . '">Ubah Status</a>
  <a class="btn btn-secondary" href="edit.php?id=' . urlencode($id) . '">Edit Info</a>
  <a class="btn btn-primary" href="penugasan/create.php?proyek=' . urlencode($id) . '"><span class="icon icon-add"></span> Tambah Anggota</a>
  <a class="btn btn-primary" href="deliverable/create.php?proyek=' . urlencode($id) . '"><span class="icon icon-add"></span> Tambah Deliverable</a>
  <a class="btn btn-primary" href="evaluasi/create.php?proyek=' . urlencode($id) . '"><span class="icon icon-add"></span> Tambah Evaluasi</a>
</div>';
require __DIR__ . '/../layout/header.php';
?>
<!-- INFO PROYEK -->
<div class="stats-grid">
  <div class="stat-card"><div class="stat-label">Status</div><div class="stat-value"><?= badge_proyek($proyek['status_proyek']) ?></div></div>
  <div class="stat-card"><div class="stat-label">Klien</div><div class="stat-value"><?= h($proyek['nama_organisasi']) ?></div></div>
  <div class="stat-card"><div class="stat-label">Periode</div><div class="stat-value"><?= tgl($proyek['tanggal_mulai']) ?> – <?= tgl($proyek['tanggal_selesai']) ?></div></div>
  <div class="stat-card"><div class="stat-label">Tim</div><div class="stat-value"><?= count($tim) ?> orang</div></div>
  <div class="stat-card"><div class="stat-label">Progress</div><div class="stat-value"><?= $persen ?>%</div></div>
  <div class="stat-card"><div class="stat-label">Skor Rata-rata</div><div class="stat-value"><?= $avg ?? '–' ?></div></div>
</div>

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(380px,1fr));gap:24px">
  <!-- TEAM -->
  <div class="card">
    <div class="card-header"><h3 class="card-title">Tim Proyek</h3></div>
    <div class="card-body">
      <?php if (!$tim): ?>
        <div class="empty"><div class="empty-title">Belum ada anggota</div><a class="btn btn-primary" style="margin-top:12px" href="penugasan/create.php?proyek=<?= urlencode($id) ?>">Tambah Anggota</a></div>
      <?php else: ?>
        <div class="table-wrap"><table>
          <thead><tr><th>ID</th><th>Nama</th><th>Peran</th><th>Total Tugas Proyek</th></tr></thead>
          <tbody>
          <?php foreach ($tim as $t): ?>
            <tr>
              <td class="nowrap" style="color:var(--muted);font-family:monospace"><?= h(trim($t['id_anggota'])) ?></td>
              <td><?= h($t['nama']) ?></td>
              <td><?= badge_peran($t['peran']) ?></td>
              <td><?= (int)$t['dlv'] ?> tugas</td>
            </tr>
          <?php endforeach; ?>
          </tbody>
        </table></div>
      <?php endif; ?>
    </div>
  </div>

  <!-- DELIVERABLE -->
  <div class="card">
    <div class="card-header"><div><h3 class="card-title">Deliverable</h3></div><div><a class="btn btn-sm btn-primary" href="deliverable/create.php?proyek=<?= urlencode($id) ?>"><span class="icon icon-add"></span> Tambah</a></div></div>
    <div class="card-body">
      <?php if (!$dlv): ?>
        <div class="empty"><div class="empty-title">Belum ada deliverable</div></div>
      <?php else: ?>
        <div class="table-wrap"><table>
          <thead><tr><th>#</th><th>Tugas</th><th>Tenggat</th><th>Status</th><th></th></tr></thead>
          <tbody>
          <?php foreach ($dlv as $d): ?>
            <tr>
              <td class="nowrap" style="font-family:monospace;color:var(--muted)"><?= (int)$d['id_deliverable'] ?></td>
              <td><strong><?= h($d['nama_tugas']) ?></strong></td>
              <td class="nowrap"><?= tgl($d['tenggat_waktu']) ?></td>
              <td><?= badge_tugas($d['status_tugas']) ?></td>
              <td class="nowrap">
                <a class="action-btn edit" href="deliverable/edit.php?id=<?= urlencode($id) ?>&dlv=<?= urlencode($d['id_deliverable']) ?>">Edit</a>
                <a class="action-btn delete" href="deliverable/delete.php?id=<?= urlencode($id) ?>&dlv=<?= urlencode($d['id_deliverable']) ?>" data-confirm="Hapus tugas ini?">Hapus</a>
              </td>
            </tr>
          <?php endforeach; ?>
          </tbody>
        </table></div>
        <div class="form-hint" style="margin-top:10px">Progress: <?= $selesaiDlv ?>/<?= $totalDlv ?> (<?= $persen ?>%)</div>
      <?php endif; ?>
    </div>
  </div>

  <!-- EVALUASI -->
  <div class="card">
    <div class="card-header"><div><h3 class="card-title">Evaluasi Kinerja</h3></div><div><a class="btn btn-sm btn-primary" href="evaluasi/create.php?proyek=<?= urlencode($id) ?>"><span class="icon icon-add"></span> Tambah</a></div></div>
    <div class="card-body">
      <?php if (!$eval): ?>
        <div class="empty"><div class="empty-title">Belum ada evaluasi</div></div>
      <?php else: ?>
        <div class="table-wrap"><table>
          <thead><tr><th>Anggota</th><th>Skor</th><th>Tanggal</th><th>Catatan</th><th></th></tr></thead>
          <tbody>
          <?php foreach ($eval as $e): ?>
            <tr>
              <td><?= h($e['nama']) ?></td>
              <td><span class="badge badge-<?= $e['skor_kinerja'] >= 85 ? 'success' : ($e['skor_kinerja'] >= 70 ? 'primary' : 'warn') ?>"><?= (int)$e['skor_kinerja'] ?></span></td>
              <td class="nowrap"><?= tgl($e['tanggal_evaluasi']) ?></td>
              <td><?= h($e['catatan_review'] ?: '–') ?></td>
              <td class="nowrap">
                <a class="action-btn edit" href="evaluasi/edit.php?id=<?= (int)$e['id_evaluasi'] ?>">Edit</a>
                <a class="action-btn delete" href="evaluasi/delete.php?id=<?= (int)$e['id_evaluasi'] ?>" data-confirm="Hapus evaluasi ini?">Hapus</a>
              </td>
            </tr>
          <?php endforeach; ?>
          </tbody>
        </table></div>
      <?php endif; ?>
    </div>
  </div>
</div>
<?php require __DIR__ . '/../layout/footer.php'; ?>
