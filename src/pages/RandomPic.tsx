import React, { useState } from 'react';
import { ExternalLink, Image as ImageIcon } from 'lucide-react';
import { Seo } from '@/components/Seo';

type ApiExample = { label: string; href: string; endpoint: string };

const API_ORIGIN = 'https://randompic.pldduck.com';
const API_EXAMPLES: ApiExample[] = [
  {
    label: '随机二次元图（自动识别客户端类型）',
    href: `${API_ORIGIN}/ecy-h`,
    endpoint: `${API_ORIGIN}/ecy-`,
  },
  { label: '随机二次元图（手机）', href: `${API_ORIGIN}/ecy-v`, endpoint: `${API_ORIGIN}/ecy-v` },
  { label: '随机风景图', href: `${API_ORIGIN}/fj`, endpoint: `${API_ORIGIN}/fj` },
  { label: '随机原神图', href: `${API_ORIGIN}/ys`, endpoint: `${API_ORIGIN}/ys` },
];

export const RandomPic: React.FC = () => {
  const [previewUrl, setPreviewUrl] = useState('');
  const [loadError, setLoadError] = useState(false);

  const preview = (endpoint: string) => {
    setLoadError(false);
    setPreviewUrl(`${endpoint}?t=${Date.now()}`);
  };

  return (
    <main className="mx-auto max-w-4xl pb-10 md:pb-16">
      <Seo title="RandomPIC API" description="完全免费的随机图API。" />
      <header className="mb-8 border-b border-line pb-6 md:mb-10 md:pb-8">
        <h1 className="font-sans text-3xl font-bold tracking-tight text-content md:text-5xl">RandomPIC API</h1>
        <p className="mt-3 text-sm leading-6 text-content-muted md:text-base">完全免费的随机图API</p>
      </header>

      <section className="tool-card rounded-overlay bg-surface-muted p-4 sm:p-6" aria-label="随机图片 API">
        <ul className="divide-y divide-line">
          {API_EXAMPLES.map((example) => (
            <li
              key={example.label}
              className="grid gap-3 py-4 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
            >
              <div className="min-w-0">
                <span className="block text-sm font-semibold text-content">{example.label}</span>
                <a
                  href={example.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex min-w-0 items-center gap-1 break-all text-xs text-content-muted underline decoration-line underline-offset-4 transition-colors hover:text-content"
                >
                  {example.href}
                  <ExternalLink size={12} className="shrink-0" aria-hidden="true" />
                </a>
              </div>
              <button
                type="button"
                data-api={example.endpoint}
                onClick={() => preview(example.endpoint)}
                className="editorial-button-primary min-h-9 min-w-16 px-3 py-1.5 text-sm"
              >
                测试
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6" aria-label="随机图片预览">
        {!previewUrl && (
          <div className="flex min-h-40 flex-col items-center justify-center rounded-overlay border border-dashed border-line bg-surface-muted px-6 text-center text-sm text-content-muted">
            <ImageIcon size={22} className="mb-2" aria-hidden="true" />
            点击任一“测试”按钮，在线获取并显示随机图片
          </div>
        )}
        {previewUrl && (
          <div className="tool-card rounded-overlay bg-surface-muted p-3 sm:p-4">
            <img
              src={previewUrl}
              alt="随机图片预览"
              hidden={loadError}
              className="mx-auto max-h-[70vh] w-full rounded-control object-contain"
              onError={() => setLoadError(true)}
            />
            {loadError && (
              <p role="status" className="py-12 text-center text-sm text-content-muted">
                图片暂时加载失败，请重试或直接打开接口链接。
              </p>
            )}
          </div>
        )}
      </section>
    </main>
  );
};
