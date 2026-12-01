<?php
/**
 * Konfigurasi koneksi basis data — Fase 4 (integrasi dengan hasil Fase 3).
 * DBMS: PostgreSQL 18, database: SistemInformasi180DC
 */

if (!defined('BASE_URL')) {
    // Ubah bila folder aplikasi di htdocs berbeda.
    define('BASE_URL', '/proyek_180dc');
}

$DB_HOST = 'localhost';
$DB_PORT = '5432';
$DB_NAME = 'SistemInformasi180DC';
$DB_USER = 'postgres';
$DB_PASS = '';   // XAMPP/PostgreSQL lokal (autentikasi trust). Isi bila memakai password.

$conn = pg_connect("host=$DB_HOST port=$DB_PORT dbname=$DB_NAME user=$DB_USER password=$DB_PASS");

if (!$conn) {
    die('Koneksi basis data gagal: ' . pg_last_error());
}

// Selalu mulai sesi untuk pesan flash (notifikasi hasil operasi).
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

if (!function_exists('h')) {
    /** Escape output agar aman dari XSS. */
    function h($s)
    {
        return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
    }
}

if (!function_exists('ambil_flash')) {
    /** Ambil & hapus pesan flash dari sesi. */
    function ambil_flash()
    {
        if (!empty($_SESSION['flash'])) {
            $f = $_SESSION['flash'];
            unset($_SESSION['flash']);
            return $f;
        }
        return null;
    }
}
