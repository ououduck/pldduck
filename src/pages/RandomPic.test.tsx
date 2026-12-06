import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { RandomPic } from './RandomPic';

vi.mock('@/services/vercount', () => ({
  pingVercount: vi.fn(),
  fillVercountSpans: vi.fn(),
  VERCUNT_PENDING_TEXT: '加载中',
}));

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/randompic']}>
      <RandomPic />
    </MemoryRouter>,
  );

describe('RandomPic', () => {
  it('shows explicit desktop and mobile APIs without automatic device detection', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1, name: 'RandomPIC API' })).toBeInTheDocument();
    expect(screen.getByText('完全免费的随机图API')).toBeInTheDocument();
    expect(screen.getByText('随机二次元图（电脑）')).toBeInTheDocument();
    expect(screen.getByText('随机二次元图（手机）')).toBeInTheDocument();
    expect(screen.queryByText('随机风景图')).not.toBeInTheDocument();
    expect(screen.getByText('随机原神图')).toBeInTheDocument();
    expect(screen.queryByText(/自动识别/)).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: '测试' })).toHaveLength(3);
  });

  it('maps the desktop and mobile entries to their fixed endpoints', () => {
    renderPage();
    const testButtons = screen.getAllByRole('button', { name: '测试' });
    const desktopEndpoint = 'https://randompic.pldduck.com/ecy-h';
    expect(testButtons[0]).toHaveAttribute('data-api', desktopEndpoint);
    expect(screen.getByRole('link', { name: /https:\/\/randompic\.pldduck\.com\/ecy-h/ })).toHaveAttribute(
      'href',
      desktopEndpoint,
    );
    expect(testButtons[1]).toHaveAttribute('data-api', 'https://randompic.pldduck.com/ecy-v');
  });

  it('clicking a test button loads its API URL into the image preview', () => {
    renderPage();
    const testButtons = screen.getAllByRole('button', { name: '测试' });
    fireEvent.click(testButtons[2]);
    const preview = screen.getByAltText('随机图片预览');
    expect(preview).toBeVisible();
    expect(preview).toHaveAttribute('src', expect.stringMatching(/^https:\/\/randompic\.pldduck\.com\/ys\?t=\d+$/));
  });
});
