/**
 * 路由唯一数据源：新增/删除页面只改这里。
 *
 * 消费方（全部从此模块派生，不再各自维护清单）：
 * - src/App.tsx                    路由表与懒加载组件映射
 * - src/utils/preload.ts           悬停预加载的 chunk 键（键集合由测试断言一致）
 * - src/utils/siteUrl.ts           相对 base path 推断标记（BASE_ROUTE_MARKERS）
 * - scripts/ssg.mjs                预渲染静态页与页面级 JSON-LD
 * - scripts/generate-site-data.mjs sitemap-pages.xml 条目
 * - public/sw.js                   离线导航的 SPA 兜底模式（构建期由
 *                                  scripts/lib/sw-version.mjs 注入 ROUTES:BEGIN/END 标记区）
 *
 * 字段约定：
 * - path      react-router 路径（'/'、'/post/:id'、'*'）
 * - segment   URL 首段；'' 表示首页，null 表示通配（不参与任何枚举）
 * - preload   悬停时预加载该页 chunk（仅静态页适用，键须与 preload.ts 一致）
 * - sw        离线导航时允许用应用壳（首页）兜底渲染
 * - ssg       构建期预渲染方式：'static' 单页 / 'static-home' 首页 / 'posts' 逐条 /
 *             'shuoshuo' 分页（每页 SHUOSHUO_PER_PAGE 条，见 config/shuoshuo.mjs）/ 'not-found'
 * - seo       静态页页面级 SEO；title 只写前缀，站点名后缀由 ssg.mjs 用 siteConfig.title 拼接，
 *             缺省表示该页 title/description 完全由页面组件的 Seo 输出
 * - sitemap   进入 sitemap-pages.xml 的条目（文章详情由子 sitemap 负责；说说只有列表页与
 *             分页页，均由本清单收录）
 * - cssEntry  该路由首屏额外依赖的懒加载模块源码路径（Vite manifest 的 src 键）。页面把
 *             首屏用不到的样式拆到独立 CSS 后，由该模块静态 import；ssg.mjs 据此在直访
 *             页面的 head 中预置对应 <link rel="stylesheet">，避免首帧无样式闪烁（FOUC）。
 */

/**
 * @typedef {Object} RouteDef
 * @property {string} path
 * @property {string | null} segment
 * @property {boolean} [preload]
 * @property {boolean} [sw]
 * @property {'static' | 'static-home' | 'posts' | 'shuoshuo' | 'not-found'} [ssg]
 * @property {{ title?: string, description?: string, schemaType: string, schemaFromSeo?: boolean }} [seo]
 * @property {{ changefreq: string, priority: string }} [sitemap]
 * @property {string} [cssEntry]
 */

/** @type {RouteDef[]} */
export const ROUTES = [
  {
    path: '/',
    segment: '',
    sw: true,
    ssg: 'static-home',
    sitemap: { changefreq: 'daily', priority: '1.0' },
  },
  {
    path: '/post/:id',
    segment: 'post',
    sw: true,
    ssg: 'posts',
    cssEntry: 'src/pages/Post.tsx',
  },
  {
    path: '/posts',
    segment: 'posts',
    preload: true,
    sw: true,
    ssg: 'static',
    seo: { schemaType: 'CollectionPage', schemaFromSeo: true },
    sitemap: { changefreq: 'daily', priority: '0.9' },
    cssEntry: 'src/pages/Posts.tsx',
  },
  {
    path: '/posts/:id',
    segment: 'posts',
    sw: true,
  },
  {
    path: '/archive',
    segment: 'archive',
    preload: true,
    sw: true,
    ssg: 'static',
    seo: { schemaType: 'CollectionPage', schemaFromSeo: true },
    sitemap: { changefreq: 'daily', priority: '0.9' },
    cssEntry: 'src/pages/Archive.tsx',
  },
  {
    // 独立标签页已并入 /posts（右侧标签卡片 / 移动端标签弹层）。这里只保留
    // SPA 重定向兜底：不预渲染、不预加载、不进 sitemap，旧 /tags 与 /tags/* 由
    // public/_redirects 301；App.tsx 的 TagsRedirect 会把 ?tag= 转交 /posts?tag=。
    path: '/tags',
    segment: 'tags',
    sw: true,
  },
  {
    path: '/friends',
    segment: 'friends',
    preload: true,
    sw: true,
    ssg: 'static',
    seo: { schemaType: 'CollectionPage', schemaFromSeo: true },
    sitemap: { changefreq: 'weekly', priority: '0.7' },
    cssEntry: 'src/pages/Friends.tsx',
  },
  {
    path: '/shuoshuo',
    segment: 'shuoshuo',
    preload: true,
    sw: true,
    ssg: 'static',
    seo: { schemaType: 'CollectionPage', schemaFromSeo: true },
    sitemap: { changefreq: 'weekly', priority: '0.6' },
    cssEntry: 'src/pages/ShuoShuo.tsx',
  },
  {
    // 说说分页：每 10 篇一个 HTML（/shuoshuo/page/<n>），由 ssg.mjs 按
    // generated/shuoshuo.json 的条数逐页预渲染。逐条独立页已取消（2026-11）。
    path: '/shuoshuo/page/:page',
    segment: 'shuoshuo',
    sw: true,
    ssg: 'shuoshuo',
    cssEntry: 'src/pages/ShuoShuo.tsx',
  },
  {
    path: '/cover',
    segment: 'cover',
    preload: true,
    sw: true,
    ssg: 'static',
    seo: {
      title: '封面生成',
      description:
        '在线免费生成精美博客文章封面图片，支持自定义文字、图标与渐变背景，适配多种社交分享比例，开箱即用无需登录。',
      schemaType: 'WebApplication',
    },
    sitemap: { changefreq: 'monthly', priority: '0.5' },
    cssEntry: 'src/pages/CoverGenerator.tsx',
  },
  {
    path: '/watermark',
    segment: 'watermark',
    preload: true,
    sw: true,
    ssg: 'static',
    seo: {
      title: '水印工具',
      description:
        '在浏览器中免费为图片添加文字水印，支持自定义文字样式、实时预览与本地导出，无需上传文件，保护图片版权。',
      schemaType: 'WebApplication',
    },
    sitemap: { changefreq: 'monthly', priority: '0.5' },
    cssEntry: 'src/pages/Watermark.tsx',
  },
  {
    path: '/search-nudge',
    segment: 'search-nudge',
    preload: true,
    sw: true,
    ssg: 'static',
    seo: {
      title: '我帮你搜',
      description: '当有人问你 @#%**￥%￥ 的问题时，请用我生成链接发给Ta。',
      schemaType: 'WebApplication',
    },
    sitemap: { changefreq: 'monthly', priority: '0.4' },
    cssEntry: 'src/pages/SearchNudge.tsx',
  },
  {
    path: '/randompic',
    segment: 'randompic',
    preload: true,
    sw: true,
    ssg: 'static',
    seo: {
      title: 'RandomPIC API',
      description: '完全免费的随机图API，提供随机二次元图、手机端图片、风景图和原神图接口。',
      schemaType: 'WebApplication',
    },
    sitemap: { changefreq: 'monthly', priority: '0.4' },
    cssEntry: 'src/pages/RandomPic.tsx',
  },
  {
    path: '/search',
    segment: 'search',
    preload: true,
    sw: true,
    ssg: 'static',
    seo: { schemaType: 'WebPage', schemaFromSeo: true },
    sitemap: { changefreq: 'monthly', priority: '0.5' },
    cssEntry: 'src/pages/Search.tsx',
  },
  {
    path: '/privacy',
    segment: 'privacy',
    preload: true,
    sw: true,
    ssg: 'static',
    seo: { schemaType: 'WebPage', schemaFromSeo: true },
    sitemap: { changefreq: 'yearly', priority: '0.3' },
    cssEntry: 'src/pages/Privacy.tsx',
  },
  {
    path: '*',
    segment: null,
    sw: false,
    ssg: 'not-found',
    cssEntry: 'src/pages/NotFound.tsx',
  },
];

/** 404 通配路由。 */
export const NOT_FOUND_PATH = '*';

/** 404 页首屏样式所属的懒加载模块（ssg.mjs 注入路由级 CSS 用）。 */
export const NOT_FOUND_CSS_ENTRY = ROUTES.find((item) => item.path === NOT_FOUND_PATH)?.cssEntry;

/** 文章详情页首屏样式所属的懒加载模块（ssg.mjs 注入路由级 CSS 用）。 */
export const POST_CSS_ENTRY = ROUTES.find((item) => item.ssg === 'posts')?.cssEntry;

/** 说说分页页首屏样式所属的懒加载模块（ssg.mjs 注入路由级 CSS 用）。 */
export const SHUOSHUO_PAGED_CSS_ENTRY = ROUTES.find((item) => item.ssg === 'shuoshuo')?.cssEntry;

const segments = [...new Set(ROUTES.map((item) => item.segment).filter((item) => Boolean(item)))];

/**
 * 相对 base path 推断标记：存在列表页的段用裸前缀（/shuoshuo 同时命中列表与详情），
 * 只有详情页的段带尾斜杠（/post/），避免把 /poster 之类的路径误判为站内路由。
 */
export const BASE_ROUTE_MARKERS = segments.map((segment) =>
  ROUTES.some((item) => item.path === `/${segment}`) ? `/${segment}` : `/${segment}/`,
);

/** 需要悬停预加载的静态页路径集合（preload.ts 的键必须与此完全一致）。 */
export const PRELOADABLE_PATHS = ROUTES.filter((item) => item.preload).map((item) => item.path);

/**
 * ssg.mjs 的静态页清单。path 为无前导斜杠的产物目录名；
 * title 在此只保留前缀，站点名后缀由 ssg.mjs 用 siteConfig.title 拼接（避免双源文案漂移）。
 */
export const SSG_STATIC_PAGES = ROUTES.filter((item) => item.ssg === 'static').map((item) => ({
  path: /** @type {string} */ (item.segment),
  title: item.seo?.title,
  description: item.seo?.description,
  schemaType: item.seo?.schemaType,
  schemaFromSeo: item.seo?.schemaFromSeo === true,
  cssEntry: item.cssEntry,
}));

/** generate-site-data.mjs 的 sitemap-pages.xml 条目（path 为站点根下的相对路径，'' 即首页）。 */
export const SITEMAP_PAGES = ROUTES.filter((item) => item.sitemap).map((item) => ({
  path: /** @type {string} */ (item.segment),
  changefreq: /** @type {string} */ (item.sitemap?.changefreq),
  priority: /** @type {string} */ (item.sitemap?.priority),
}));

/** 离线导航允许应用壳兜底的首段集合（不含首页与通配）。 */
export const SPA_ROUTE_SEGMENTS = segments.filter((segment) =>
  ROUTES.some((item) => item.segment === segment && item.sw),
);

/**
 * 生成 public/sw.js 中 SPA_ROUTE_PATTERNS 的源码文本，供构建期写入标记区。
 * 首页单独一条，其余首段合并为一条 alternation，匹配语义与手写版一致。
 */
export const buildServiceWorkerRoutePatternSource = () =>
  ['const SPA_ROUTE_PATTERNS = [', '  /^\\/$/,', `  /^\\/(?:${SPA_ROUTE_SEGMENTS.join('|')})(?:\\/|$)/,`, '];'].join(
    '\n',
  );
