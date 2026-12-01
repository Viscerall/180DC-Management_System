<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/ui.php';

$anggotaList = semua('select a.id_anggota from anggota a order by a.id_anggota');
$nilai = ['nama' => '', 'email' => '', 'no_hp' => '', 'tanggal_bergabung' => date('Y-m-d'), 'tipe' => 'Tetap',
          'jabatan_functional' => '', 'tingkat_keahlian' => '', 'batch_probation' => '', 'status_lulus' => 'N', 'id_mentor' => ''];
$error = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    foreach ($nilai as $k => $_) $nilai[$k] = trim($_POST[$k] ?? '');
    if ($nilai['nama'] === '') $error[] = 'Nama anggota wajib diisi.';
    if ($nilai['email'] === '' || !filter_var($nilai['email'], FILTER_VALIDATE_EMAIL)) $error[] = 'Email valid wajib diisi.';
    if ($nilai['tanggal_bergabung'] === '') $error[] = 'Tanggal bergabung wajib diisi.';
    if (!in_array($nilai['tipe'], ['Tetap', 'Probies', 'Belum'], true)) $error[] = 'Tipe tidak valid.';
    if ($nilai['tipe'] === 'Tetap' && $nilai['jabatan_functional'] === '') $error[] = 'Jabatan wajib diisi untuk anggota tetap.';
    if ($nilai['tipe'] === 'Probies' && $nilai['batch_probation'] === '') $error[] = 'Batch probation wajib diisi untuk probies.';

    $dup = validasiAnggota($conn, $nilai['email']);
    if ($dup && !$error) $error[] = $dup;

    if (!$error) {
        $id = nextId('A', 'anggota', 'id_anggota', $conn, 3);
        $r = @pg_query_params($conn,
            'insert into anggota (id_anggota, nama, email, no_hp, tanggal_bergabung) values ($1,$2,$3,$4,$5)',
            [$id, $nilai['nama'], $nilai['email'], $nilai['no_hp'] ?: null, $nilai['tanggal_bergabung']]);
        if (!$r) {
            $error[] = 'Gagal menyimpan: ' . pg_last_error($conn);
        } else {
            $subR = true;
            if ($nilai['tipe'] === 'Tetap') {
                $subR = (bool)pg_query_params($conn,
                    'insert into anggota_tetap (id_anggota, jabatan_functional, tingkat_keahlian) values ($1,$2,$3)',
                    [$id, $nilai['jabatan_functional'], $nilai['tingkat_keahlian'] ?: null]);
            } elseif ($nilai['tipe'] === 'Probies') {
                $subR = (bool)pg_query_params($conn,
                    'insert into probies (id_anggota, batch_probation, status_lulus, id_mentor) values ($1,$2,$3,$4)',
                    [$id, $nilai['batch_probation'], $nilai['status_lulus'], $nilai['id_mentor'] ?: null]);
            }
            if (!$subR) {
                // Rollback anggota agar tidak ada data yatim
                @pg_query_params($conn, 'delete from anggota where id_anggota=$1', [$id]);
                $error[] = 'Gagal menyimpan data subclass: ' . pg_last_error($conn);
            } else {
                flash_set('sukses', 'Anggota ' . $nilai['nama'] . ' ditambahkan (' . trim($id) . ').');
                redirect('index.php');
            }
        }
    }
}

$judul = 'Tambah Anggota';
$halamanAktif = 'anggota';
$aksi = '<a class="btn btn-secondary" href="index.php">Kembali</a>';
require __DIR__ . '/../layout/header.php';
?>
<?php if ($error): ?><div class="alert alert-danger"><?= h(implode(' ', $error)) ?></div><?php endif; ?>
<div class="card" style="max-width:720px">
  <div class="card-body">
    <form method="post">
      <div class="form-row">
        <div class="form-group">
          <label class="form-label" for="nama">Nama <span class="required">*</span></label>
          <input type="text" id="nama" name="nama" value="<?= h($nilai['nama']) ?>" required>
        </div>
        <div class="form-group">
          <label class="form-label" for="no_hp">No HP</label>
          <input type="text" id="no_hp" name="no_hp" value="<?= h($nilai['no_hp']) ?>">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label" for="email">Email <span class="required">*</span></label>
          <input type="email" id="email" name="email" value="<?= h($nilai['email']) ?>" required>
        </div>
        <div class="form-group">
          <label class="form-label" for="tanggal_bergabung">Bergabung <span class="required">*</span></label>
          <input type="date" id="tanggal_bergabung" name="tanggal_bergabung" value="<?= h($nilai['tanggal_bergabung']) ?>" required>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label" for="tipe">Tipe Anggota <span class="required">*</span></label>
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
            <input type="text" id="jabatan_functional" name="jabatan_functional" value="<?= h($nilai['jabatan_functional']) ?>" placeholder="Consultant, Project Leader, Director, dll.">
          </div>
          <div class="form-group">
            <label class="form-label" for="tingkat_keahlian">Tingkat Keahlian</label>
            <input type="text" id="tingkat_keahlian" name="tingkat_keahlian" value="<?= h($nilai['tingkat_keahlian']) ?>" placeholder="Junior / Mid / Senior / Expert / Lead">
          </div>
        </div>
      </div>
      <div id="row-prob" style="<?= $nilai['tipe']==='Probies'?'':'display:none' ?>">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="batch_probation">Batch Probation</label>
            <input type="text" id="batch_probation" name="batch_probation" value="<?= h($nilai['batch_probation']) ?>" placeholder="Batch-1-2026">
          </div>
          <div class="form-group">
            <label class="form-label" for="status_lulus">Status Lulus</label>
            <select id="status_lulus" name="status_lulus">
              <option value="Y" <?= $nilai['status_lulus']==='Y'?'selected':'' ?>>Y</option>
              <option value="N" <?= $nilai['status_lulus']==='N'?'selected':'' ?>>N</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="id_mentor">Mentor</label>
            <select id="id_mentor" name="id_mentor">
              <option value="">-- Pilih --</option>
              <?php foreach (semua('select a.id_anggota, a.nama from anggota a order by a.id_anggota') as $m): ?>
                <option value="<?= h($m['id_anggota']) ?>" <?= $nilai['id_mentor']===$m['id_anggota']?'selected':'' ?>><?= h($m['id_anggota'] . ' - ' . $m['nama']) ?></option>
              <?php endforeach; ?>
            </select>
          </div>
        </div>
      </div>
      <div style="display:flex;gap:10px;margin-top:22px">
        <button class="btn btn-primary" type="submit">Simpan Anggota</button>
        <a class="btn btn-secondary" href="index.php">Batal</a>
      </div>
    </form>
  </div>
</div>
<?php require __DIR__ . '/../layout/footer.php'; ?>
