import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SearchNudge } from './SearchNudge';
import { siteConfig } from '@config/site.config';

vi.mock('@/services/vercount', () => ({
  pingVercount: vi.fn(),
  fillVercountSpans: vi.fn(),
  VERCUNT_PENDING_TEXT: '加载中',
}));

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/search-nudge']}>
      <SearchNudge />
    </MemoryRouter>,
  );

describe('SearchNudge', () => {
  it('explains the local search tool without linking to LMGTFY', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1, name: '我帮你搜' })).toBeInTheDocument();
    expect(screen.getByText(/当有人问你 @#%\*\*￥%￥ 的问题时/)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /zh\.lmgtfy\.com/ })).not.toBeInTheDocument();
  });

  it('主要工具卡片使用友链同款不透明表面色', () => {
    renderPage();
    const cards = document.querySelectorAll('.tool-card');
    expect(cards.length).toBeGreaterThan(0);
    for (const card of cards) {
      expect(card).toHaveClass('bg-surface-muted');
      expect(card.className).not.toMatch(/bg-surface-muted\//);
    }
  });

  it('defaults the engine selector to Bing', () => {
    renderPage();
    expect(screen.getByRole('radio', { name: 'Bing' })).toBeChecked();
  });
  it('does not offer a separate jump route', () => {
    renderPage();
    expect(screen.queryByRole('group', { name: '跳转线路' })).not.toBeInTheDocument();
  });

  it.each([
    ['Google', 'https://img.pldduck.com/20261205174858668.png'],
    ['Bing', 'https://img.pldduck.com/20261205175018649.png'],
    ['百度', 'https://img.pldduck.com/20261205175056289.png'],
    ['DuckDuckGo', 'https://img.pldduck.com/20261205175133066.png'],
    ['Yahoo', 'https://img.pldduck.com/20261205175229404.png'],
  ])('displays the provided %s logo next to its engine option', (name, url) => {
    renderPage();
    const option = screen.getByRole<HTMLInputElement>('radio', { name });
    expect(option.labels?.[0]?.querySelector('img')).toHaveAttribute('src', url);
  });

  it('builds a stateless share URL with the selected engine and query without calling an API', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderPage();
    fireEvent.change(screen.getByRole('textbox', { name: '对方想知道什么？' }), { target: { value: '怎样煮鸡蛋' } });
    fireEvent.click(screen.getByRole('radio', { name: /Bing/ }));
    fireEvent.click(screen.getByRole('button', { name: '生成链接' }));
    await waitFor(() => expect(screen.getByLabelText('生成的链接')).toBeInTheDocument());
    const generatedUrl = new URL((screen.getByLabelText('生成的链接') as HTMLInputElement).value);
    expect(generatedUrl.origin).toBe(siteConfig.searchNudgeTool?.shortLinkOrigin ?? siteConfig.url);
    expect(generatedUrl.pathname).toBe('/');
    expect(generatedUrl.searchParams.has('route')).toBe(false);
    expect(generatedUrl.searchParams.get('engine')).toBe('bing');
    expect(generatedUrl.searchParams.get('q')).toBe('怎样煮鸡蛋');
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});
