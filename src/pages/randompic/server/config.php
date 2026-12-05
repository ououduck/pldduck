<?php
/**
 * RandomPIC destinations. Upload this directory to the PHP API virtual-host document root.
 * Edit target_origin, image directories, ranges, and extensions to match your image host.
 */
return [
    'target_origin' => 'https://randompic-eo.pldduck.com',
    'routes' => [
        // Separate, explicit endpoints for desktop and mobile clients.
        'ecy' => [
            'directory' => 'ecy-h',
            'min' => 1,
            'max' => 100,
            'extension' => 'webp',
        ],
        'ecy-h' => [
            'directory' => 'ecy-h',
            'min' => 1,
            'max' => 100,
            'extension' => 'webp',
        ],
        'ecy-v' => [
            'directory' => 'ecy-v',
            'min' => 1,
            'max' => 100,
            'extension' => 'webp',
        ],
        'fj' => [
            'directory' => 'fj',
            'min' => 1,
            'max' => 100,
            'extension' => 'jpg',
        ],
        'ys' => [
            'directory' => 'ys',
            'min' => 1,
            'max' => 100,
            'extension' => 'webp',
        ],
    ],
];
