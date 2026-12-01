<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/ui.php';

$nilai = ['nama_organisasi' => '', 'jenis_organisasi' => 'UMKM', 'kontak_person' => '', 'email' => '', 'alamat' => ''];
$error = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    foreach ($nilai as $k => $_) $nilai[$k] = trim($_POST[$k] ?? '');
    if ($nilai['nama_organisasi'] === '') $error[] = 'Nama organisasi wajib diisi.';
    if (!in_array($nilai['jenis_organisasi'], JENIS_ORGANISASI_URUTAN, true)) $error[] = 'Jenis organisasi tidak valid.';
    if ($nilai['email'] !== '' && !filter_var($nilai['email'], FILTER_VALIDATE_EMAIL)) $error[] = 'Format email tidak valid.';

    if (!$error) {
        $id = nextId('KLN', 'klien', 'id_klien', $conn, 2);
        $r = @pg_query_params($conn,
            'insert into klien (id_klien, nama_organisasi, jenis_organisasi, kontak_person, email, alamat) values ($1,$2,$3,$4,$5,$6)',
            [$id, $nilai['nama_organisasi'], $nilai['jenis_organisasi'], $nilai['kontak_person'] ?: null, $nilai['email'] ?: null, $nilai['alamat'] ?: null]);
        if ($r) {
            flash_set('sukses', 'Klien ' . $nilai['nama_organisasi'] . ' berhasil ditambahkan (' . trim($id) . ').');
            redirect('index.php');
        }
        $error[] = 'Gagal menyimpan: ' . pg_last_error($conn);
    }
}

$judul = 'Tambah Klien';
$halamanAktif = 'klien';
$aksi = '<a class="btn btn-secondary" href="index.php">Kembali</a>';
require __DIR__ . '/../layout/header.php';
?>
<?php if ($error): ?><div class="alert alert-danger"><?= h(implode(' ', $error)) ?></div><?php endif; ?>
<div class="card" style="max-width:720px">
  <div class="card-body">
    <form method="post">
      <div class="form-group">
        <label class="form-label" for="nama_organisasi">Nama organisasi <span class="required">*</span></label>
        <input type="text" id="nama_organisasi" name="nama_organisasi" value="<?= h($nilai['nama_organisasi']) ?>" required>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label" for="jenis_organisasi">Jenis organisasi <span class="required">*</span></label>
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
        <button class="btn btn-primary" type="submit">Simpan Klien</button>
        <a class="btn btn-secondary" href="index.php">Batal</a>
      </div>
    </form>
  </div>
</div>
<?php require __DIR__ . '/../layout/footer.php'; ?>
