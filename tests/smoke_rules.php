<?php
/**
 * Smoke test aturan bisnis Fase 1-3 terhadap database aktif.
 * Read-only: tidak mengubah data.
 */
require __DIR__ . '/../config/db.php';
require __DIR__ . '/../config/ui.php';

$lulus = 0; $gagal = 0;
function cek(string $nama, bool $ok, string $detail = ''): void {
    global $lulus, $gagal;
    if ($ok) { $lulus++; echo "  PASS  $nama\n"; }
    else { $gagal++; echo "  FAIL  $nama" . ($detail ? " -> $detail" : '') . "\n"; }
}

echo "== Aturan penugasan ==\n";
// anggota dengan 2 proyek Active
$penuh = satu("select pa.id_anggota, count(*) as n from penugasan_anggota pa
               join proyek p on p.id_proyek = pa.id_proyek
               where p.status_proyek = 'Active'
               group by pa.id_anggota having count(*) >= 2 limit 1");
if ($penuh) {
    $proyekAktifLain = satu("select id_proyek from proyek where status_proyek='Active'
        and id_proyek not in (select id_proyek from penugasan_anggota where id_anggota=$1) limit 1",
        [trim($penuh['id_anggota'])]);
    if ($proyekAktifLain) {
        $alasan = alasanTidakBolehDitugaskan($conn, trim($penuh['id_anggota']), trim($proyekAktifLain['id_proyek']));
        cek('tolak anggota dengan 2 proyek Active', $alasan !== null, (string)$alasan);
    } else { echo "  SKIP  tidak ada proyek Active lain\n"; }
} else {
    echo "  SKIP  tidak ada anggota dengan 2 proyek Active\n";
}

$nonAktif = satu("select id_proyek from proyek where status_proyek <> 'Active' limit 1");
$bebas = satu("select id_anggota from anggota a where not exists (select 1 from penugasan_anggota pa where pa.id_anggota=a.id_anggota) limit 1");
if ($nonAktif && $bebas) {
    $alasan = alasanTidakBolehDitugaskan($conn, trim($bebas['id_anggota']), trim($nonAktif['id_proyek']));
    cek('tolak penugasan ke proyek non-Active', $alasan !== null, (string)$alasan);
}

$adaPenugasan = satu("select id_anggota, id_proyek from penugasan_anggota limit 1");
if ($adaPenugasan) {
    $alasan = alasanTidakBolehDitugaskan($conn, trim($adaPenugasan['id_anggota']), trim($adaPenugasan['id_proyek']));
    cek('tolak penugasan duplikat', $alasan !== null, (string)$alasan);
}

echo "== Aturan status proyek ==\n";
cek('tolak mundur Completed -> Active', validasiPerubahanStatusProyek('Completed', 'Active') !== null);
cek('tolak status sama Active -> Active', validasiPerubahanStatusProyek('Active', 'Active') !== null);
cek('izinkan maju Proposed -> Active', validasiPerubahanStatusProyek('Proposed', 'Active') === null);
cek('izinkan maju Active -> Under Review', validasiPerubahanStatusProyek('Active', 'Under Review') === null);

echo "== Aturan deliverable ==\n";
cek('tolak deliverable pada proyek Proposed', validasiDeliverableProyek('Proposed') !== null);
cek('izinkan deliverable pada proyek Active', validasiDeliverableProyek('Active') === null);

echo "== Aturan evaluasi ==\n";
if ($adaPenugasan && $bebas) {
    $alasan = validasiEvaluasi($conn, trim($bebas['id_anggota']), trim($adaPenugasan['id_proyek']), 80);
    cek('tolak evaluasi anggota yang tidak ditugaskan', $alasan !== null, (string)$alasan);
    $ok = validasiEvaluasi($conn, trim($adaPenugasan['id_anggota']), trim($adaPenugasan['id_proyek']), 80);
    cek('izinkan evaluasi anggota yang ditugaskan', $ok === null, (string)$ok);
}
cek('tolak skor > 100', validasiEvaluasi($conn, 'x', 'y', 101) !== null);
cek('tolak skor negatif', validasiEvaluasi($conn, 'x', 'y', -1) !== null);

echo "== Aturan anggota ==\n";
$email = skalar('select email from anggota limit 1');
if ($email) {
    cek('tolak email duplikat', validasiAnggota($conn, (string)$email) !== null);
    cek('izinkan email sendiri saat edit', validasiAnggota($conn, (string)$email, (string)skalar('select id_anggota from anggota limit 1')) === null);
}

echo "== Integritas data ==\n";
cek('tidak ada penugasan ke proyek non-Active',
    (int)skalar("select count(*) from penugasan_anggota pa join proyek p on p.id_proyek=pa.id_proyek where p.status_proyek <> 'Active'") === 0);
cek('tidak ada anggota > 2 proyek Active',
    (int)skalar("select count(*) from (select pa.id_anggota from penugasan_anggota pa join proyek p on p.id_proyek=pa.id_proyek where p.status_proyek='Active' group by pa.id_anggota having count(*)>2) t") === 0);
cek('tidak ada deliverable di proyek non-Active',
    (int)skalar("select count(*) from deliverable d join proyek p on p.id_proyek=d.id_proyek where p.status_proyek <> 'Active'") === 0);
cek('tidak ada evaluasi tanpa penugasan',
    (int)skalar("select count(*) from evaluasi_kinerja e where not exists (select 1 from penugasan_anggota pa where pa.id_anggota=e.id_anggota and pa.id_proyek=e.id_proyek)") === 0);

echo "\nHasil: $lulus lulus, $gagal gagal\n";
exit($gagal > 0 ? 1 : 0);