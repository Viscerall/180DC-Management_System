<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/ui.php';

$id = trim($_GET['id'] ?? ($_POST['id'] ?? ''));
$klien = satu('select * from klien where id_klien = $1', [$id]);
if (!$klien) { flash_set('error', 'Klien tidak ditemukan.'); redirect('index.php'); }

$nilai = [
    'nama_organisasi' => $klien['nama_organisasi'],
    'jenis_organisasi' => $klien['jenis_organisasi'],
    'kontak_person' => (string)$klien['kontak_person'],
    'email' => (string)$klien['email'],
    'alamat' => (string)$klien['alamat'],
];
$error = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    foreach ($nilai as $k => $_) $nilai[$k] = trim($_POST[$k] ?? '');
    if ($nilai['nama_organisasi'] === '') $error[] = 'Nama organisasi wajib diisi.';
    if (!in_array($nilai['jenis_organisasi'], JENIS_ORGANISASI_URUTAN, true)) $error[] = 'Jenis organisasi tidak valid.';
    if ($nilai['email'] !== '' && !filter_var($nilai['email'], FILTER_VALIDATE_EMAIL)) $error[] = 'Format email tidak valid.';

    if (!$error) {
        $r = @pg_query_params($conn,
            'update klien set nama_organisasi=$2, jenis_organisasi=$3, kontak_person=$4, email=$5, alamat=$6 where id_klien=$1',
            [$id, $nilai['nama_organisasi'], $nilai['jenis_organisasi'], $nilai['kontak_person'] ?: null, $nilai['email'] ?: null, $nilai['alamat'] ?: null]);
        if ($r) {
            flash_set('sukses', 'Data klien berhasil diperbarui.');
            redirect('index.php');
        }
        $error[] = 'Gagal menyimpan: ' . pg_last_error($conn);
    }
}

$judul = 'Edit Klien';
$subjudul = h($klien['nama_organisasi']);
$halamanAktif = 'klien';
$aksi = '<a class="btn btn-secondary" href="index.php">Kembali</a>';
require __DIR__ . '/../layout/header.php';
?>
<?php if ($error): ?><div class="alert alert-danger"><?= h(implode(' ', $error)) ?></div><?php endif; ?>
<div class="card" style="max-width:720px">
  <div class="card-body">
    <form method="post">
      <input type="hidden" name="id" value="<?= h($id) ?>">
      <div class="form-group">
        <label class="form-label" for="nama_organisasi">Nama organisasi <span class="required">*</span></label>
        <input type="text" id="nama_organisasi" name="nama_organisasi" value="<?= h($nilai['nama_organisasi']) ?>" required>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label" for="jenis_organisasi">Jenis organisasi</label>
          <select id="jenis_organisasi" name="jenis_organisasi">
            <?php foreach (JENIS_ORGANISASI_URUTAN as $j): ?>
              <option value="<?= h($j) ?>" <?= $nilai['jenis_organisasi'] === $j ? 'selected' : '' ?>><?= h($j) ?></option>
            <?php endforeach; ?>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label" for="kontak_person">Kontak person</label>
          <input type="text" id="kontak_person" name="kontak_person" value="<?= h($nilai['kontak_person']) ?>">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label" for="email">Email</label>
        <input type="email" id="email" name="email" value="<?= h($nilai['email']) ?>">
      </div>
      <div class="form-group">
        <label class="form-label" for="alamat">Alamat</label>
        <textarea id="alamat" name="alamat" rows="3"><?= h($nilai['alamat']) ?></textarea>
      </div>
      <div style="display:flex;gap:10px;margin-top:22px">
        <button class="btn btn-primary" type="submit">Simpan Perubahan</button>
        <a class="btn btn-secondary" href="index.php">Batal</a>
      </div>
    </form>
  </div>
</div>
<?php require __DIR__ . '/../layout/footer.php'; ?>
