<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/ui.php';

$cari = trim($_GET['q'] ?? '');
$tipe = trim($_GET['tipe'] ?? '');
$nTetap = (int)skalar('select count(*) from anggota_tetap');
$nProbie = (int)skalar('select count(*) from probies');

$sql = "select a.*,
          (case when at.id_anggota is not null then 'Tetap' when pr.id_anggota is not null then 'Probies' end) as tipe,
          at.jabatan_functional, at.tingkat_keahlian,
          pr.batch_probation, pr.status_lulus, pr.id_mentor,
          (select count(*) from penugasan_anggota pa where pa.id_anggota = a.id_anggota) as jml_proyek
        from anggota a
        left join anggota_tetap at on at.id_anggota = a.id_anggota
        left join probies pr on pr.id_anggota = a.id_anggota
        where 1=1";
$params = [];
if ($cari !== '') {
    $sql .= " and (a.nama ilike $1 or a.email ilike $1 or a.id_anggota ilike $1)";
    $params[] = '%' . $cari . '%';
}
if ($tipe === 'Tetap') $sql .= " and at.id_anggota is not null";
if ($tipe === 'Probies') $sql .= " and pr.id_anggota is not null";
if ($tipe === 'Belum' ) $sql .= " and at.id_anggota is null and pr.id_anggota is null";
$sql .= " order by a.id_anggota";
$data = semua($sql, $params);

$judul = 'Anggota';
$subjudul = $nTetap . ' Tetap · ' . $nProbie . ' Probies';
$halamanAktif = 'anggota';
$aksi = '<a class="btn btn-primary" href="create.php"><span class="icon icon-add"></span> Tambah Anggota</a>';
require __DIR__ . '/../layout/header.php';
?>
<form class="toolbar" method="get">
  <div class="search"><input type="text" name="q" value="<?= h($cari) ?>" placeholder="Cari nama, email, atau ID..."></div>
  <select name="tipe" onchange="this.form.submit()">
    <option value="">Semua tipe</option>
    <option value="Tetap" <?= $tipe === 'Tetap' ? 'selected' : '' ?>>Tetap</option>
    <option value="Probies" <?= $tipe === 'Probies' ? 'selected' : '' ?>>Probies</option>
  </select>
  <button class="btn btn-secondary" type="submit">Filter</button>
  <?php if ($cari !== '' || $tipe !== ''): ?><a class="btn btn-ghost" href="index.php">Reset</a><?php endif; ?>
</form>

<div class="card">
  <div class="table-wrap">
    <table>
      <thead><tr><th>ID</th><th>Nama</th><th>Email</th><th>Tipe</th><th>Jabatan / Batch</th><th>Proyek</th><th></th></tr></thead>
      <tbody>
      <?php if (!$data): ?>
        <tr><td colspan="7"><div class="empty"><div class="empty-title">Tidak ada anggota</div></div></td></tr>
      <?php endif; ?>
      <?php foreach ($data as $a):
        $tipeA = $a['tipe'] ?: 'Belum';
        if ($tipeA === 'Tetap') {
            $sub = 'Jabatan: ' . h(($a['jabatan_functional'] ?? '') . ' · ' . ($a['tingkat_keahlian'] ?? ''));
        } elseif ($tipeA === 'Probies') {
            $sub = 'Batch ' . h(($a['batch_probation'] ?? '') . ' · Lulus: ' . ($a['status_lulus'] ?? ''));
        } else {
            $sub = 'Konsultan (belum diklasifikasi)';
        }
      ?>
        <tr>
          <td class="nowrap" style="font-family:monospace;color:var(--muted)"><?= h(trim($a['id_anggota'])) ?></td>
          <td><strong><?= h($a['nama']) ?></strong></td>
          <td><?= h($a['email']) ?></td>
          <td><span class="badge <?= $tipeA === 'Tetap' ? 'badge-success' : ($tipeA === 'Probies' ? 'badge-warn' : 'badge-neutral') ?>"><?= h($tipeA) ?></span></td>
          <td><?= $sub ?></td>
          <td><span class="badge badge-neutral"><?= (int)$a['jml_proyek'] ?> proyek</span></td>
          <td class="nowrap">
            <a class="action-btn view" href="detail.php?id=<?= urlencode(trim($a['id_anggota'])) ?>">Detail</a>
            <a class="action-btn edit" href="edit.php?id=<?= urlencode(trim($a['id_anggota'])) ?>">Edit</a>
            <a class="action-btn delete" href="delete.php?id=<?= urlencode(trim($a['id_anggota'])) ?>" data-confirm="Hapus anggota <?= h($a['nama']) ?>?">Hapus</a>
          </td>
        </tr>
      <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>
<?php require __DIR__ . '/../layout/footer.php'; ?>
