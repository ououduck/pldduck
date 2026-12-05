export interface Env {
  SHORT_LINK_PREFIX?: string;
}

const ENGINES = {
  google: {
    name: 'Google',
    logo: 'G',
    logoUrl: 'https://img.pldduck.com/20261205174858668.png',
    color: '#4285f4',
    url: 'https://www.google.com/search?q=',
  },
  bing: {
    name: 'Bing',
    logo: 'b',
    logoUrl: 'https://img.pldduck.com/20261205175018649.png',
    color: '#008373',
    url: 'https://www.bing.com/search?q=',
  },
  baidu: {
    name: '百度',
    logo: 'B',
    logoUrl: 'https://img.pldduck.com/20261205175056289.png',
    color: '#2932e1',
    url: 'https://www.baidu.com/s?wd=',
  },
  duckduckgo: {
    name: 'DuckDuckGo',
    logo: 'D',
    logoUrl: 'https://img.pldduck.com/20261205175133066.png',
    color: '#de5833',
    url: 'https://duckduckgo.com/?q=',
  },
  yahoo: {
    name: 'Yahoo',
    logo: 'y!',
    logoUrl: 'https://img.pldduck.com/20261205175229404.png',
    color: '#6001d2',
    url: 'https://search.yahoo.com/search?p=',
  },
} as const;

type EngineId = keyof typeof ENGINES;
const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);
const normalizePrefix = (prefix = '/go') => `/${prefix.split('/').filter(Boolean).join('/')}`;

const renderSearchPage = (query: string, engineId: EngineId): Response => {
  const engine = ENGINES[engineId];
  const targetUrl = `${engine.url}${encodeURIComponent(query)}`;
  const steps = Math.max(1, Math.min(40, Array.from(query).length));
  const safeQuery = escapeHtml(query);
  const safeName = escapeHtml(engine.name);
  const safeLogoUrl = escapeHtml(engine.logoUrl);
  const safeTarget = escapeHtml(targetUrl);
  const buttonLabel = `点击搜索${engine.name}`;
  const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><title>我帮你搜一下…</title><style>
:root{color-scheme:dark;--ink:#fafafa;--muted:#a3a3a3;--line:#262626;--surface:#141414;--brand:${engine.color}}*{box-sizing:border-box}body{margin:0;min-height:100svh;display:grid;place-items:center;padding:24px;background:linear-gradient(rgba(0,0,0,.78),rgba(0,0,0,.78)),url("https://randompic.pldduck.com/ecy-h") center/cover fixed;color:var(--ink);font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}main{width:min(100%,560px);text-align:center}.mark{display:grid;place-items:center;width:52px;height:52px;margin:0 auto 24px;overflow:hidden;border:1px solid var(--line);border-radius:14px;background:var(--surface);animation:enter .45s cubic-bezier(.23,1,.32,1) both}.engine-logo{width:100%;height:100%;padding:4px;object-fit:contain}.provider-logo{width:32px;height:28px;flex:none;object-fit:contain}.button-logo{width:20px;height:20px;object-fit:contain}h1{font-size:clamp(24px,6vw,34px);letter-spacing:-.04em;line-height:1.15;margin:0 0 10px}p{color:var(--muted);margin:0 0 26px}.search{display:flex;align-items:center;gap:12px;min-height:58px;padding:0 18px;border:1px solid var(--line);border-radius:999px;background:var(--surface);box-shadow:none;text-align:left;animation:enter .45s .1s cubic-bezier(.23,1,.32,1) both}.brand{color:var(--ink);font-weight:700}.brand-logo{display:grid;place-items:center;width:30px;height:30px;border:1px solid var(--line);border-radius:9px;background:#0a0a0a;font-size:14px;font-weight:800;letter-spacing:-.04em}.query{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;flex:1;color:#f4f4f5;clip-path:inset(0 100% 0 0);animation:type 1.3s steps(${steps},end) .2s forwards}.cursor{display:inline-block;width:2px;height:1.1em;background:var(--brand);vertical-align:-.2em;animation:blink .8s steps(2,start) infinite}.bing .query{animation:softType 1.2s steps(${steps},end) .2s forwards}.baidu .query{animation:slideType .9s cubic-bezier(.23,1,.32,1) .2s both}.duckduckgo .query{animation:scaleType 1.15s cubic-bezier(.23,1,.32,1) .2s both}.progress{height:3px;margin:28px auto 0;max-width:200px;border-radius:9px;background:var(--line);overflow:hidden}.progress:after{content:"";display:block;height:100%;background:#fafafa;transform-origin:left;transform:scaleX(0);animation:fill 1.8s linear both}.search-button{display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:48px;margin-top:26px;padding:0 24px;border:0;border-radius:999px;background:#fafafa;color:#0a0a0a;text-decoration:none;font-weight:700;box-shadow:none;opacity:.5;pointer-events:none;filter:saturate(.7);transition:transform 150ms cubic-bezier(.23,1,.32,1),filter 150ms ease,opacity 150ms ease;animation:enter .35s .4s both}.search-button.ready{opacity:1;pointer-events:auto;filter:none}.search-button:hover{filter:brightness(.94)}.search-button:active{transform:scale(.97)}.search-button:focus-visible{outline:3px solid #fafafa;outline-offset:4px}.foot{font-size:12px;margin-top:18px}@keyframes type{to{clip-path:inset(0 0 0 0)}}@keyframes softType{from{clip-path:inset(0 100% 0 0);filter:blur(2px)}to{clip-path:inset(0 0 0 0);filter:blur(0)}}@keyframes slideType{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}@keyframes scaleType{from{clip-path:inset(0 100% 0 0);transform:scale(.97)}to{clip-path:inset(0 0 0 0);transform:scale(1)}}@keyframes enter{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}@keyframes blink{to{visibility:hidden}}@keyframes fill{to{transform:scaleX(1)}}@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important}.cursor{display:none}}
</style></head><body class="${engineId}"><main><div class="mark" aria-hidden="true"><img class="engine-logo" src="${safeLogoUrl}" alt=""></div><h1>让我帮你使用${safeName}搜索</h1><div class="search" role="group" aria-label="搜索内容预览"><img class="provider-logo" src="${safeLogoUrl}" alt="" aria-hidden="true"><span class="brand">${safeName}</span><span class="query">${safeQuery}<i class="cursor" aria-hidden="true"></i></span></div><div class="progress" aria-hidden="true"></div><a class="search-button" id="search-button" href="${safeTarget}" aria-disabled="true" tabindex="-1" aria-label="${buttonLabel}"><img class="button-logo" src="${safeLogoUrl}" alt="" aria-hidden="true">点击搜索</a><p class="foot">搜索引导由「我帮你搜」生成 · 灵感来自 <a href="https://zh.lmgtfy.com/">LMGTFY</a></p><noscript><p><a href="${safeTarget}">继续前往搜索结果</a></p></noscript></main><script>const input=document.querySelector('.query');const button=document.querySelector('#search-button');const enable=()=>{button.classList.add('ready');button.removeAttribute('aria-disabled');button.removeAttribute('tabindex')};if(matchMedia('(prefers-reduced-motion: reduce)').matches){enable()}else{input.addEventListener('animationend',enable,{once:true})}</script></body></html>`;
  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    },
  });
};

const handleRequest = (request: Request, env: Env): Response => {
  const url = new URL(request.url);
  const prefix = normalizePrefix(env.SHORT_LINK_PREFIX);
  const routePath = prefix || '/';
  if (url.pathname !== routePath && url.pathname !== `${routePath}/`) return new Response('Not found', { status: 404 });
  if (request.method !== 'GET') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET' } });
  }
  const engine = url.searchParams.get('engine');
  const query = url.searchParams.get('q')?.trim() ?? '';
  if (!engine || !Object.hasOwn(ENGINES, engine) || !query || Array.from(query).length > 300) {
    return new Response('请提供有效的 engine 和 q 参数（问题最多 300 个字符）。', {
      status: 400,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
  return renderSearchPage(query, engine as EngineId);
};

export default {
  fetch(request: Request, env: Env): Promise<Response> {
    try {
      return Promise.resolve(handleRequest(request, env));
    } catch (error) {
      console.error('search-nudge worker request failed', error instanceof Error ? error.name : 'unknown');
      return Promise.resolve(new Response('服务暂时不可用，请稍后重试。', { status: 500 }));
    }
  },
};
