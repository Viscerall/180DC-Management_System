<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/ui.php';

$cari = trim($_GET['q'] ?? '');
$status = trim($_GET['status'] ?? '');

$sql = "select p.*, k.nama_organisasi, k.jenis_organisasi,
          (select count(*) from penugasan_anggota pa where pa.id_proyek = p.id_proyek) as tim,
          (select count(*) from deliverable d where d.id_proyek = p.id_proyek) as total_dlv,
          (select count(*) from deliverable d where d.id_proyek = p.id_proyek and d.status_tugas = 'Completed') as selesai_dlv,
          (select round(avg(e.skor_kinerja)) from evaluasi_kinerja e where e.id_proyek = p.id_proyek) as skor
        from proyek p join klien k on k.id_klien = p.id_klien
        where 1=1";
$params = [];
if ($cari !== '') {
    $params[] = '%' . $cari . '%';
    $sql .= " and (p.nama_proyek ilike $1 or k.nama_organisasi ilike $1)";
}
if ($status !== '') {
    $params[] = $status;
    $sql .= " and p.status_proyek = $" . count($params);
}
$sql .= " order by case p.status_proyek when 'Active' then 1 when 'Under Review' then 2 when 'Proposed' then 3 else 4 end, p.id_proyek";
$data = semua($sql, $params);

$hitung = [];
foreach (STATUS_PROYEK_URUTAN as $s) $hitung[$s] = 0;
foreach (semua('select status_proyek, count(*) as n from proyek group by status_proyek') as $r) {
    $hitung[trim($r['status_proyek'])] = (int)$r['n'];
}

$judul = 'Proyek';
$subjudul = count($data) . ' proyek ditampilkan';
$halamanAktif = 'proyek';
$aksi = '<a class="btn btn-primary" href="create.php"><span class="icon icon-add"></span> Proyek Baru</a>';
require __DIR__ . '/../layout/header.php';
?>
<div class="stats-grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">
  <?php foreach (STATUS_PROYEK_URUTAN as $s): ?>
    <a class="stat-card" href="?status=<?= urlencode($s) ?>" style="text-decoration:none">
      <div class="stat-label"><?= h($s) ?></div>
      <div class="stat-value"><?= $hitung[$s] ?></div>
    </a>
  <?php endforeach; ?>
</div>

<form class="toolbar" method="get">
  <div class="search"><input type="text" name="q" value="<?= h($cari) ?>" placeholder="Cari proyek atau klien..."></div>
  <select name="status" onchange="this.form.submit()">
    <option value="">Semua status</option>
    <?php foreach (STATUS_PROYEK_URUTAN as $s): ?>
      <option value="<?= h($s) ?>" <?= $status === $s ? 'selected' : '' ?>><?= h($s) ?></option>
    <?php endforeach; ?>
  </select>
  <button class="btn btn-secondary" type="submit">Filter</button>
  <?php if ($cari !== '' || $status !== ''): ?><a class="btn btn-ghost" href="index.php">Reset</a><?php endif; ?>
</form>

<div class="card">
  <div class="table-wrap">
    <table>
      <thead><tr><th>ID</th><th>Proyek</th><th>Klien</th><th>Status</th><th>Tim</th><th>Progress</th><th>Periode</th><th></th></tr></thead>
      <tbody>
      <?php if (!$data): ?>
        <tr><td colspan="8"><div class="empty"><div class="empty-title">Tidak ada proyek</div>Ubah filter atau buat proyek baru.</div></td></tr>
      <?php endif; ?>
      <?php foreach ($data as $p):
        $total = (int)$p['total_dlv']; $selesai = (int)$p['selesai_dlv'];
        $persen = pct($selesai, $total);
      ?>
        <tr>
          <td class="nowrap" style="font-family:ui-monospace,monospace;color:var(--muted)"><?= h(trim($p['id_proyek'])) ?></td>
          <td><a href="detail.php?id=<?= urlencode(trim($p['id_proyek'])) ?>" style="font-weight:600;color:var(--text);text-decoration:none"><?= h($p['nama_proyek']) ?></a></td>
          <td><div><?= h($p['nama_organisasi']) ?></div><div class="form-hint"><?= h($p['jenis_organisasi']) ?></div></td>
          <td><?= badge_proyek($p['status_proyek']) ?></td>
          <td><span class="badge badge-neutral"><?= (int)$p['tim'] ?> orang</span></td>
          <td style="min-width:130px">
            <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-bottom:4px">
              <span><?= $selesai ?>/<?= $total ?> tugas</span><span><?= $persen ?>%</span>
            </div>
            <?= bar($persen, $persen >= 100 ? 'var(--success)' : 'var(--primary)') ?>
          </td>
          <td class="nowrap" style="font-size:13px"><?= tgl($p['tanggal_mulai']) ?> – <?= tgl($p['tanggal_selesai']) ?></td>
          <td class="nowrap">
            <a class="action-btn view" href="detail.php?id=<?= urlencode(trim($p['id_proyek'])) ?>">Detail</a>
            <a class="action-btn edit" href="edit.php?id=<?= urlencode(trim($p['id_proyek'])) ?>">Edit</a>
            <a class="action-btn delete" href="delete.php?id=<?= urlencode(trim($p['id_proyek'])) ?>" data-confirm="Hapus proyek <?= h($p['nama_proyek']) ?>?">Hapus</a>
          </td>
        </tr>
      <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>
<?php require __DIR__ . '/../layout/footer.php'; ?>
