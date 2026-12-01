<?php
/*
 * Reads the /projects folders and returns every project as JSON for the website.
 *
 *   projects/<category>/<project-folder>/cover.jpg   (optional - card image)
 *                                       /01.jpg 02.jpg ...   (project images, in order)
 *                                       /info.txt            (optional - line 1 = title, rest = description)
 *
 * Nothing here needs editing: add a folder = new project, delete a folder = project removed.
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-cache, must-revalidate');

$base = dirname(__DIR__) . '/projects';

/* folder name => [filter id used by the site, label shown on cards] */
$categories = array(
    'branding'       => array('branding',    'Branding'),
    'graphic-design' => array('graphic',     'Graphic Design'),
    'packaging'      => array('packaging',   'Packaging'),
    'social-media'   => array('socialmedia', 'Social Media'),
    'web-app'        => array('webapp',      'Web & App'),
    'video'          => array('video',       'Video'),
);
$imageExts = array('jpg', 'jpeg', 'png', 'webp', 'gif', 'avif');

function url_path($rel) {
    return implode('/', array_map('rawurlencode', explode('/', $rel)));
}

function pretty_title($folder) {
    $t = preg_replace('/^\d+[\s._-]+/', '', $folder);
    $t = trim(preg_replace('/[-_]+/', ' ', $t));
    if ($t === '') { $t = $folder; }
    return function_exists('mb_convert_case') ? mb_convert_case($t, MB_CASE_TITLE, 'UTF-8') : ucwords($t);
}

$found = array();

foreach ($categories as $folder => $meta) {
    $catDir = $base . '/' . $folder;
    if (!is_dir($catDir)) { continue; }
    $names = scandir($catDir);
    if (!is_array($names)) { continue; }

    foreach ($names as $name) {
        if ($name === '' || $name[0] === '.' || $name[0] === '_') { continue; }
        $dir = $catDir . '/' . $name;
        if (!is_dir($dir)) { continue; }

        $files = scandir($dir);
        if (!is_array($files)) { continue; }
        natcasesort($files);

        $cover = null;
        $images = array();
        foreach ($files as $f) {
            if (!is_file($dir . '/' . $f)) { continue; }
            $ext = strtolower(pathinfo($f, PATHINFO_EXTENSION));
            if (!in_array($ext, $imageExts, true)) { continue; }
            if (strtolower(pathinfo($f, PATHINFO_FILENAME)) === 'cover') { $cover = $f; continue; }
            $images[] = $f;
        }
        if (!$images && !$cover) { continue; }          /* empty folder: skip */
        if (!$images) { $images[] = $cover; }            /* only a cover: it is the single image */
        $coverFile = $cover ? $cover : $images[0];

        /* card shape follows the cover's real proportions (kept within a sane range) */
        $ar = '4/5';
        $size = @getimagesize($dir . '/' . $coverFile);
        if ($size && $size[0] > 0 && $size[1] > 0) {
            $ratio = max(0.5, min(1.8, $size[0] / $size[1]));
            $ar = round($ratio * 1000) . '/1000';
        }

        $title = pretty_title($name);
        $desc = '';
        $infoFile = $dir . '/info.txt';
        if (is_file($infoFile)) {
            $txt = (string) file_get_contents($infoFile);
            $txt = preg_replace('/^\xEF\xBB\xBF/', '', $txt);
            $lines = preg_split('/\r\n|\r|\n/', trim($txt));
            if (is_array($lines) && count($lines)) {
                $first = trim(array_shift($lines));
                if ($first !== '') { $title = $first; }
                $rest = array();
                foreach ($lines as $l) { $l = trim($l); if ($l !== '') { $rest[] = $l; } }
                $desc = implode(' ', $rest);
            }
        }

        $rel = 'projects/' . $folder . '/' . $name;
        $gallery = array();
        foreach ($images as $f) { $gallery[] = array('src' => url_path($rel . '/' . $f)); }

        $found[] = array(
            '_sort'    => $name,
            'title'    => $title,
            'category' => $meta[0],
            'catLabel' => $meta[1],
            'desc'     => $desc,
            'ar'       => $ar,
            'cover'    => url_path($rel . '/' . $coverFile),
            'gallery'  => $gallery,
        );
    }
}

/* order on the site = folder name order (put 01-, 02- ... in front to control it) */
usort($found, function ($a, $b) { return strnatcasecmp($a['_sort'], $b['_sort']); });
foreach ($found as $i => $p) { unset($found[$i]['_sort']); }

$flags = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES;
if (defined('JSON_INVALID_UTF8_SUBSTITUTE')) { $flags |= JSON_INVALID_UTF8_SUBSTITUTE; }
echo json_encode(array_values($found), $flags);
