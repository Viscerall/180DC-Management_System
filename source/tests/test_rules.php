<?php
/**
 * Test aturan bisnis penugasan (Fase 1: maksimal 2 proyek Active per konsultan).
 * Dijalankan terhadap basis data UJI proyek180dc_test.
 *
 *   php tests/test_rules.php
 */

require_once __DIR__ . '/../config/rules.php';

$host = 'localhost';
$port = '5432';
$db   = 'proyek180dc_test';
$conn = @pg_connect("host=$host port=$port dbname=$db user=postgres password=''");
if (!$conn) {
    fwrite(STDERR, "Gagal konek ke basis data uji: " . pg_last_error() . "\n");
    exit(2);
}

$total = 0; $gagal = 0;
function cek($label, $dapat, $harap) {
    global $total, $gagal;
    $total++;
    $ok = ($dapat === $harap);
    if (!$ok) $gagal++;
    printf("[%s] %s (dapat: %s | harap: %s)\n", $ok ? 'PASS' : 'FAIL', $label,
        var_export($dapat, true), var_export($harap, true));
}

// --- Hitung proyek Active ---
cek('A001 punya 2 proyek Active', hitungProyekAktif($conn, 'A001'), 2);
cek('A002 punya 1 proyek Active', hitungProyekAktif($conn, 'A002'), 1);
cek('A003 punya 0 proyek Active', hitungProyekAktif($conn, 'A003'), 0);
cek('Proyek Completed tidak dihitung (A001 tetap 2)', hitungProyekAktif($conn, 'A001'), 2);

// --- Validasi peran ---
cek("Peran 'Project Leader' valid", validasiPeran('Project Leader'), true);
cek("Peran 'Consultant' valid",     validasiPeran('Consultant'), true);
cek("Peran 'Manager' tidak valid",  validasiPeran('Manager'), false);

// --- Alasan tidak boleh ditugaskan (null = boleh) ---
cek('A003 bebas -> boleh ditugaskan', alasanTidakBolehDitugaskan($conn, 'A003', 'PRJ3'), null);
cek('A002 (1 aktif) -> boleh ditugaskan', alasanTidakBolehDitugaskan($conn, 'A002', 'PRJ3'), null);
cek('A001 sudah 2 aktif -> ditolak', (bool)alasanTidakBolehDitugaskan($conn, 'A001', 'PRJ3'), true);
cek('A001 sudah ditugaskan di PRJ1 -> ditolak (duplikat)',
    (bool)alasanTidakBolehDitugaskan($conn, 'A001', 'PRJ1'), true);
cek('A002 ditugaskan ulang di PRJ1 -> ditolak (duplikat)',
    (bool)alasanTidakBolehDitugaskan($conn, 'A002', 'PRJ1'), true);

printf("\n%d/%d lulus, %d gagal\n", $total - $gagal, $total, $gagal);
exit($gagal === 0 ? 0 : 1);
