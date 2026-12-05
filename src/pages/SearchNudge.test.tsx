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
  it('explains the tool and gives credit to the inspiration site', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1, name: '我帮你搜' })).toBeInTheDocument();
    expect(screen.getByText(/当有人问你 @#%\*\*￥%￥ 的问题时/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /zh\.lmgtfy\.com/ })).toHaveAttribute('href', 'https://zh.lmgtfy.com/');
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

  it('defaults the local route to the PHP search page', () => {
    renderPage();
    expect(screen.getByRole('radio', { name: '本站 PHP 引导页' })).toBeChecked();
  });

  it('uses the LMGTFY route when selected', async () => {
    renderPage();
    fireEvent.change(screen.getByRole('textbox', { name: '对方想知道什么？' }), { target: { value: '你好' } });
    fireEvent.click(screen.getByRole('radio', { name: 'LMGTFY 线路' }));
    fireEvent.click(screen.getByRole('radio', { name: /Bing/ }));
    fireEvent.click(screen.getByRole('button', { name: '生成链接' }));
    await waitFor(() => expect(screen.getByLabelText('生成的链接')).toBeInTheDocument());
    expect((screen.getByLabelText('生成的链接') as HTMLInputElement).value).toBe(
      'https://zh.lmgtfy.com/?q=%E4%BD%A0%E5%A5%BD&s=b',
    );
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
    expect(generatedUrl.pathname).toBe('/go');
    expect(generatedUrl.searchParams.get('engine')).toBe('bing');
    expect(generatedUrl.searchParams.get('q')).toBe('怎样煮鸡蛋');
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});
