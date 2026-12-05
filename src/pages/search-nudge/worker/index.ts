interface D1Statement {
  bind(...values: Array<string | number | null>): D1Statement;
  run(): Promise<unknown>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
}

interface D1Binding {
  prepare(query: string): D1Statement;
}

export interface Env {
  DB: D1Binding;
  SHORT_LINK_PREFIX?: string;
}

const ENGINES = {
  google: { name: 'Google', color: '#4285f4', url: 'https://www.google.com/search?q=' },
  bing: { name: 'Bing', color: '#008373', url: 'https://www.bing.com/search?q=' },
  baidu: { name: '百度', color: '#2932e1', url: 'https://www.baidu.com/s?wd=' },
  duckduckgo: { name: 'DuckDuckGo', color: '#de5833', url: 'https://duckduckgo.com/?q=' },
} as const;

type EngineId = keyof typeof ENGINES;
const SLUG_PATTERN = /^[a-z0-9]{6}$/;
const jsonHeaders = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...jsonHeaders, ...corsHeaders } });
const normalizePrefix = (prefix = '/go') => `/${prefix.split('/').filter(Boolean).join('/')}`;

const readJsonBody = async (request: Request, maxBytes: number): Promise<{ value?: unknown; tooLarge?: boolean }> => {
  const reader = request.body?.getReader();
  if (!reader) return { value: null };
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return { tooLarge: true };
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return { value: JSON.parse(new TextDecoder().decode(bytes)) as unknown };
  } catch {
    return {};
  }
};

const createMapping = async (request: Request, env: Env): Promise<Response> => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders });
  if (request.method !== 'POST') return json({ ok: false, error: '仅支持 POST。' }, 405);
  const contentLength = Number(request.headers.get('Content-Length') ?? 0);
  if (contentLength > 8192) return json({ ok: false, error: '请求内容过大。' }, 413);
  const parsed = await readJsonBody(request, 8192);
  if (parsed.tooLarge) return json({ ok: false, error: '请求内容过大。' }, 413);
  const payload = parsed.value;
  if (payload === undefined) return json({ ok: false, error: '请求内容必须是有效 JSON。' }, 400);
  if (!payload || typeof payload !== 'object') return json({ ok: false, error: '请求内容无效。' }, 400);
  const value = payload as Record<string, unknown>;
  const { slug, query, engine } = value;
  if (
    typeof slug !== 'string' ||
    !SLUG_PATTERN.test(slug) ||
    typeof query !== 'string' ||
    !query.trim() ||
    Array.from(query.trim()).length > 300 ||
    typeof engine !== 'string' ||
    !Object.hasOwn(ENGINES, engine)
  ) {
    return json({ ok: false, error: '短码、问题或搜索引擎无效。' }, 400);
  }
  try {
    await env.DB.prepare('INSERT INTO links (slug, query, engine, created_at) VALUES (?, ?, ?, ?)')
      .bind(slug, query.trim(), engine, new Date().toISOString())
      .run();
    return json({ ok: true }, 201);
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    if (/unique|constraint/i.test(message)) return json({ ok: false, error: '短码冲突，请重新生成。' }, 409);
    return json({ ok: false, error: '短链暂时无法保存，请稍后重试。' }, 500);
  }
};

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);

const renderRedirect = (query: string, engineId: string) => {
  const safeEngineId: EngineId = Object.hasOwn(ENGINES, engineId) ? (engineId as EngineId) : 'google';
  const engine = ENGINES[safeEngineId];
  const encodedQuery = encodeURIComponent(query);
  const targetUrl = `${engine.url}${encodedQuery}`;
  const steps = Math.max(1, Math.min(40, Array.from(query).length));
  const safeQuery = escapeHtml(query);
  const safeName = escapeHtml(engine.name);
  const safeTarget = escapeHtml(targetUrl);
  const buttonLabel = `点击搜索${engine.name}`;
  const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><title>我帮你搜一下…</title><style>
:root{color-scheme:light;--ink:#202124;--muted:#6b7280;--line:#e5e7eb;--brand:${engine.color}}*{box-sizing:border-box}body{margin:0;min-height:100svh;display:grid;place-items:center;padding:24px;background:#f8fafc;color:var(--ink);font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}main{width:min(100%,560px);text-align:center}.mark{display:grid;place-items:center;width:48px;height:48px;margin:0 auto 24px;border-radius:16px;background:#e8f0fe;color:var(--brand);animation:enter .45s cubic-bezier(.23,1,.32,1) both}h1{font-size:clamp(24px,6vw,34px);letter-spacing:-.04em;line-height:1.15;margin:0 0 10px}p{color:var(--muted);margin:0 0 26px}.search{display:flex;align-items:center;gap:12px;min-height:58px;padding:0 18px;border:1px solid var(--line);border-radius:999px;background:#fff;box-shadow:0 4px 20px #0000000b;text-align:left;animation:enter .45s .1s cubic-bezier(.23,1,.32,1) both}.brand{color:var(--brand);font-weight:700}.query{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;flex:1;color:#4b5563;clip-path:inset(0 100% 0 0);animation:type 1.3s steps(${steps},end) .2s forwards}.cursor{display:inline-block;width:2px;height:1.1em;background:var(--brand);vertical-align:-.2em;animation:blink .8s steps(2,start) infinite}.bing .query{animation:softType 1.2s steps(${steps},end) .2s forwards}.baidu .query{animation:slideType .9s cubic-bezier(.23,1,.32,1) .2s both}.duckduckgo .query{animation:scaleType 1.15s cubic-bezier(.23,1,.32,1) .2s both}.progress{height:3px;margin:28px auto 0;max-width:200px;border-radius:9px;background:#e5e7eb;overflow:hidden}.progress:after{content:"";display:block;height:100%;background:var(--brand);transform-origin:left;transform:scaleX(0);animation:fill 1.8s linear both}.search-button{display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:48px;margin-top:26px;padding:0 24px;border:0;border-radius:999px;background:var(--brand);color:white;text-decoration:none;font-weight:700;box-shadow:0 5px 14px #0002;opacity:.5;pointer-events:none;filter:saturate(.7);transition:transform 150ms cubic-bezier(.23,1,.32,1),filter 150ms ease,opacity 150ms ease;animation:enter .35s .4s both}.search-button.ready{opacity:1;pointer-events:auto;filter:none}.search-button:hover{filter:brightness(.94)}.search-button:active{transform:scale(.97)}.search-button:focus-visible{outline:3px solid var(--brand);outline-offset:4px}.foot{font-size:12px;margin-top:18px}@keyframes type{to{clip-path:inset(0 0 0 0)}}@keyframes softType{from{clip-path:inset(0 100% 0 0);filter:blur(2px)}to{clip-path:inset(0 0 0 0);filter:blur(0)}}@keyframes slideType{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}@keyframes scaleType{from{clip-path:inset(0 100% 0 0);transform:scale(.97)}to{clip-path:inset(0 0 0 0);transform:scale(1)}}@keyframes enter{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}@keyframes blink{to{visibility:hidden}}@keyframes fill{to{transform:scaleX(1)}}@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important}.cursor{display:none}}
</style></head><body class="${safeEngineId}"><main><div class="mark" aria-hidden="true">⌕</div><h1>让我帮你用 ${safeName} 搜索</h1><p>搜索引导动画结束后，点击按钮才会前往结果。</p><div class="search" role="group" aria-label="搜索内容预览"><span class="brand">${safeName}</span><span class="query">${safeQuery}<i class="cursor" aria-hidden="true"></i></span></div><div class="progress" aria-hidden="true"></div><a class="search-button" id="search-button" href="${safeTarget}" aria-disabled="true" tabindex="-1" aria-label="${buttonLabel}">⌕&nbsp; 点击搜索</a><p class="foot">搜索引导由「我帮你搜」生成 · 灵感来自 <a href="https://zh.lmgtfy.com/">LMGTFY</a></p><noscript><p><a href="${safeTarget}">继续前往搜索结果</a></p></noscript></main><script>const input=document.querySelector('.query');const button=document.querySelector('#search-button');const enable=()=>{button.classList.add('ready');button.removeAttribute('aria-disabled');button.removeAttribute('tabindex')};if(matchMedia('(prefers-reduced-motion: reduce)').matches){enable()}else{input.addEventListener('animationend',enable,{once:true})}</script></body></html>`;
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

const redirect = async (env: Env, pathname: string): Promise<Response> => {
  const prefix = normalizePrefix(env.SHORT_LINK_PREFIX);
  const match = pathname
    .slice(prefix.length)
    .replace(/^\/+/, '')
    .match(/^([a-z0-9]{6})\/?$/);
  if (!match) return new Response('Not found', { status: 404 });
  const row = await env.DB.prepare('SELECT query, engine FROM links WHERE slug = ?').bind(match[1]).first<{
    query: string;
    engine: string;
  }>();
  if (!row)
    return new Response('短链接不存在或已失效。', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  return renderRedirect(row.query, row.engine);
};

const fetchHandler = async (request: Request, env: Env): Promise<Response> => {
  const url = new URL(request.url);
  if (url.pathname === '/api/create') return createMapping(request, env);
  if (url.pathname === '/api/health') return json({ ok: true });
  const prefix = normalizePrefix(env.SHORT_LINK_PREFIX);
  if (url.pathname.startsWith(`${prefix}/`) || (prefix === '/' && /^\/[a-z0-9]{6}\/?$/.test(url.pathname)))
    return redirect(env, url.pathname);
  return new Response('Not found', { status: 404 });
};

export default {
  fetch(request: Request, env: Env): Promise<Response> {
    return fetchHandler(request, env).catch((error: unknown) => {
      console.error('search-nudge worker request failed', error instanceof Error ? error.name : 'unknown');
      return json({ ok: false, error: '服务暂时不可用，请稍后重试。' }, 500);
    });
  },
};
