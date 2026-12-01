<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/rules.php';

$id_anggota = trim($_GET['id_anggota'] ?? $_POST['id_anggota'] ?? '');
$id_proyek  = trim($_GET['id_proyek'] ?? $_POST['id_proyek'] ?? '');

if ($id_anggota === '' || $id_proyek === '') {
    $_SESSION['flash'] = ['tipe' => 'error', 'teks' => 'Kunci penugasan tidak lengkap.'];
    header('Location: index.php');
    exit;
}

$q = "SELECT p.id_anggota, p.id_proyek, p.peran, a.nama AS anggota_nama, pr.nama_proyek
      FROM penugasan_anggota p
      JOIN anggota a ON p.id_anggota = a.id_anggota
      JOIN proyek pr ON p.id_proyek = pr.id_proyek
      WHERE p.id_anggota = $1 AND p.id_proyek = $2";
$res = pg_query_params($conn, $q, array($id_anggota, $id_proyek));
$record = $res ? pg_fetch_assoc($res) : false;
if (!$record) {
    $_SESSION['flash'] = ['tipe' => 'error', 'teks' => 'Data penugasan tidak ditemukan.'];
    header('Location: index.php');
    exit;
}

$judul = 'Ubah Peran Penugasan';
$pesan_error = '';
$peran = trim($record['peran']);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $peran = trim($_POST['peran'] ?? '');
    if (!validasiPeran($peran)) {
        $pesan_error = "Peran harus 'Project Leader' atau 'Consultant'.";
    } else {
        $upd = "UPDATE penugasan_anggota SET peran = $1 WHERE id_anggota = $2 AND id_proyek = $3";
        $ok = pg_query_params($conn, $upd, array($peran, $id_anggota, $id_proyek));
        if ($ok) {
            $_SESSION['flash'] = ['tipe' => 'sukses', 'teks' => 'Peran penugasan berhasil diperbarui.'];
            header('Location: index.php');
            exit;
        }
        $pesan_error = 'Gagal memperbarui peran: ' . pg_last_error($conn);
    }
}

require_once __DIR__ . '/../layout/header.php';
?>

<h1>Ubah Peran Penugasan</h1>
<p class="sub">Ubah peran anggota yang sudah ditugaskan. ID Anggota dan ID Proyek merupakan PK komposit sehingga tidak diubah.</p>

<?php if ($pesan_error): ?>
    <div class="flash flash-error"><?= h($pesan_error) ?></div>
<?php endif; ?>

<div class="card" style="max-width:560px;">
    <h3>Detail Penugasan</h3>
    <form method="POST" action="">
        <input type="hidden" name="id_anggota" value="<?= h($id_anggota) ?>">
        <input type="hidden" name="id_proyek" value="<?= h($id_proyek) ?>">
        <div class="form-row">
            <label>Anggota</label>
            <input type="text" value="<?= h($record['anggota_nama']) ?> (<?= h($id_anggota) ?>)" readonly>
        </div>
        <div class="form-row">
            <label>Proyek</label>
            <input type="text" value="<?= h($record['nama_proyek']) ?> (<?= h($id_proyek) ?>)" readonly>
        </div>
        <div class="form-row">
            <label>Peran <span class="wajib">*</span></label>
            <select name="peran" required>
                <option value="Project Leader" <?= $peran === 'Project Leader' ? 'selected' : '' ?>>Project Leader</option>
                <option value="Consultant" <?= $peran === 'Consultant' ? 'selected' : '' ?>>Consultant</option>
            </select>
        </div>
        <div style="display:flex; gap:10px;">
            <button type="submit" class="btn btn-primary">Simpan Perubahan</button>
            <a href="<?= BASE_URL ?>/penugasan/index.php" class="btn btn-secondary">Batal</a>
        </div>
    </form>
</div>

<?php require_once __DIR__ . '/../layout/footer.php'; ?>
