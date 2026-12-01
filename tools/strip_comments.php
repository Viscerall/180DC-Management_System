<?php
/**
 * Hapus komentar dari source code (PHP token-aware + CSS + HTML comment).
 * Pemakaian: php tools/strip_comments.php <root-dir> [<root-dir> ...]
 */
$roots = array_slice($argv, 1);
if (!$roots) { fwrite(STDERR, "butuh minimal satu direktori\n"); exit(1); }

function bersih_inline_html(string $s): string
{
    // komentar HTML
    $s = preg_replace('/<!--(?!\[if).*?-->/s', '', $s);
    // komentar CSS & JS di dalam blok <style>/<script>
    $s = preg_replace_callback('#(<(style|script)\b[^>]*>)(.*?)(</\2>)#is', function ($m) {
        $isi = preg_replace('#/\*.*?\*/#s', '', $m[3]);
        $baris = [];
        foreach (preg_split('/\r?\n/', $isi) as $b) {
            if (preg_match('#^\s*//#', $b)) { continue; }
            $baris[] = $b;
        }
        return $m[1] . implode("\n", $baris) . $m[4];
    }, $s);
    return $s;
}

function hapus_komentar_php(string $src): string
{
    $out = '';
    foreach (token_get_all($src) as $t) {
        if (is_array($t)) {
            if ($t[0] === T_COMMENT || $t[0] === T_DOC_COMMENT) {
                $out .= (strpos($t[1], "\n") !== false) ? "\n" : ' ';
                continue;
            }
            if ($t[0] === T_INLINE_HTML) { $out .= bersih_inline_html($t[1]); continue; }
            $out .= $t[1];
        } else {
            $out .= $t;
        }
    }
    return $out;
}

function hapus_komentar_css(string $src): string
{
    return preg_replace('#/\*.*?\*/#s', '', $src);
}

function rapikan(string $src): string
{
    $src = preg_replace('/[ \t]+$/m', '', $src);   // spasi di akhir baris
    $src = preg_replace('/\n{3,}/', "\n\n", $src); // baris kosong beruntun
    $src = preg_replace('/\n+$/', "\n", $src);     // akhir file
    return $src;
}

$berubah = 0;
foreach ($roots as $root) {
    $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root, FilesystemIterator::SKIP_DOTS));
    foreach ($it as $file) {
        if (!$file->isFile()) continue;
        $path = str_replace('\\', '/', $file->getPathname());
        if (strpos($path, '/.git/') !== false) continue;
        $ext = strtolower($file->getExtension());
        if (!in_array($ext, ['php', 'css', 'js'], true)) continue;

        $asli = file_get_contents($path);
        $baru = $ext === 'php' ? hapus_komentar_php($asli) : hapus_komentar_css($asli);
        $baru = rapikan($baru);

        if ($baru !== $asli) {
            file_put_contents($path, $baru);
            $berubah++;
            printf("%-55s -%d baris\n", str_replace($root . '/', '', $path),
                substr_count($asli, "\n") - substr_count($baru, "\n"));
        }
    }
}
echo "file diubah: $berubah\n";