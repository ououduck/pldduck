<?php
/**
 * RandomPIC destinations. Upload this directory to the PHP API virtual-host document root.
 * Edit target_origin, image directories, ranges, and extensions to match your image host.
 */
return [
    'target_origin' => 'https://randompic-eo.pldduck.com',
    'routes' => [
        // Separate, explicit endpoints for desktop and mobile clients.
        'ecy-h' => [
            'directory' => 'ecy-h',
            'min' => 1,
            'max' => 901,
            'extension' => 'webp',
        ],
        'ecy-v' => [
            'directory' => 'ecy-v',
            'min' => 1,
            'max' => 3306,
            'extension' => 'webp',
        ],
        'fj' => [
            'directory' => 'fj',
            'min' => 1,
            'max' => 1243,
            'extension' => 'jpg',
        ],
        'ys' => [
            'directory' => 'ys',
            'min' => 1,
            'max' => 592,
            'extension' => 'webp',
        ],
        'yscos' => [
            'directory' => 'yscos',
            'min' => 1,
            'max' => 169,
            'extension' => 'webp',
        ],
        'jk' => [
            'directory' => 'jk',
            'min' => 1,
            'max' => 382,
            'extension' => 'webp',
        ],
        'hs' => [
            'directory' => 'hs',
            'min' => 1,
            'max' => 572,
            'extension' => 'webp',
        ],
        'bs' => [
            'directory' => 'bs',
            'min' => 1,
            'max' => 968,
            'extension' => 'webp',
        ],
    ],
];
