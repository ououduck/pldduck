import React, { useState } from 'react';
import { Check, Clipboard, ExternalLink, Search } from 'lucide-react';
import { Seo } from '@/components/Seo';
import { siteConfig } from '@config/site.config';
import { copyTextToClipboard } from '@/utils/clipboard';
import { buildSearchLink, validateSearchQuery, type SearchRoute } from './searchNudgeLinks';
import { DEFAULT_SEARCH_ENGINE, SEARCH_ENGINES, type SearchEngineId } from './searchNudgeEngines';

type Status = { kind: 'error' | 'success'; message: string } | null;

const toolConfig = siteConfig.searchNudgeTool ?? {
  shortLinkOrigin: siteConfig.url,
  shortLinkPrefix: '/go',
};

export const SearchNudge: React.FC = () => {
  const [query, setQuery] = useState('');
  const [engine, setEngine] = useState<SearchEngineId>(DEFAULT_SEARCH_ENGINE);
  const [route, setRoute] = useState<SearchRoute>('worker');
  const [link, setLink] = useState('');
  const [status, setStatus] = useState<Status>(null);
  const [copied, setCopied] = useState(false);

  const generate = (event: React.FormEvent) => {
    event.preventDefault();
    const validation = validateSearchQuery(query);
    if (validation) {
      setLink('');
      setStatus({ kind: 'error', message: validation });
      return;
    }
    setLink(buildSearchLink(toolConfig.shortLinkOrigin, toolConfig.shortLinkPrefix, query, engine, route));
    setCopied(false);
    setStatus({ kind: 'success', message: '链接准备好了，发给 Ta 吧。' });
  };

  const copyLink = async () => {
    if (!link) return;
    const success = await copyTextToClipboard(link);
    setCopied(success);
    setStatus(
      success
        ? { kind: 'success', message: '已复制，去回复那位提问的朋友吧。' }
        : { kind: 'error', message: '复制失败，请手动选择链接复制。' },
    );
  };

  return (
    <main className="mx-auto max-w-4xl pb-10 md:pb-16">
      <Seo title="我帮你搜" description="当有人问你 @#%**￥%￥ 的问题时，请用我生成链接发给Ta。" />
      <header className="mb-8 border-b border-line pb-6 md:mb-10 md:pb-8">
        <p className="mb-3 text-xs font-semibold tracking-[0.16em] text-content-muted">搜索链接生成器</p>
        <h1 className="font-sans text-3xl font-bold tracking-tight text-content md:text-5xl">我帮你搜</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-content-muted md:text-base">
          当有人问你 @#%**￥%￥ 的问题时，请用我生成链接发给
          Ta。选择搜索引擎并生成分享链接；对方打开后先看一段搜索引导动画，最后由 Ta 点击搜索按钮前往结果页。
        </p>
      </header>

      <section
        className="tool-card rounded-overlay overflow-hidden bg-surface-muted p-5 md:p-8"
        aria-labelledby="search-nudge-form-title"
      >
        <div className="mb-5 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-content text-background">
            <Search size={18} />
          </span>
          <div>
            <h2 id="search-nudge-form-title" className="font-semibold text-content">
              生成搜索链接
            </h2>
            <p className="mt-0.5 text-xs text-content-muted">问题会放在链接参数里；请勿填写敏感信息。</p>
          </div>
        </div>
        <form onSubmit={generate} className="space-y-4">
          <label className="sr-only" htmlFor="search-nudge-query">
            对方想知道什么？
          </label>
          <textarea
            id="search-nudge-query"
            aria-label="对方想知道什么？"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={300}
            rows={3}
            placeholder="比如：怎么煮出完美的溏心蛋？"
            className="editorial-input min-h-28 w-full resize-y"
          />
          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-semibold text-content">跳转线路</legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {[
                { id: 'worker' as const, label: '本站引导页', detail: '在本站播放搜索动画' },
                { id: 'lmgtfy' as const, label: 'LMGTFY 线路', detail: '使用参考站的原版动画' },
              ].map((option) => (
                <label
                  key={option.id}
                  className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-overlay border px-3 transition-colors ${route === option.id ? 'border-content bg-background text-content' : 'border-line text-content-muted hover:bg-background'}`}
                >
                  <input
                    type="radio"
                    name="search-route"
                    value={option.id}
                    aria-label={option.label}
                    checked={route === option.id}
                    onChange={() => {
                      setRoute(option.id);
                      if (
                        option.id === 'lmgtfy' &&
                        SEARCH_ENGINES.find((item) => item.id === engine)?.lmgtfyCode === null
                      ) {
                        setEngine(DEFAULT_SEARCH_ENGINE);
                      }
                    }}
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{option.label}</span>
                    <span className="block text-xs text-content-muted">{option.detail}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-semibold text-content">选择搜索引擎</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {SEARCH_ENGINES.filter((item) => route !== 'lmgtfy' || item.lmgtfyCode !== null).map((item) => (
                <label
                  key={item.id}
                  className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-overlay border px-3 text-sm transition-colors ${engine === item.id ? 'border-content bg-background font-semibold text-content' : 'border-line text-content-muted hover:bg-background'}`}
                >
                  <input
                    type="radio"
                    name="search-engine"
                    value={item.id}
                    aria-label={item.name}
                    checked={engine === item.id}
                    onChange={() => setEngine(item.id)}
                  />
                  <span className="font-bold" style={{ color: item.color }} aria-hidden="true">
                    {item.logo}
                  </span>
                  <span>{item.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-content-muted">
              {query.length}/300 · 问题会写入分享链接参数，链接接收者可见；请勿填写敏感信息。
            </span>
            <button
              type="submit"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-content px-5 font-semibold text-background transition-transform duration-150 active:scale-[0.97]"
            >
              <Search size={16} />
              生成链接
            </button>
          </div>
        </form>
        {status && (
          <p
            role="status"
            className={`mt-4 text-sm ${status.kind === 'error' ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'}`}
          >
            {status.message}
          </p>
        )}
        {link && (
          <div className="tool-card mt-5 rounded-overlay border border-line bg-surface-muted p-4">
            <label htmlFor="search-nudge-link" className="mb-2 block text-xs font-semibold text-content-muted">
              你的专属链接
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="search-nudge-link"
                aria-label="生成的链接"
                readOnly
                value={link}
                className="editorial-input min-w-0 flex-1"
                onFocus={(event) => event.currentTarget.select()}
              />
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold text-content transition-colors hover:bg-surface active:scale-[0.98]"
              >
                {copied ? <Check size={16} /> : <Clipboard size={16} />}
                {copied ? '已复制' : '复制链接'}
              </button>
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold text-content transition-colors hover:bg-surface"
              >
                <ExternalLink size={16} />
                预览
              </a>
            </div>
          </div>
        )}
      </section>

      <section className="mt-7 grid gap-4 md:grid-cols-3" aria-label="链接体验说明">
        {[
          ['01', '生成分享链接', '引擎和问题直接放进 URL 参数，不请求写入 API，也无需数据库。'],
          ['02', '专属引导动画', '打开分享链接后播放所选引擎的搜索动画。'],
          ['03', '由 Ta 点击搜索', '动画结束后停在搜索按钮前，只有 Ta 点击按钮才会跳转。'],
        ].map(([number, title, description]) => (
          <article key={number} className="tool-card rounded-overlay bg-surface-muted p-4">
            <span className="text-xs font-bold tracking-widest text-content-muted">{number}</span>
            <h2 className="mt-2 font-semibold text-content">{title}</h2>
            <p className="mt-1 text-sm leading-6 text-content-muted">{description}</p>
          </article>
        ))}
      </section>

      <p className="mt-8 text-center text-xs leading-6 text-content-muted">
        灵感致谢：
        <a
          className="font-medium underline underline-offset-4 hover:text-content"
          href="https://zh.lmgtfy.com/"
          target="_blank"
          rel="noopener noreferrer"
        >
          LMGTFY · zh.lmgtfy.com
        </a>
        。这是一个独立的趣味工具，与 Google 无关。
      </p>
    </main>
  );
};
