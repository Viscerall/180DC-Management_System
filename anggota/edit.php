<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/ui.php';

$id = trim($_GET['id'] ?? ($_POST['id'] ?? ''));
$anggota = satu('select * from anggota where id_anggota = $1', [$id]);
if (!$anggota) { flash_set('error', 'Anggota tidak ditemukan.'); redirect('index.php'); }

$sub = ambilSubkelas($conn, $id);
$nilai = [
    'nama' => $anggota['nama'],
    'email' => $anggota['email'],
    'no_hp' => $anggota['no_hp'] ?: '',
    'tanggal_bergabung' => $anggota['tanggal_bergabung'],
    'tipe' => $sub['tetap'] ? 'Tetap' : ($sub['probie'] ? 'Probies' : 'Belum'),
    'jabatan_functional' => $sub['tetap']['jabatan_functional'] ?? '',
    'tingkat_keahlian' => $sub['tetap']['tingkat_keahlian'] ?? '',
    'batch_probation' => $sub['probie']['batch_probation'] ?? '',
    'status_lulus' => $sub['probie']['status_lulus'] ?? 'N',
    'id_mentor' => $sub['probie']['id_mentor'] ?? '',
];
$error = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    foreach ($nilai as $k => $_) $nilai[$k] = trim($_POST[$k] ?? '');
    if ($nilai['nama'] === '') $error[] = 'Nama wajib diisi.';
    if ($nilai['email'] === '' || !filter_var($nilai['email'], FILTER_VALIDATE_EMAIL)) $error[] = 'Email valid wajib diisi.';
    $dup = validasiAnggota($conn, $nilai['email'], $id);
    if ($dup) $error[] = $dup;
    if ($nilai['tipe'] === 'Tetap' && $nilai['jabatan_functional'] === '') $error[] = 'Jabatan wajib diisi untuk anggota tetap.';
    if ($nilai['tipe'] === 'Probies' && $nilai['batch_probation'] === '') $error[] = 'Batch probation wajib diisi.';

    if (!$error) {
        $r = @pg_query_params($conn,
            'update anggota set nama=$2, email=$3, no_hp=$4, tanggal_bergabung=$5 where id_anggota=$1',
            [$id, $nilai['nama'], $nilai['email'], $nilai['no_hp'] ?: null, $nilai['tanggal_bergabung']]);
        if (!$r) {
            $error[] = 'Gagal: ' . pg_last_error($conn);
        } else {
            // hapus subclass lama, insert yang baru
            @pg_query_params($conn, 'delete from anggota_tetap where id_anggota=$1', [$id]);
            @pg_query_params($conn, 'delete from probies where id_anggota=$1', [$id]);
            if ($nilai['tipe'] === 'Tetap') {
                $subR = (bool)pg_query_params($conn,
                    'insert into anggota_tetap (id_anggota, jabatan_functional, tingkat_keahlian) values ($1,$2,$3)',
                    [$id, $nilai['jabatan_functional'], $nilai['tingkat_keahlian'] ?: null]);
            } elseif ($nilai['tipe'] === 'Probies') {
                $subR = (bool)pg_query_params($conn,
                    'insert into probies (id_anggota, batch_probation, status_lulus, id_mentor) values ($1,$2,$3,$4)',
                    [$id, $nilai['batch_probation'], $nilai['status_lulus'], $nilai['id_mentor'] ?: null]);
            } else { $subR = true; }
            if (!$subR) {
                $error[] = 'Gagal subclass: ' . pg_last_error($conn);
            } else {
                flash_set('sukses', 'Data anggota diperbarui.');
                redirect('index.php');
            }
        }
    }
}

$judul = 'Edit Anggota';
$subjudul = h($anggota['nama']);
$halamanAktif = 'anggota';
$aksi = '<a class="btn btn-secondary" href="index.php">Kembali</a>';
require __DIR__ . '/../layout/header.php';
?>
<?php if ($error): ?><div class="alert alert-danger"><?= h(implode(' ', $error)) ?></div><?php endif; ?>
<div class="card" style="max-width:720px">
  <div class="card-body">
    <form method="post">
      <input type="hidden" name="id" value="<?= h($id) ?>">
      <div class="form-row">
        <div class="form-group">
          <label class="form-label" for="nama">Nama</label>
          <input type="text" id="nama" name="nama" value="<?= h($nilai['nama']) ?>" required>
        </div>
        <div class="form-group">
          <label class="form-label" for="no_hp">No HP</label>
          <input type="text" id="no_hp" name="no_hp" value="<?= h($nilai['no_hp']) ?>">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label" for="email">Email</label>
          <input type="email" id="email" name="email" value="<?= h($nilai['email']) ?>" required>
        </div>
        <div class="form-group">
          <label class="form-label" for="tanggal_bergabung">Bergabung</label>
          <input type="date" id="tanggal_bergabung" name="tanggal_bergabung" value="<?= h($nilai['tanggal_bergabung']) ?>" required>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label" for="tipe">Tipe</label>
        <select id="tipe" name="tipe" onchange="document.getElementById('row-tetap').style.display=(this.value==='Tetap')?'':'none';
                                                     document.getElementById('row-prob').style.display=(this.value==='Probies')?'':'none';">
          <option value="Tetap" <?= $nilai['tipe']==='Tetap'?'selected':'' ?>>Tetap</option>
          <option value="Probies" <?= $nilai['tipe']==='Probies'?'selected':'' ?>>Probies</option>
          <option value="Belum" <?= $nilai['tipe']==='Belum'?'selected':'' ?>>Belum diklasifikasi</option>
        </select>
      </div>
      <div id="row-tetap" style="<?= $nilai['tipe']==='Tetap'?'':'display:none' ?>">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="jabatan_functional">Jabatan</label>
            <input type="text" id="jabatan_functional" name="jabatan_functional" value="<?= h($nilai['jabatan_functional']) ?>">
          </div>
          <div class="form-group">
            <label class="form-label" for="tingkat_keahlian">Tingkat</label>
            <input type="text" id="tingkat_keahlian" name="tingkat_keahlian" value="<?= h($nilai['tingkat_keahlian']) ?>">
          </div>
        </div>
      </div>
      <div id="row-prob" style="<?= $nilai['tipe']==='Probies'?'':'display:none' ?>">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="batch_probation">Batch</label>
            <input type="text" id="batch_probation" name="batch_probation" value="<?= h($nilai['batch_probation']) ?>">
          </div>
          <div class="form-group">
            <label class="form-label" for="status_lulus">Lulus</label>
            <select id="status_lulus" name="status_lulus">
              <option value="Y" <?= $nilai['status_lulus']==='Y'?'selected':'' ?>>Y</option>
              <option value="N" <?= $nilai['status_lulus']==='N'?'selected':'' ?>>N</option>
            </select>
          </div>
        </div>
      </div>
      <div style="display:flex;gap:10px;margin-top:22px">
        <button class="btn btn-primary" type="submit">Simpan</button>
        <a class="btn btn-secondary" href="index.php">Batal</a>
      </div>
    </form>
  </div>
</div>
<?php require __DIR__ . '/../layout/footer.php'; ?>
