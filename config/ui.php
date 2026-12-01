<?php
/** Helper presentasi: query, flash, badge, format tanggal. */

function semua(string $sql, array $params = [], $conn = null): array
{
    global $conn;
    $r = $params ? pg_query_params($conn, $sql, $params) : pg_query($conn, $sql);
    if (!$r) return [];
    $rows = pg_fetch_all($r) ?: [];
    pg_free_result($r);
    return $rows;
}

function satu(string $sql, array $params = [], $conn = null): ?array
{
    $rows = semua($sql, $params);
    return $rows[0] ?? null;
}

function skalar(string $sql, array $params = [])
{
    $row = satu($sql, $params);
    return $row ? array_values($row)[0] : null;
}

function flash_set(string $tipe, string $teks): void
{
    if (session_status() === PHP_SESSION_NONE) session_start();
    $_SESSION['flash'] = ['tipe' => $tipe, 'teks' => $teks];
}

function redirect(string $path): void
{
    header('Location: ' . $path);
    exit;
}

function badge_proyek(string $s): string
{
    $map = ['Active' => 'success', 'Proposed' => 'warn', 'Under Review' => 'primary', 'Completed' => 'neutral'];
    $k = $map[trim($s)] ?? 'neutral';
    return '<span class="badge badge-' . $k . '">' . h(trim($s)) . '</span>';
}

function badge_tugas(string $s): string
{
    $map = ['Completed' => 'success', 'In Progress' => 'primary', 'To Do' => 'neutral'];
    $k = $map[trim($s)] ?? 'neutral';
    return '<span class="badge badge-' . $k . '">' . h(trim($s)) . '</span>';
}

function badge_peran(string $p): string
{
    $pl = trim($p) === 'Project Leader';
    return '<span class="badge ' . ($pl ? 'badge-pl">PL' : 'badge-cons">Consultant') . '</span>';
}

function tgl($d): string
{
    if (!$d) return '&ndash;';
    $ts = strtotime((string)$d);
    if (!$ts) return '&ndash;';
    $bulan = [1=>'Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
    return date('j', $ts) . ' ' . $bulan[(int)date('n', $ts)] . ' ' . date('Y', $ts);
}

function pct(int $a, int $b): int
{
    return $b > 0 ? (int)round($a / $b * 100) : 0;
}

function bar(int $persen, string $warna = 'var(--primary)'): string
{
    return '<div style="height:7px;background:#eef2f6;border-radius:999px;overflow:hidden">'
        . '<div style="height:100%;width:' . max(0, min(100, $persen)) . '%;background:' . $warna . ';border-radius:999px"></div></div>';
}
