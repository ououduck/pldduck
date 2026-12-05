<?php
declare(strict_types=1);

const SEARCH_ENGINES = [
    'google' => [
        'name' => 'Google',
        'logo' => 'https://img.pldduck.com/20261205174858668.png',
        'color' => '#4285f4',
        'url' => 'https://www.google.com/search?q=',
    ],
    'bing' => [
        'name' => 'Bing',
        'logo' => 'https://img.pldduck.com/20261205175018649.png',
        'color' => '#008373',
        'url' => 'https://www.bing.com/search?q=',
    ],
    'baidu' => [
        'name' => '百度',
        'logo' => 'https://img.pldduck.com/20261205175056289.png',
        'color' => '#2932e1',
        'url' => 'https://www.baidu.com/s?wd=',
    ],
    'duckduckgo' => [
        'name' => 'DuckDuckGo',
        'logo' => 'https://img.pldduck.com/20261205175133066.png',
        'color' => '#de5833',
        'url' => 'https://duckduckgo.com/?q=',
    ],
    'yahoo' => [
        'name' => 'Yahoo',
        'logo' => 'https://img.pldduck.com/20261205175229404.png',
        'color' => '#6001d2',
        'url' => 'https://search.yahoo.com/search?p=',
    ],
];

header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('Cache-Control: no-store');

$engineId = $_GET['engine'] ?? '';
$queryValue = $_GET['q'] ?? '';
if (
    $_SERVER['REQUEST_METHOD'] !== 'GET'
    || !is_string($engineId)
    || !isset(SEARCH_ENGINES[$engineId])
    || !is_string($queryValue)
) {
    http_response_code($_SERVER['REQUEST_METHOD'] === 'GET' ? 400 : 405);
    header('Content-Type: text/plain; charset=utf-8');
    exit($_SERVER['REQUEST_METHOD'] === 'GET' ? '请提供有效的 engine 和 q 参数。' : 'Method not allowed.');
}

$query = trim($queryValue);
$characterCount = preg_match_all('/./us', $query, $characters);
if ($query === '' || $characterCount === false || $characterCount > 300) {
    http_response_code(400);
    header('Content-Type: text/plain; charset=utf-8');
    exit('搜索内容不能为空且不能超过 300 个字符。');
}

$engine = SEARCH_ENGINES[$engineId];
$targetUrl = $engine['url'] . rawurlencode($query);
$steps = max(1, min(40, $characterCount));
$safeName = htmlspecialchars($engine['name'], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$safeLogo = htmlspecialchars($engine['logo'], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$safeColor = htmlspecialchars($engine['color'], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$safeQuery = htmlspecialchars($query, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$safeTarget = htmlspecialchars($targetUrl, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$safeEngineId = htmlspecialchars($engineId, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$buttonLabel = htmlspecialchars('点击搜索' . $engine['name'], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
header('Content-Type: text/html; charset=utf-8');
?>
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <meta name="referrer" content="no-referrer">
  <title>我帮你搜一下…</title>
  <style>
    :root{color-scheme:dark;--ink:#fafafa;--muted:#a3a3a3;--line:#262626;--surface:#141414;--brand:<?= $safeColor ?>}
    *{box-sizing:border-box}
    body{margin:0;min-height:100svh;display:grid;place-items:center;padding:24px;background:linear-gradient(rgba(0,0,0,.78),rgba(0,0,0,.78)),url("https://randompic.pldduck.com/ecy-h") center/cover fixed;color:var(--ink);font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}
    main{width:min(100%,560px);text-align:center}
    .mark{display:grid;place-items:center;width:52px;height:52px;margin:0 auto 24px;overflow:hidden;border:1px solid var(--line);border-radius:14px;background:var(--surface);animation:enter .45s cubic-bezier(.23,1,.32,1) both}
    .engine-logo{width:100%;height:100%;padding:4px;object-fit:contain}
    .provider-logo{width:32px;height:28px;flex:none;object-fit:contain}
    .button-logo{width:20px;height:20px;object-fit:contain}
    h1{font-size:clamp(24px,6vw,34px);letter-spacing:-.04em;line-height:1.15;margin:0 0 10px}
    p{color:var(--muted);margin:0 0 26px}
    .search{display:flex;align-items:center;gap:12px;min-height:58px;padding:0 18px;border:1px solid var(--line);border-radius:999px;background:var(--surface);box-shadow:none;text-align:left;animation:enter .45s .1s cubic-bezier(.23,1,.32,1) both}
    .brand{color:var(--ink);font-weight:700}
    .query{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;flex:1;color:#f4f4f5;clip-path:inset(0 100% 0 0);animation:type 1.3s steps(<?= $steps ?>,end) .2s forwards}
    .cursor{display:inline-block;width:2px;height:1.1em;background:var(--brand);vertical-align:-.2em;animation:blink .8s steps(2,start) infinite}
    body.bing .query{animation:softType 1.2s steps(<?= $steps ?>,end) .2s forwards}
    body.baidu .query{animation:slideType .9s cubic-bezier(.23,1,.32,1) .2s both}
    body.duckduckgo .query{animation:scaleType 1.15s cubic-bezier(.23,1,.32,1) .2s both}
    .progress{height:3px;margin:28px auto 0;max-width:200px;border-radius:9px;background:var(--line);overflow:hidden}
    .progress:after{content:"";display:block;height:100%;background:#fafafa;transform-origin:left;transform:scaleX(0);animation:fill 1.8s linear both}
    .search-button{display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:48px;margin-top:26px;padding:0 24px;border:0;border-radius:999px;background:#fafafa;color:#0a0a0a;text-decoration:none;font-weight:700;box-shadow:none;opacity:.5;pointer-events:none;filter:saturate(.7);transition:transform 150ms cubic-bezier(.23,1,.32,1),filter 150ms ease,opacity 150ms ease;animation:enter .35s .4s both}
    .search-button.ready{opacity:1;pointer-events:auto;filter:none}
    .search-button:hover{filter:brightness(.94)}
    .search-button:active{transform:scale(.97)}
    .search-button:focus-visible{outline:3px solid #fafafa;outline-offset:4px}
    .foot{font-size:12px;margin-top:18px}
    @keyframes type{to{clip-path:inset(0 0 0 0)}}
    @keyframes softType{from{clip-path:inset(0 100% 0 0);filter:blur(2px)}to{clip-path:inset(0 0 0 0);filter:blur(0)}}
    @keyframes slideType{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
    @keyframes scaleType{from{clip-path:inset(0 100% 0 0);transform:scale(.97)}to{clip-path:inset(0 0 0 0);transform:scale(1)}}
    @keyframes enter{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
    @keyframes blink{to{visibility:hidden}}
    @keyframes fill{to{transform:scaleX(1)}}
    @media(prefers-reduced-motion:reduce){*,*:before,*:after{animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important}.cursor{display:none}}
  </style>
</head>
<body class="<?= $safeEngineId ?>">
  <main>
    <div class="mark" aria-hidden="true"><img class="engine-logo" src="<?= $safeLogo ?>" alt=""></div>
    <h1>让我帮你使用<?= $safeName ?>搜索</h1>
    <div class="search" role="group" aria-label="搜索内容预览">
      <img class="provider-logo" src="<?= $safeLogo ?>" alt="" aria-hidden="true">
      <span class="brand"><?= $safeName ?></span>
      <span class="query"><?= $safeQuery ?><i class="cursor" aria-hidden="true"></i></span>
    </div>
    <div class="progress" aria-hidden="true"></div>
    <a class="search-button" id="search-button" href="<?= $safeTarget ?>" aria-disabled="true" tabindex="-1" aria-label="<?= $buttonLabel ?>"><img class="button-logo" src="<?= $safeLogo ?>" alt="" aria-hidden="true">点击搜索</a>
    <p class="foot">搜索引导由「我帮你搜」生成 · 灵感来自 <a href="https://zh.lmgtfy.com/">LMGTFY</a></p>
    <noscript><p><a href="<?= $safeTarget ?>">继续前往搜索结果</a></p></noscript>
  </main>
  <script>
    const input=document.querySelector('.query');
    const button=document.querySelector('#search-button');
    const enable=()=>{button.classList.add('ready');button.removeAttribute('aria-disabled');button.removeAttribute('tabindex')};
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){enable()}else{input.addEventListener('animationend',enable,{once:true})}
  </script>
</body>
</html>
