<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/rules.php';

$judul = 'Penugasan Anggota ke Proyek';

// Ambil data penugasan dengan JOIN
$q = "SELECT
          p.id_anggota,
          a.nama AS anggota_nama,
          p.id_proyek,
          pr.nama_proyek,
          trim(pr.status_proyek) AS status_proyek,
          p.peran,
          (SELECT COUNT(*) FROM penugasan_anggota pa WHERE pa.id_anggota = p.id_anggota) AS n_tugas
      FROM penugasan_anggota p
      JOIN anggota a ON p.id_anggota = a.id_anggota
      JOIN proyek pr ON p.id_proyek = pr.id_proyek
      ORDER BY a.nama, p.id_proyek";

$penugasan = pg_query($conn, $q);

// Dropdown opsi (trims values agar URL bersih)
$qAnggota = "SELECT id_anggota, nama FROM anggota ORDER BY nama";
$resAnggota = pg_query($conn, $qAnggota);
$opsiAnggota = '';
while ($row = pg_fetch_assoc($resAnggota)) {
    $v = h(trim($row['id_anggota']));
    $opsiAnggota .= "<option value=\"$v\">$v - ".h($row['nama'])."</option>";
}
pg_free_result($resAnggota);

$qProyek = "SELECT id_proyek, nama_proyek FROM proyek ORDER BY id_proyek";
$resProyek = pg_query($conn, $qProyek);
$opsiProyek = '';
while ($row = pg_fetch_assoc($resProyek)) {
    $v = h(trim($row['id_proyek']));
    $opsiProyek .= "<option value=\"$v\">$v - ".h($row['nama_proyek'])."</option>";
}
pg_free_result($resProyek);
?>

<?php require_once __DIR__ . '/../layout/header.php'; ?>

<h1>Penugasan Anggota ke Proyek</h1>
<p class="sub">Kelola tim proyek: tambah/hapus/ubah peran anggota pada proyek (validation: maksimal 2 proyek Active per konsultan).</p>

<div class="card">
    <div style="margin-bottom: 16px;">
        <a href="<?= BASE_URL ?>/penugasan/create.php" class="btn btn-primary">Tambah Penugasan</a>
    </div>
    <table>
        <thead>
            <tr>
                <th nowrap>Anggota</th>
                <th>Proyek</th>
                <th>Status Proyek</th>
                <th>Peran</th>
                <th style="text-align:right;">Aksi</th>
            </tr>
        </thead>
        <tbody>
        <?php
        if ($penugasan && pg_num_rows($penugasan) > 0) {
            while ($row = pg_fetch_assoc($penugasan)) {
                $cls = 'b-'.strtolower(str_replace(' ', '-', $row['status_proyek']));
                if (!in_array($cls, ['b-active','b-proposed','b-review','b-completed'])) $cls = '';
                $ida = h(trim($row['id_anggota']));
                $idp = h(trim($row['id_proyek']));
                $peranClass = ($row['peran'] ?? '') === 'Project Leader' ? 'b-pl' : 'b-cons';
                echo '<tr>';
                echo '<td nowrap>'.h($row['anggota_nama']).' <small style="color:#94a3b8;">('.h($ida).')</small></td>';
                echo '<td nowrap>'.h($idp).' — '.h($row['nama_proyek']).'</td>';
                echo '<td><span class="badge '.$cls.'">'.h($row['status_proyek']).'</span></td>';
                echo '<td><span class="badge '.$peranClass.'">'.h($row['peran']).'</span></td>';
                echo '<td class="aksi" style="text-align:right;">';
                echo '<a href="'.BASE_URL.'/penugasan/edit.php?id_anggota='.$ida.'&id_proyek='.$idp.'" class="btn-edit">Ubah</a>';
                echo '<a href="'.BASE_URL.'/penugasan/delete.php?id_anggota='.$ida.'&id_proyek='.$idp.'" class="btn-del" onclick="return confirm(\'Yakin hapus penugasan ini?\');">Hapus</a>';
                echo '</td>';
                echo '</tr>';
            }
        } else {
            echo '<tr><td colspan="5" class="kosong">Belum ada penugasan.</td></tr>';
        }
        if ($penugasan) pg_free_result($penugasan);
        ?>
        </tbody>
    </table>
</div>

<?php require_once __DIR__ . '/../layout/footer.php'; ?>