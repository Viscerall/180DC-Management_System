<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/ui.php';
if (!isset($judul)) $judul = 'Dashboard';
if (!isset($halamanAktif)) $halamanAktif = '';
if (!isset($subjudul)) $subjudul = '';
$flash = ambil_flash();
$menu = [
    ['dashboard', 'Dashboard', '/index.php', 'icon-dashboard'],
    ['klien', 'Klien', '/klien/index.php', 'icon-clients'],
    ['proyek', 'Proyek', '/proyek/index.php', 'icon-projects'],
    ['anggota', 'Anggota', '/anggota/index.php', 'icon-users'],
    ['penugasan', 'Penugasan', '/penugasan/index.php', 'icon-tasks'],
    ['deliverable', 'Deliverable', '/deliverable/index.php', 'icon-tasks'],
    ['evaluasi', 'Evaluasi Kinerja', '/evaluasi/index.php', 'icon-reports'],
    ['laporan', 'Laporan & Rekap', '/laporan/index.php', 'icon-reports'],
];
?>
<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title><?= h($judul) ?> · 180DC IPB</title>
<link rel="stylesheet" href="<?= BASE_URL ?>/assets/style.css">
</head>
<body>
<div class="app-shell">
  <aside class="sidebar" id="sidebar">
    <div class="sidebar-header">
      <a href="<?= BASE_URL ?>/index.php" class="sidebar-brand" style="text-decoration:none">
        <span style="display:grid;place-items:center;width:34px;height:34px;border-radius:9px;background:var(--primary);color:#fff;font-weight:800;font-size:13px">180</span>
        <span style="display:flex;flex-direction:column;line-height:1.15">
          <strong style="color:var(--text)">180DC IPB</strong>
          <span style="font-size:11.5px">Sistem Operasional</span>
        </span>
      </a>
    </div>
    <nav class="sidebar-nav">
      <div class="nav-section">Operasional</div>
      <?php foreach ($menu as [$key, $label, $url, $icon]): ?>
        <a class="nav-link <?= $halamanAktif === $key ? 'active' : '' ?>" href="<?= BASE_URL . $url ?>">
          <span class="icon <?= $icon ?>"></span> <?= h($label) ?>
        </a>
      <?php endforeach; ?>
    </nav>
  </aside>
  <div class="sidebar-backdrop" id="sidebar-backdrop"></div>
  <div class="main">
    <header class="topbar">
      <div style="display:flex;align-items:center;gap:12px;min-width:0">
        <button class="btn btn-ghost btn-icon" id="btn-menu" aria-label="Buka menu" style="display:none">
          <span class="icon icon-menu"></span>
        </button>
        <div style="min-width:0">
          <div class="topbar-title" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><?= h($judul) ?></div>
        </div>
      </div>
      <div class="topbar-actions">
        <span class="badge badge-neutral">Kelompok 5 · KOM2206</span>
      </div>
    </header>
    <div class="content">
      <?php if ($flash): $kelas = $flash['tipe'] === 'sukses' ? 'success' : ($flash['tipe'] === 'info' ? 'info' : 'error'); ?>
        <div class="flash flash-<?= $kelas ?>">
          <span><?= h($flash['teks']) ?></span>
          <button type="button" class="close" onclick="this.parentElement.remove()">&times;</button>
        </div>
      <?php endif; ?>
      <div class="page-header">
        <div>
          <h1 class="page-title"><?= h($judul) ?></h1>
          <?php if ($subjudul !== ''): ?><p class="page-subtitle"><?= $subjudul ?></p><?php endif; ?>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><?= $aksi ?? '' ?></div>
      </div>
