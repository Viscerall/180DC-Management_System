<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/ui.php';

$id = trim($_GET['id'] ?? ($_POST['id'] ?? ''));
$proyek = satu('select * from proyek where id_proyek = $1', [$id]);
if (!$proyek) { flash_set('error', 'Proyek tidak ditemukan.'); redirect('index.php'); }

$statusLama = trim($proyek['status_proyek']);
$idx = array_search($statusLama, STATUS_PROYEK_URUTAN, true);
$allowed = $idx !== false && $idx < count(STATUS_PROYEK_URUTAN) - 1 ? array_slice(STATUS_PROYEK_URUTAN, $idx + 1) : [];

$error = $sukses = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $statusBaru = trim($_POST['status_proyek'] ?? '');
    $err = validasiPerubahanStatusProyek($statusLama, $statusBaru);
    if ($err) { $error = $err; }
    else {
        $r = @pg_query_params($conn, 'update proyek set status_proyek = $2 where id_proyek = $1', [$id, $statusBaru]);
        if ($r) {
            flash_set('sukses', 'Status proyek diubah: ' . $statusLama . ' → ' . $statusBaru);
            redirect('detail.php?id=' . urlencode($id));
        }
        $error = 'Gagal: ' . pg_last_error($conn);
    }
}

$judul = 'Ubah Status Proyek';
$subjudul = h($proyek['nama_proyek']);
$halamanAktif = 'proyek';
$aksi = '<a class="btn btn-secondary" href="detail.php?id=' . urlencode($id) . '">Kembali</a>';
require __DIR__ . '/../layout/header.php';
?>
<?php if ($error): ?><div class="alert alert-danger"><?= h($error) ?></div><?php endif; ?>
<div class="card" style="max-width:500px">
  <div class="card-body">
    <p>Status saat ini: <strong><?= badge_proyek($statusLama) ?></strong></p>
    <p class="form-hint">Status hanya dapat maju: <?= h(implode(' → ', STATUS_PROYEK_URUTAN)) ?></p>
    <form method="post">
      <input type="hidden" name="id" value="<?= h($id) ?>">
      <div class="form-group">
        <label class="form-label" for="status_proyek">Pilih status baru</label>
        <select id="status_proyek" name="status_proyek" required>
          <?php foreach ($allowed as $s): ?>
            <option value="<?= h($s) ?>"><?= badge_proyek($s) ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:22px">
        <button class="btn btn-primary" type="submit">Ubah Status</button>
        <a class="btn btn-secondary" href="detail.php?id=<?= urlencode($id) ?>">Batal</a>
      </div>
    </form>
  </div>
</div>
<?php require __DIR__ . '/../layout/footer.php'; ?>
