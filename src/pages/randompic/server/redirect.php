<?php
// Shared redirect handler for the physical endpoint directories.
declare(strict_types=1);

header('Cache-Control: no-store, no-cache, must-revalidate');
header('Pragma: no-cache');
header('X-Content-Type-Options: nosniff');

$method = $_SERVER['REQUEST_METHOD'] ?? '';
if ($method !== 'GET' && $method !== 'HEAD') {
    http_response_code(405);
    header('Allow: GET, HEAD');
    exit('Method not allowed.');
}

$endpoint = defined('RANDOMPIC_ENDPOINT') ? RANDOMPIC_ENDPOINT : '';
$config = require __DIR__ . '/config.php';
if (!is_array($config) || !isset($config['routes'][$endpoint]) || !is_array($config['routes'][$endpoint])) {
    http_response_code(404);
    exit('Unknown RandomPIC endpoint.');
}

$route = $config['routes'][$endpoint];
$minimum = filter_var($route['min'] ?? null, FILTER_VALIDATE_INT);
$maximum = filter_var($route['max'] ?? null, FILTER_VALIDATE_INT);
$extension = $route['extension'] ?? '';
$targetOrigin = $config['target_origin'] ?? '';
$originParts = is_string($targetOrigin) ? parse_url($targetOrigin) : false;
if (
    $minimum === false || $maximum === false || $minimum < 0 || $maximum < $minimum
    || $maximum > 2147483647
    || !is_string($extension) || !preg_match('/^[a-zA-Z0-9]{1,10}$/', $extension)
    || !is_array($originParts)
    || !in_array($originParts['scheme'] ?? '', ['http', 'https'], true)
    || empty($originParts['host'])
    || isset($originParts['user']) || isset($originParts['pass'])
) {
    http_response_code(500);
    exit('RandomPIC server configuration is invalid.');
}

$directory = $route['directory'] ?? '';
if (!is_string($directory) || !preg_match('~^[a-zA-Z0-9_-]+(?:/[a-zA-Z0-9_-]+)*$~', $directory)) {
    http_response_code(500);
    exit('RandomPIC destination path is invalid.');
}

try {
    $number = random_int($minimum, $maximum);
} catch (Throwable $error) {
    http_response_code(500);
    exit('Unable to select a random image.');
}
$origin = rtrim($targetOrigin, '/');
$destination = $origin . '/' . trim($directory, '/') . '/' . $number . '.' . strtolower($extension);
header('Location: ' . $destination, true, 302);
exit;
