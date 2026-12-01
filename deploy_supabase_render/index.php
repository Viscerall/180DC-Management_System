<?php
require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/config/rules.php';

$judul = 'Dashboard';

$totalProyek = 0;
$totalAnggota = 0;
$totalPenugasan = 0;

$res = pg_query($conn, "SELECT COUNT(*) AS n FROM proyek");
if ($res) { $totalProyek = (int)pg_fetch_assoc($res)['n']; pg_free_result($res); }

$res = pg_query($conn, "SELECT COUNT(*) AS n FROM anggota");
if ($res) { $totalAnggota = (int)pg_fetch_assoc($res)['n']; pg_free_result($res); }

$res = pg_query($conn, "SELECT COUNT(*) AS n FROM penugasan_anggota");
if ($res) { $totalPenugasan = (int)pg_fetch_assoc($res)['n']; pg_free_result($res); }

require_once __DIR__ . '/layout/header.php';
?>

<h1>Dashboard</h1>
<p class="sub">Ringkasan data sistem operasional 180DC. Pilih <strong>Penugasan Anggota</strong> di navigasi untuk mengelola tim proyek.</p>

<div class="stats">
    <div class="stat"><div class="angka"><?= $totalProyek ?></div><div class="label">Total Proyek</div></div>
    <div class="stat"><div class="angka"><?= $totalAnggota ?></div><div class="label">Total Anggota</div></div>
    <div class="stat"><div class="angka"><?= $totalPenugasan ?></div><div class="label">Penugasan Aktif</div></div>
</div>

<div class="card">
    <h3>Proyek & Status</h3>
    <table>
        <thead><tr><th>ID</th><th>Nama Proyek</th><th>Status</th><th>Klien</th></tr></thead>
        <tbody>
        <?php
        $q = "SELECT p.id_proyek, p.nama_proyek, p.status_proyek, k.nama_organisasi
              FROM proyek p JOIN klien k ON p.id_klien = k.id_klien
              ORDER BY p.id_proyek";
        $res = pg_query($conn, $q);
        if ($res && pg_num_rows($res) > 0) {
            while ($row = pg_fetch_assoc($res)) {
                $cls = 'b-' . strtolower(str_replace(' ', '-', trim($row['status_proyek'])));
                if (!in_array($cls, ['b-active','b-proposed','b-review','b-completed'])) $cls = '';
                echo '<tr>';
                echo '<td>'.h(trim($row['id_proyek'])).'</td>';
                echo '<td>'.h($row['nama_proyek']).'</td>';
                echo '<td><span class="badge '.$cls.'">'.h(trim($row['status_proyek'])).'</span></td>';
                echo '<td>'.h($row['nama_organisasi']).'</td>';
                echo '</tr>';
            }
        } else {
            echo '<tr><td colspan="4" class="kosong">Belum ada proyek</td></tr>';
        }
        if ($res) pg_free_result($res);
        ?>
        </tbody>
    </table>
</div>

<div class="card">
    <h3>Komposisi Tim per Proyek (Preview)</h3>
    <table>
        <thead><tr><th>Proyek</th><th>Status</th><th>Project Leader</th><th>Consultant</th><th>Total</th><th>Catatan</th></tr></thead>
        <tbody>
        <?php
        $q2 = "SELECT pr.id_proyek, pr.nama_proyek, pr.status_proyek,
                    COUNT(*) FILTER (WHERE pa.peran = 'Project Leader') AS pl,
                    COUNT(*) FILTER (WHERE pa.peran = 'Consultant') AS cons
               FROM proyek pr
               LEFT JOIN penugasan_anggota pa ON pr.id_proyek = pa.id_proyek
               GROUP BY pr.id_proyek, pr.nama_proyek, pr.status_proyek
               ORDER BY pr.id_proyek";
        $res2 = pg_query($conn, $q2);
        if ($res2 && pg_num_rows($res2) > 0) {
            while ($row = pg_fetch_assoc($res2)) {
                $pl = (int)$row['pl']; $cons = (int)$row['cons']; $total = $pl + $cons;
                $catatan = '';
                if (trim($row['status_proyek']) === 'Active') {
                    if ($pl < 1 || $cons < 2) $catatan = '<span class="badge" style="background:#fee2e2;color:#991b1b;">Komposisi kurang (min 1 PL + 2 Cons)</span>';
                }
                $cls = 'b-' . strtolower(str_replace(' ', '-', trim($row['status_proyek'])));
                if (!in_array($cls, ['b-active','b-proposed','b-review','b-completed'])) $cls = '';
                echo '<tr>';
                echo '<td>'.h($row['nama_proyek']).' <small>('.h(trim($row['id_proyek'])).')</small></td>';
                echo '<td><span class="badge '.$cls.'">'.h(trim($row['status_proyek'])).'</span></td>';
                echo '<td>'.$pl.'</td>';
                echo '<td>'.$cons.'</td>';
                echo '<td>'.$total.'</td>';
                echo '<td>'.$catatan.'</td>';
                echo '</tr>';
            }
        }
        if ($res2) pg_free_result($res2);
        ?>
        </tbody>
    </table>
</div>

<?php require_once __DIR__ . '/layout/footer.php'; ?>