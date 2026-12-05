import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SearchNudge } from './SearchNudge';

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

  it('builds a stateless share URL with the selected engine and query without calling an API', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderPage();
    fireEvent.change(screen.getByRole('textbox', { name: '对方想知道什么？' }), { target: { value: '怎样煮鸡蛋' } });
    fireEvent.click(screen.getByRole('radio', { name: /Bing/ }));
    fireEvent.click(screen.getByRole('button', { name: '生成链接' }));
    await waitFor(() => expect(screen.getByLabelText('生成的链接')).toBeInTheDocument());
    expect((screen.getByLabelText('生成的链接') as HTMLInputElement).value).toBe(
      'https://go.pldduck.com/go?engine=bing&q=%E6%80%8E%E6%A0%B7%E7%85%AE%E9%B8%A1%E8%9B%8B',
    );
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});
