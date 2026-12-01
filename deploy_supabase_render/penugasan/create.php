<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/rules.php';

$judul = 'Tambah Penugasan';

$pesan_error = '';
$old = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $id_anggota = trim($_POST['id_anggota'] ?? '');
    $id_proyek  = trim($_POST['id_proyek'] ?? '');
    $peran      = trim($_POST['peran'] ?? '');

    // 1. input wajib
    if ($id_anggota === '' || $id_proyek === '' || $peran === '') {
        $pesan_error = 'Semua kolom wajib diisi.';
    }
    // 2. peran valid
    elseif (!validasiPeran($peran)) {
        $pesan_error = "Peran harus 'Project Leader' atau 'Consultant'.";
    }
    // 3. aturan bisnis (maks 2 proyek Active, proyek harus Active, tidak duplikat)
    else {
        $alasan = alasanTidakBolehDitugaskan($conn, $id_anggota, $id_proyek);
        if ($alasan !== null) {
            $pesan_error = $alasan;
        } else {
            $q = "INSERT INTO penugasan_anggota (id_anggota, id_proyek, peran) VALUES ($1, $2, $3)";
            $res = pg_query_params($conn, $q, array($id_anggota, $id_proyek, $peran));
            if ($res) {
                $_SESSION['flash'] = ['tipe' => 'sukses',
                    'teks' => "Penugasan berhasil ditambahkan. Anggota \"$id_anggota\" sekarang menjadi $peran pada proyek \"$id_proyek\"."];
                header('Location: index.php');
                exit;
            } else {
                $pesan_error = 'Gagal menyimpan: ' . pg_last_error($conn);
            }
        }
    }
    $old = ['id_anggota' => $id_anggota, 'id_proyek' => $id_proyek, 'peran' => $peran];
}

// Opsi dropdown
$old_a = $old['id_anggota'] ?? '';
$old_p = $old['id_proyek'] ?? '';
$old_pr = $old['peran'] ?? '';

$anggota_res = pg_query($conn, "SELECT id_anggota, nama FROM anggota ORDER BY nama");
$proyek_res  = pg_query($conn, "SELECT id_proyek, nama_proyek, status_proyek FROM proyek ORDER BY id_proyek");

function opsi_anggota($res, $pilih)
{
    $html = '<option value="">— pilih anggota —</option>';
    while ($r = pg_fetch_assoc($res)) {
        $v = trim($r['id_anggota']);
        $sel = ($v === $pilih) ? 'selected' : '';
        $html .= "<option value=\"$v\" $sel>".h($v).h(' — '.($r['nama'] ?? ''));
        $html .= '</option>';
    }
    pg_free_result($res);
    return $html;
}

function opsi_proyek($res, $pilih)
{
    $html = '<option value="">— pilih proyek —</option>';
    while ($r = pg_fetch_assoc($res)) {
        $v = trim($r['id_proyek']);
        $sel = ($v === $pilih) ? 'selected' : '';
        $html .= "<option value=\"$v\" $sel>".h($v).h(' — '.($r['nama_proyek'] ?? '').' ('.trim($r['status_proyek'] ?? '').')');
        $html .= '</option>';
    }
    pg_free_result($res);
    return $html;
}

function select_peran($pilih)
{
    $html = '<select name="peran" required>';
    foreach (['Project Leader', 'Consultant'] as $opt) {
        $sel = ($opt === $pilih) ? 'selected' : '';
        $html .= "<option value=\"$opt\" $sel>".h($opt)."</option>";
    }
    $html .= '</select>';
    return $html;
}

require_once __DIR__ . '/../layout/header.php';
?>

<h1>Tambah Penugasan</h1>
<p class="sub">Tugaskan anggota pada proyek konsultasi. Aturan: maksimal 2 proyek Active per konsultan, proyek harus berstatus Active.</p>

<?php
if ($pesan_error):
?>
    <div class="flash flash-error"><?= h($pesan_error) ?></div>
<?php
endif;
?>

<div class="card" style="max-width: 560px;">
    <h3>Form Tambah</h3>
    <form method="POST" action="">
        <div class="form-row">
            <label>Anggota <span class="wajib">*</span></label>
            <select name="id_anggota" required><?= $anggota_res ? opsi_anggota($anggota_res, $old_a) : '' ?></select>
        </div>
        <div class="form-row">
            <label>Proyek <span class="wajib">*</span></label>
            <select name="id_proyek" required><?= $proyek_res ? opsi_proyek($proyek_res, $old_p) : '' ?></select>
        </div>
        <div class="form-row">
            <label>Peran <span class="wajib">*</span></label>
            <?= select_peran($old_pr) ?>
        </div>
        <div style="display:flex; gap:10px;">
            <button type="submit" class="btn btn-primary">Simpan</button>
            <a href="<?= BASE_URL ?>/penugasan/index.php" class="btn btn-secondary">Batal</a>
        </div>
    </form>
</div>

<?php require_once __DIR__ . '/../layout/footer.php'; ?>
