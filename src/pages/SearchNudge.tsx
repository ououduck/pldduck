import React, { useState } from 'react';
import { Check, Clipboard, ExternalLink, Search, Sparkles } from 'lucide-react';
import { Seo } from '@/components/Seo';
import { siteConfig } from '@config/site.config';
import { copyTextToClipboard } from '@/utils/clipboard';
import { buildShortLink, createSlug, validateSearchQuery } from './searchNudgeLinks';
import { DEFAULT_SEARCH_ENGINE, SEARCH_ENGINES, type SearchEngineId } from './searchNudgeEngines';

type Status = { kind: 'error' | 'success'; message: string } | null;

const toolConfig = siteConfig.searchNudgeTool ?? {
  shortLinkOrigin: siteConfig.url,
  shortLinkPrefix: '/go',
  createApiUrl: `${siteConfig.url}/api/create`,
};

export const SearchNudge: React.FC = () => {
  const [query, setQuery] = useState('');
  const [engine, setEngine] = useState<SearchEngineId>(DEFAULT_SEARCH_ENGINE);
  const [link, setLink] = useState('');
  const [status, setStatus] = useState<Status>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const generate = async (event: React.FormEvent) => {
    event.preventDefault();
    const validation = validateSearchQuery(query);
    if (validation) {
      setStatus({ kind: 'error', message: validation });
      return;
    }
    const slug = createSlug();
    setBusy(true);
    setStatus(null);
    setLink('');
    try {
      const response = await fetch(toolConfig.createApiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, query: query.trim(), engine }),
      });
      if (!response.ok) throw new Error('短链 Worker 暂时不可用，请稍后重试。');
      const result = (await response.json()) as { ok?: boolean; error?: string };
      if (!result.ok) throw new Error(result.error || '链接生成失败，请重试。');
      setLink(buildShortLink(toolConfig.shortLinkOrigin, toolConfig.shortLinkPrefix, slug));
      setStatus({ kind: 'success', message: '链接准备好了，发给 Ta 吧。' });
    } catch (error) {
      setStatus({ kind: 'error', message: error instanceof Error ? error.message : '链接生成失败，请重试。' });
    } finally {
      setBusy(false);
    }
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
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs font-medium text-content-muted">
          <Sparkles size={14} aria-hidden="true" /> 互联网礼貌小工具
        </div>
        <h1 className="font-sans text-3xl font-bold tracking-tight text-content md:text-5xl">我帮你搜</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-content-muted md:text-base">
          当有人问你 @#%**￥%￥ 的问题时，请用我生成链接发给
          Ta。选择搜索引擎并生成短链接；对方打开后先看一段搜索引导动画，最后由 Ta 点击搜索按钮前往结果页。
        </p>
      </header>

      <section className="editorial-surface overflow-hidden p-5 md:p-8" aria-labelledby="search-nudge-form-title">
        <div className="mb-5 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-content text-background">
            <Search size={18} />
          </span>
          <div>
            <h2 id="search-nudge-form-title" className="font-semibold text-content">
              Ta 想知道什么？
            </h2>
            <p className="mt-0.5 text-xs text-content-muted">写下问题，剩下的交给我。</p>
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
            <legend className="mb-2 text-sm font-semibold text-content">选择搜索引擎</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SEARCH_ENGINES.map((item) => (
                <label
                  key={item.id}
                  className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 text-sm transition-colors ${engine === item.id ? 'border-content bg-surface-muted font-semibold text-content' : 'border-line text-content-muted hover:bg-surface-muted'}`}
                >
                  <input
                    type="radio"
                    name="search-engine"
                    value={item.id}
                    aria-label={item.name}
                    checked={engine === item.id}
                    onChange={() => setEngine(item.id)}
                  />
                  <span>{item.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-content-muted">
              {query.length}/300 · 短链不包含原问题；问题会存储在短链服务端供打开时查询，请勿填写敏感信息。
            </span>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-content px-5 font-semibold text-background transition-transform duration-150 active:scale-[0.97] disabled:cursor-wait disabled:opacity-60"
            >
              <Search size={16} />
              {busy ? '正在准备…' : '生成链接'}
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
          <div className="mt-5 rounded-xl border border-line bg-surface-muted/60 p-4">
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
          ['01', '生成短链接', '短码由浏览器生成，再与 PagesCMS 配置的主域名和路径前缀拼接。'],
          ['02', '专属引导动画', '打开短链后展示所选引擎的搜索框与逐字动画。'],
          ['03', '由 Ta 点击搜索', '动画结束后停在搜索按钮前，只有 Ta 点击按钮才会跳转。'],
        ].map(([number, title, description]) => (
          <article key={number} className="rounded-xl border border-line p-4">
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
