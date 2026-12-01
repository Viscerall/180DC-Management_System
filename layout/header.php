<?php
if (!isset($judul)) {
    $judul = 'Sistem Informasi 180DC';
}
// Helper h() dan ambil_flash() didefinisikan di config/db.php
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= h($judul) ?></title>
    <style>
        * { box-sizing: border-box; }
        body {
            margin: 0;
            font-family: "Segoe UI", Arial, Helvetica, sans-serif;
            background: #f4f6f8;
            color: #1f2933;
            line-height: 1.5;
        }
        .topbar {
            background: #0f766e;
            color: #fff;
            padding: 14px 24px;
            display: flex;
            align-items: center;
            gap: 22px;
            flex-wrap: wrap;
        }
        .topbar .brand { font-weight: 700; font-size: 18px; letter-spacing: .5px; }
        .topbar .brand span { font-weight: 400; opacity: .85; }
        .topbar nav { margin-left: auto; display: flex; gap: 18px; }
        .topbar nav a { color: #e6fffb; text-decoration: none; font-size: 14px; }
        .topbar nav a:hover { text-decoration: underline; }
        .wrap { max-width: 1080px; margin: 26px auto; padding: 0 20px; }
        h1 { font-size: 22px; margin: 0 0 4px; }
        h2 { font-size: 18px; margin: 26px 0 10px; }
        h3 { font-size: 15px; margin: 0 0 12px; color: #0f766e; }
        .sub { color: #64748b; font-size: 13px; margin: 0 0 20px; }
        .card {
            background: #fff;
            border: 1px solid #e2e8f0;
            border-radius: 10px;
            padding: 18px 20px;
            margin-bottom: 22px;
            box-shadow: 0 1px 2px rgba(15,23,42,.04);
        }
        .stats { display: flex; gap: 16px; flex-wrap: wrap; }
        .stat {
            flex: 1 1 160px;
            background: #fff;
            border: 1px solid #e2e8f0;
            border-radius: 10px;
            padding: 16px 18px;
        }
        .stat .angka { font-size: 26px; font-weight: 700; color: #0f766e; }
        .stat .label { font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: .4px; }
        table { border-collapse: collapse; width: 100%; font-size: 14px; }
        th, td { border: 1px solid #e2e8f0; padding: 9px 11px; text-align: left; }
        th { background: #f1f5f9; font-size: 12px; text-transform: uppercase; letter-spacing: .3px; color: #475569; }
        tbody tr:nth-child(even) { background: #fafbfc; }
        tbody tr:hover { background: #f0fdfa; }
        .badge { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; }
        .b-active { background: #dcfce7; color: #166534; }
        .b-proposed { background: #fef9c3; color: #854d0e; }
        .b-review { background: #dbeafe; color: #1e40af; }
        .b-completed { background: #e2e8f0; color: #334155; }
        .b-pl { background: #ede9fe; color: #5b21b6; }
        .b-cons { background: #e0f2fe; color: #075985; }
        label { display: block; font-size: 13px; font-weight: 600; margin-bottom: 5px; color: #334155; }
        input[type=text], select {
            width: 100%; padding: 9px 11px; border: 1px solid #cbd5e1; border-radius: 7px;
            font-size: 14px; font-family: inherit; background: #fff;
        }
        input[type=text]:focus, select:focus { outline: 2px solid #99f6e4; border-color: #0f766e; }
        .form-row { margin-bottom: 15px; max-width: 480px; }
        .btn {
            display: inline-block; padding: 9px 16px; border-radius: 7px; border: none;
            font-size: 14px; font-weight: 600; cursor: pointer; text-decoration: none;
        }
        .btn-primary { background: #0f766e; color: #fff; }
        .btn-primary:hover { background: #115e59; }
        .btn-secondary { background: #e2e8f0; color: #334155; }
        .btn-secondary:hover { background: #cbd5e1; }
        .btn-edit { color: #0369a1; text-decoration: none; font-weight: 600; margin-right: 10px; }
        .btn-edit:hover { text-decoration: underline; }
        .btn-del { color: #b91c1c; text-decoration: none; font-weight: 600; }
        .btn-del:hover { text-decoration: underline; }
        .aksi { white-space: nowrap; }
        .flash { padding: 11px 15px; border-radius: 8px; margin-bottom: 18px; font-size: 14px; }
        .flash-sukses { background: #dcfce7; color: #166534; border: 1px solid #86efac; }
        .flash-error { background: #fee2e2; color: #991b1b; border: 1px solid #fca5a5; }
        .kosong { text-align: center; color: #94a3b8; padding: 16px; }
        .wajib { color: #dc2626; }
        footer { text-align: center; color: #94a3b8; font-size: 12px; padding: 20px; }
    </style>
</head>
<body>
<header class="topbar">
    <div class="brand">180DC <span>IPB &middot; Sistem Operasional</span></div>
    <nav>
        <a href="<?= BASE_URL ?>/index.php">Dashboard</a>
        <a href="<?= BASE_URL ?>/penugasan/index.php">Penugasan Anggota</a>
    </nav>
</header>
<div class="wrap">
<?php
$flash = ambil_flash();
if ($flash):
    $kelas = $flash['tipe'] === 'sukses' ? 'flash-sukses' : 'flash-error';
?>
    <div class="flash <?= $kelas ?>"><?= h($flash['teks']) ?></div>
<?php endif; ?>
