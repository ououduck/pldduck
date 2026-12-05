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

  it('lets the visitor choose a search engine and submits it with the generated short link', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{"ok":true}', { status: 200 }));
    renderPage();
    fireEvent.change(screen.getByRole('textbox', { name: '对方想知道什么？' }), { target: { value: '怎样煮鸡蛋' } });
    fireEvent.click(screen.getByRole('radio', { name: /Bing/ }));
    fireEvent.click(screen.getByRole('button', { name: '生成链接' }));
    await waitFor(() => expect(screen.getByLabelText('生成的链接')).toBeInTheDocument());
    expect(fetchSpy).toHaveBeenCalledWith(
      'https://www.pldduck.com/api/create',
      expect.objectContaining({ method: 'POST' }),
    );
    const payload = JSON.parse(String(fetchSpy.mock.calls[0]?.[1]?.body));
    expect(payload.query).toBe('怎样煮鸡蛋');
    expect(payload.engine).toBe('bing');
    fetchSpy.mockRestore();
  });
});
