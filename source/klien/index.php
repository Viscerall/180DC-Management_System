<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/ui.php';

$cari = trim($_GET['q'] ?? '');
$jenis = trim($_GET['jenis'] ?? '');

$sql = "select k.*, count(p.id_proyek) as jml_proyek
        from klien k left join proyek p on p.id_klien = k.id_klien
        where 1=1";
$params = [];
if ($cari !== '') {
    $sql .= " and (k.nama_organisasi ilike $1 or coalesce(k.kontak_person,'') ilike $1 or coalesce(k.email,'') ilike $1)";
    $params[] = '%' . $cari . '%';
}
if ($jenis !== '') {
    $params[] = $jenis;
    $sql .= " and k.jenis_organisasi = $" . count($params);
}
$sql .= " group by k.id_klien order by k.id_klien";
$data = semua($sql, $params);

$judul = 'Klien';
$subjudul = count($data) . ' organisasi terdaftar';
$halamanAktif = 'klien';
$aksi = '<a class="btn btn-primary" href="create.php"><span class="icon icon-add"></span> Tambah Klien</a>';
require __DIR__ . '/../layout/header.php';
?>
<form class="toolbar" method="get">
  <div class="search">
    <input type="text" name="q" value="<?= h($cari) ?>" placeholder="Cari nama organisasi, kontak, atau email...">
  </div>
  <select name="jenis" onchange="this.form.submit()">
    <option value="">Semua jenis</option>
    <?php foreach (JENIS_ORGANISASI_URUTAN as $j): ?>
      <option value="<?= h($j) ?>" <?= $jenis === $j ? 'selected' : '' ?>><?= h($j) ?></option>
    <?php endforeach; ?>
  </select>
  <button class="btn btn-secondary" type="submit">Filter</button>
  <?php if ($cari !== '' || $jenis !== ''): ?><a class="btn btn-ghost" href="index.php">Reset</a><?php endif; ?>
</form>

<div class="card">
  <div class="table-wrap">
    <table>
      <thead><tr><th>ID</th><th>Organisasi</th><th>Jenis</th><th>Kontak</th><th>Email</th><th>Proyek</th><th></th></tr></thead>
      <tbody>
      <?php if (!$data): ?>
        <tr><td colspan="7"><div class="empty"><div class="empty-title">Belum ada klien</div>Tambahkan klien pertama untuk mulai membuat proyek.</div></td></tr>
      <?php endif; ?>
      <?php foreach ($data as $k): ?>
        <tr>
          <td class="nowrap" style="font-family:ui-monospace,monospace;color:var(--muted)"><?= h(trim($k['id_klien'])) ?></td>
          <td><strong><?= h($k['nama_organisasi']) ?></strong><div class="form-hint"><?= h($k['alamat'] ?: 'Alamat belum diisi') ?></div></td>
          <td><span class="badge badge-neutral"><?= h($k['jenis_organisasi']) ?></span></td>
          <td><?= h($k['kontak_person'] ?: '–') ?></td>
          <td><?= h($k['email'] ?: '–') ?></td>
          <td><span class="badge badge-primary"><?= (int)$k['jml_proyek'] ?> proyek</span></td>
          <td class="nowrap">
            <a class="action-btn edit" href="edit.php?id=<?= urlencode(trim($k['id_klien'])) ?>">Edit</a>
            <a class="action-btn delete" href="delete.php?id=<?= urlencode(trim($k['id_klien'])) ?>" data-confirm="Hapus klien <?= h($k['nama_organisasi']) ?>?">Hapus</a>
          </td>
        </tr>
      <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>
<?php require __DIR__ . '/../layout/footer.php'; ?>
