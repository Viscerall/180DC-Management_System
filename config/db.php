<?php

if (!defined('BASE_URL')) {

    $rootPath = str_replace('\\', '/', dirname(__DIR__));
    $docRoot = str_replace('\\', '/', rtrim($_SERVER['DOCUMENT_ROOT'] ?? '', '/'));
    $base = ($docRoot !== '' && strpos($rootPath, $docRoot) === 0)
        ? substr($rootPath, strlen($docRoot))
        : '';
    define('BASE_URL', rtrim($base, '/'));
}

if (!function_exists('env_konfig')) {

    function env_konfig($kunci, $default = '')
    {
        $nilai = getenv($kunci);
        if ($nilai === false || $nilai === '') {
            $nilai = $_SERVER[$kunci] ?? $default;
        }
        return $nilai;
    }
}

$dsn = env_konfig('DATABASE_URL');
if ($dsn === '') {
    $dsn = env_konfig('SUPABASE_DB_URL');
}

if ($dsn !== '') {

    $connStr = trim($dsn);
    $part = parse_url($connStr);
    $hostUri = strtolower($part['host'] ?? '');
    $lokal = in_array($hostUri, ['', 'localhost', '127.0.0.1', '::1', '0.0.0.0', 'db'], true);
    if (!$lokal && stripos($connStr, 'sslmode=') === false) {
        $connStr .= (strpos($connStr, '?') === false ? '?' : '&') . 'sslmode=require';
    }
} else {

    $DB_HOST = env_konfig('DB_HOST', 'localhost');
    $DB_PORT = env_konfig('DB_PORT', '5432');
    $DB_NAME = env_konfig('DB_NAME', 'SistemInformasi180DC');
    $DB_USER = env_konfig('DB_USER', 'postgres');
    $DB_PASS = env_konfig('DB_PASS', '');

    $connStr = "host=$DB_HOST port=$DB_PORT dbname=$DB_NAME user=$DB_USER password=$DB_PASS";
    if (!in_array($DB_HOST, ['localhost', '127.0.0.1', '::1'], true)) {
        $connStr .= " sslmode=require";
    }
}

$conn = @pg_connect($connStr);

if (!$conn) {
    http_response_code(500);
    $err = error_get_last();
    die('Koneksi basis data gagal: ' . ($err ? $err['message'] : 'Unknown error'));
}

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

require_once __DIR__ . '/helpers.php';

if (!function_exists('h')) {

    function h($s)
    {
        return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
    }
}

if (!function_exists('ambil_flash')) {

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
