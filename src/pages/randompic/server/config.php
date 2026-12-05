<?php
/**
 * RandomPIC destinations. Upload this directory to the PHP API virtual-host document root.
 * Edit target_origin, image directories, ranges, and extensions to match your image host.
 */
return [
    'target_origin' => 'https://example2.com',
    'routes' => [
        // Automatic device detection: desktop gets ecy-h, mobile gets ecy-y by default.
        // Rename either target directory here if your image host uses different names.
        'ecy-' => [
            'mode' => 'auto',
            'desktop_directory' => 'ecy-h',
            'mobile_directory' => 'ecy-y',
            'min' => 1,
            'max' => 100,
            'extension' => 'webp',
        ],
        'ecy-h' => [
            'mode' => 'auto',
            'desktop_directory' => 'ecy-h',
            'mobile_directory' => 'ecy-y',
            'min' => 1,
            'max' => 100,
            'extension' => 'webp',
        ],
        // Explicit phone route; mobile_directory is configurable above/in this entry.
        'ecy-v' => [
            'mode' => 'fixed',
            'directory' => 'ecy-y',
            'min' => 1,
            'max' => 100,
            'extension' => 'webp',
        ],
        'fj' => [
            'mode' => 'fixed',
            'directory' => 'fj',
            'min' => 1,
            'max' => 100,
            'extension' => 'jpg',
        ],
        'ys' => [
            'mode' => 'fixed',
            'directory' => 'ys',
            'min' => 1,
            'max' => 100,
            'extension' => 'webp',
        ],
    ],
];
