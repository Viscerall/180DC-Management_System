<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/ui.php';

$klienList = semua('select id_klien, nama_organisasi from klien order by id_klien');

$nilai = ['id_klien' => $klienList[0]['id_klien'] ?? '', 'nama_proyek' => '', 'tanggal_mulai' => date('Y-m-d'), 'tanggal_selesai' => '', 'status_proyek' => 'Proposed'];
$error = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    foreach ($nilai as $k => $_) $nilai[$k] = trim($_POST[$k] ?? '');
    if ($nilai['nama_proyek'] === '') $error[] = 'Nama proyek wajib diisi.';
    if ($nilai['id_klien'] === '') $error[] = 'Klien wajib dipilih.';
    if ($nilai['tanggal_mulai'] === '') $error[] = 'Tanggal mulai wajib diisi.';
    if ($nilai['tanggal_selesai'] !== '' && $nilai['tanggal_selesai'] < $nilai['tanggal_mulai']) $error[] = 'Tanggal selesai tidak boleh sebelum tanggal mulai.';
    if (!in_array($nilai['status_proyek'], STATUS_PROYEK_URUTAN, true)) $error[] = 'Status tidak valid.';

    if (!$error) {
        $id = nextId('PRJ', 'proyek', 'id_proyek', $conn, 3);
        $r = @pg_query_params($conn,
            'insert into proyek (id_proyek, nama_proyek, tanggal_mulai, tanggal_selesai, status_proyek, id_klien) values ($1,$2,$3,$4,$5,$6)',
            [$id, $nilai['nama_proyek'], $nilai['tanggal_mulai'], $nilai['tanggal_selesai'] ?: null, $nilai['status_proyek'], $nilai['id_klien']]);
        if ($r) {
            flash_set('sukses', 'Proyek ' . $nilai['nama_proyek'] . ' dibuat (' . trim($id) . ').');
            redirect('index.php');
        }
        $error[] = 'Gagal menyimpan: ' . pg_last_error($conn);
    }
}

$judul = 'Buat Proyek Baru';
$halamanAktif = 'proyek';
$aksi = '<a class="btn btn-secondary" href="index.php">Kembali</a>';
require __DIR__ . '/../layout/header.php';
?>
<?php if ($error): ?><div class="alert alert-danger"><?= h(implode(' ', $error)) ?></div><?php endif; ?>
<div class="card" style="max-width:720px">
  <div class="card-body">
    <form method="post">
      <div class="form-group">
        <label class="form-label" for="id_klien">Klien <span class="required">*</span></label>
        <select id="id_klien" name="id_klien" required>
          <option value="">-- Pilih Klien --</option>
          <?php foreach ($klienList as $k): ?>
            <option value="<?= h($k['id_klien']) ?>" <?= $nilai['id_klien'] === $k['id_klien'] ? 'selected' : '' ?>>
              <?= h($k['id_klien'] . ' - ' . $k['nama_organisasi']) ?>
            </option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label" for="nama_proyek">Nama Proyek <span class="required">*</span></label>
        <input type="text" id="nama_proyek" name="nama_proyek" value="<?= h($nilai['nama_proyek']) ?>" required placeholder="Contoh: Strategi Digital - Cloud Migration">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label" for="tanggal_mulai">Tanggal Mulai <span class="required">*</span></label>
          <input type="date" id="tanggal_mulai" name="tanggal_mulai" value="<?= h($nilai['tanggal_mulai']) ?>" required>
        </div>
        <div class="form-group">
          <label class="form-label" for="tanggal_selesai">Tanggal Selesai (estimasi)</label>
          <input type="date" id="tanggal_selesai" name="tanggal_selesai" value="<?= h($nilai['tanggal_selesai']) ?>">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label" for="status_proyek">Status</label>
        <select id="status_proyek" name="status_proyek">
          <?php foreach (STATUS_PROYEK_URUTAN as $s): ?>
            <option value="<?= h($s) ?>" <?= $nilai['status_proyek'] === $s ? 'selected' : '' ?>><?= h($s) ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div style="display:flex;gap:10px;margin-top:22px">
        <button class="btn btn-primary" type="submit">Simpan Proyek</button>
        <a class="btn btn-secondary" href="index.php">Batal</a>
      </div>
    </form>
  </div>
</div>
<?php require __DIR__ . '/../layout/footer.php'; ?>
