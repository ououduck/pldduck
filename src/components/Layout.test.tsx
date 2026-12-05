import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { renderToString } from 'react-dom/server';
import { Layout } from './Layout';
import { resolveNavLabel } from './siteNav';
import { pingVercount } from '@/services/vercount';

// 懒加载子组件用简单 stub 替代，避免测试中等待 dynamic import 与动画。
// 注意：Layout 以命名导出方式解构（import('./X').then(m => m.X)），mock 需提供同名导出。
vi.mock('@/components/BackToTop', () => ({
  BackToTop: () => <div data-testid="mock-back-to-top" />,
}));
vi.mock('@/components/CookieNotice', () => ({
  CookieNotice: () => <div data-testid="mock-cookie-notice" />,
}));
// Vercount 统计：避免测试环境发起真实网络请求。
vi.mock('@/services/vercount', () => ({
  pingVercount: vi.fn(),
  fillVercountSpans: vi.fn(),
  VERCUNT_PENDING_TEXT: '加载中',
}));
// 服务状态轮询已收敛到全局 store：侧栏状态入口与 Workers 上限提示都只订阅
// siteStatusStore，mock 掉订阅接口即可避免 jsdom 里发起真实请求。
// 状态文案/图标与弹窗行为的断言分别由 SiteStatusBadge.test.tsx /
// WorkersLimitToast.test.tsx 覆盖。
vi.mock('@/services/siteStatusStore', () => ({
  subscribeSiteStatus: vi.fn(() => () => {}),
  subscribeWorkersLimit: vi.fn(() => () => {}),
}));

// 路由探针：MemoryRouter 不更新 window.location，断言跳转必须经
// useLocation 读取（否则「跳转到搜索页」的断言恒真、无回归保护）。
let probePathname = '';
const LocationProbe = () => {
  probePathname = useLocation().pathname;
  return null;
};

const renderLayout = () =>
  render(
    <MemoryRouter initialEntries={['/']}>
      <Layout>
        <LocationProbe />
        <div>页面内容</div>
      </Layout>
    </MemoryRouter>,
  );

// 桌面侧栏（jsdom 不应用 CSS 显隐，抽屉未挂载时侧栏是唯一一份导航清单）。
const sidebar = () => screen.getByRole('complementary', { name: '站点导航' });

describe('Layout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // jsdom 不实现 matchMedia：ThemeToggle / Navbar 的媒体查询依赖它。
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
    // 右滑呼出抽屉按 Tailwind lg(1024px) 判定是否移动端；jsdom 默认宽度恰为 1024，
    // 会被守卫挡掉，故按真实手机视口设小。
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 500 });
  });

  afterEach(() => {
    // 移动端导航锁定 body 滚动：重置避免跨用例污染。
    document.body.style.overflow = '';
    // 共享滚动锁同时写根元素（html overflow + overscroll-behavior），一并复位。
    document.documentElement.style.overflow = '';
    document.documentElement.style.removeProperty('overscroll-behavior');
    localStorage.clear();
  });

  it('侧边栏渲染栏目导航（桌面常驻可见）', () => {
    renderLayout();
    const rail = sidebar();
    expect(within(rail).getByRole('link', { name: /^首页/ })).toBeInTheDocument();
    expect(within(rail).getByRole('link', { name: /^文章/ })).toBeInTheDocument();
    expect(within(rail).getByRole('link', { name: /^说说/ })).toBeInTheDocument();
    expect(within(rail).getByRole('link', { name: /^友链/ })).toBeInTheDocument();
    expect(within(rail).getByRole('link', { name: /^我帮你搜/ })).toBeInTheDocument();
    expect(within(rail).getByRole('link', { name: /^随机图/ })).toHaveAttribute('href', '/randompic');
  });

  it('侧边栏已移除「标签」与「站内搜索」导航（标签并入文章页）', () => {
    renderLayout();
    const rail = sidebar();
    expect(within(rail).queryByRole('link', { name: /^标签/ })).not.toBeInTheDocument();
    expect(within(rail).queryByRole('link', { name: /^站内搜索/ })).not.toBeInTheDocument();
    // 其余栏目入口保持常驻。
    expect(within(rail).getByRole('link', { name: /^归档/ })).toBeInTheDocument();
    expect(within(rail).getByRole('link', { name: /^友链/ })).toBeInTheDocument();
  });

  it('当前页在侧栏中以 aria-current 标记', () => {
    renderLayout();
    // MemoryRouter 初始路径为 '/'，侧栏「首页」项即当前页。
    expect(within(sidebar()).getByRole('link', { name: /^首页/ })).toHaveAttribute('aria-current', 'page');
  });

  it('深色唯一：顶栏不再渲染主题切换按钮', () => {
    renderLayout();
    expect(screen.queryByRole('button', { name: /切换外观主题/ })).not.toBeInTheDocument();
  });

  it('渲染搜索入口按钮', () => {
    renderLayout();
    expect(screen.getByRole('button', { name: '打开搜索页' })).toBeInTheDocument();
  });

  it('桌面端导航含「开往」外链，指向 travellings 并新窗口打开', () => {
    renderLayout();
    const link = within(sidebar()).getByRole('link', { name: /^开往/ });
    expect(link).toHaveAttribute('href', 'https://www.travellings.cn/go.html');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('侧栏不再有「订阅与联系」分组：联系方式已移到首页', () => {
    renderLayout();
    const nav = within(sidebar());

    expect(nav.queryByText('订阅与联系')).not.toBeInTheDocument();
    expect(nav.queryByRole('link', { name: /^邮件/ })).not.toBeInTheDocument();
    expect(nav.queryByRole('link', { name: /^RSS 订阅/ })).not.toBeInTheDocument();
    expect(nav.queryByRole('link', { name: /^更新订阅/ })).not.toBeInTheDocument();
  });

  it('侧栏最底部常驻服务状态入口（外链 Better Stack 状态页）', () => {
    renderLayout();
    const link = within(sidebar()).getByRole('link', { name: /服务状态/ });
    expect(link).toHaveAttribute('href', 'https://status.pldduck.com');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    // API 未返回时保持中性兜底文案，不隐藏入口。
    expect(link).toHaveAttribute('data-status', 'unavailable');
  });

  it('移动端抽屉同样含「开往」入口', async () => {
    const user = userEvent.setup();
    renderLayout();
    await user.click(screen.getByRole('button', { name: '打开导航菜单' }));
    await screen.findByRole('dialog', { name: '移动端导航菜单' });
    await waitForNavOpen();
    // 面板打开后共两处：桌面侧栏常驻一处 + 抽屉一处（jsdom 不应用 CSS 显隐）。
    const links = screen.getAllByRole('link', { name: /开往/ });
    expect(links).toHaveLength(2);
    for (const link of links) {
      expect(link).toHaveAttribute('href', 'https://www.travellings.cn/go.html');
      expect(link).toHaveAttribute('target', '_blank');
    }
  });

  it('渲染 children 内容', () => {
    renderLayout();
    expect(screen.getByText('页面内容')).toBeInTheDocument();
  });

  // 路由内容的入场淡入已从 framer-motion（AnimatePresence + motion.div）迁到 CSS：
  // 首帧/水合不淡入（等价 AnimatePresence initial={false}），只有客户端 pathname
  // 变化后由 Layout 挂 `.route-content-fade-in` 重放一次 150ms 淡入。
  it('路由内容容器首帧不淡入：无动画类、无内联 opacity（SSR 首帧必须可见）', () => {
    renderLayout();
    const container = screen.getByTestId('route-content');
    expect(container).not.toHaveClass('route-content-fade-in');
    expect(container.style.opacity).toBe('');
    expect(container.getAttribute('style')).toBeNull();
  });

  it('SSR 首帧输出可见的路由内容：没有 opacity:0、也没有淡入类', () => {
    const html = renderToString(
      <MemoryRouter initialEntries={['/']}>
        <Layout>
          <div>页面内容</div>
        </Layout>
      </MemoryRouter>,
    );

    expect(html).toContain('data-testid="route-content"');
    expect(html).toContain('页面内容');
    expect(html).not.toContain('route-content-fade-in');
    expect(html).not.toMatch(/opacity:\s*0/);
  });

  it('客户端路由切换后重放一次进入淡入，并把页面滚回顶部', async () => {
    const user = userEvent.setup();
    // jsdom 的 window.scrollTo 未实现（会打印 Not implemented），这里用 spy 断言真实调用。
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    try {
      renderLayout();
      expect(scrollToSpy).not.toHaveBeenCalled();

      await user.click(within(sidebar()).getByRole('link', { name: /^文章/ }));
      await waitFor(() => expect(probePathname).toBe('/posts'));

      // CSS 类由 Layout 挂在同一个 div 容器上（容器以自增 key 重挂来重放动画）。
      await waitFor(() => expect(screen.getByTestId('route-content')).toHaveClass('route-content-fade-in'));
      // 原 AnimatePresence onExitComplete 的「无 View Transitions 时滚动到顶部」不能丢。
      expect(scrollToSpy).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });
    } finally {
      scrollToSpy.mockRestore();
    }
  });

  it('View Transitions 模式下不挂 CSS 淡入类（过渡交给浏览器原生）', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <Layout hasViewTransition>
          <LocationProbe />
          <div>页面内容</div>
        </Layout>
      </MemoryRouter>,
    );

    await user.click(within(sidebar()).getByRole('link', { name: /^文章/ }));
    await waitFor(() => expect(probePathname).toBe('/posts'));
    expect(screen.getByTestId('route-content')).not.toHaveClass('route-content-fade-in');
  });

  it('prefers-reduced-motion 下路由切换不重放淡入', async () => {
    const user = userEvent.setup();
    const originalMatchMedia = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn((query: string) => ({
        matches: query.includes('prefers-reduced-motion'),
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    try {
      renderLayout();
      await user.click(within(sidebar()).getByRole('link', { name: /^文章/ }));
      await waitFor(() => expect(probePathname).toBe('/posts'));
      expect(screen.getByTestId('route-content')).not.toHaveClass('route-content-fade-in');
    } finally {
      Object.defineProperty(window, 'matchMedia', { writable: true, value: originalMatchMedia });
    }
  });

  it('移动抽屉面板是没有内联动效样式的普通 aside（动画全部由 CSS 驱动）', async () => {
    const user = userEvent.setup();
    renderLayout();
    await user.click(screen.getByRole('button', { name: '打开导航菜单' }));
    // 只关心节点本身：面板一挂载（closed/opening 相位）就已带齐稳定的 DOM 属性，
    // 不必等 340ms 的位移动画结束，避免等待动画时长的用例在慢机器上抖动。
    const panel = await screen.findByTestId('mobile-nav-panel');

    // 抽屉动画由 data-* + CSS 承担：节点上没有 framer-motion 写入的 opacity/transform 内联样式。
    expect(panel.tagName).toBe('ASIDE');
    expect(panel.style.opacity).toBe('');
    expect(panel.style.transform).toBe('');
    // DOM 语义与之前保持一致：模态对话框、可从脚本聚焦。
    expect(panel).toHaveAttribute('role', 'dialog');
    expect(panel).toHaveAttribute('aria-modal', 'true');
    expect(panel).toHaveAttribute('tabindex', '-1');
  });

  it('导航面板中不含反馈入口', async () => {
    const user = userEvent.setup();
    renderLayout();
    await user.click(screen.getByRole('button', { name: '打开导航菜单' }));
    const dialog = await screen.findByRole('dialog', { name: '移动端导航菜单' });
    await waitForNavOpen();
    expect(within(dialog).queryByRole('button', { name: /反馈/ })).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('link', { name: /反馈/ })).not.toBeInTheDocument();
  });

  it('不再渲染全局页脚：版权只保留在侧栏底部，正文区没有 contentinfo', () => {
    renderLayout();
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
  });

  it('尾斜杠路径归一到同一导航页名（避免 SSG/客户端水合文本不一致）', () => {
    expect(resolveNavLabel('/posts/')).toBe('文章');
    expect(resolveNavLabel('/archive/')).toBe('归档');
    expect(resolveNavLabel('/')).toBe('首页');
  });

  it('侧栏底部顺序：服务状态入口在版权信息之上（版权在最底）', () => {
    renderLayout();
    const rail = sidebar();
    const statusLink = within(rail).getByRole('link', { name: /服务状态/ });
    // 侧栏版权行（「©… · 作者」）仍在，且排在服务状态入口之后。
    const copyright = within(rail).getByText(/©/);
    expect(statusLink.compareDocumentPosition(copyright) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('桌面侧栏不再有折叠按钮：静置图标条 + hover/聚焦展开全由 CSS 驱动', () => {
    renderLayout();
    expect(screen.queryByRole('button', { name: /侧边栏/ })).not.toBeInTheDocument();
    // 外层栏只占图标条宽度并作为定位上下文，内层 .site-sidebar-inner 是可溢出的浮层。
    expect(document.querySelector('#site-sidebar > .site-sidebar-inner')).not.toBeNull();
    expect(within(sidebar()).getByRole('link', { name: /^文章/ })).toBeInTheDocument();
  });

  it('Vercount 统计：按路由上报，首屏一次、每次导航各一次', async () => {
    const user = userEvent.setup();
    const pingMock = vi.mocked(pingVercount);
    renderLayout();
    expect(pingMock).toHaveBeenCalledTimes(1);

    await user.click(within(sidebar()).getByRole('link', { name: /^文章/ }));
    await waitFor(() => expect(probePathname).toBe('/posts'));
    expect(pingMock).toHaveBeenCalledTimes(2);

    // 同一路由内的再次导航不得重复上报（否则同一次浏览会被计两次）。
    await user.click(within(sidebar()).getByRole('link', { name: /^文章/ }));
    await waitFor(() => expect(probePathname).toBe('/posts'));
    expect(pingMock).toHaveBeenCalledTimes(2);
  });

  it('Ctrl+K 打开命令面板', async () => {
    const user = userEvent.setup();
    renderLayout();
    await user.keyboard('{Control>}k{/Control}');
    // 命令面板是 lazy import：全量并发跑测试时模块图加载能超过 findBy 的默认 1s。
    await screen.findByRole('dialog', { name: '命令面板' }, { timeout: 10000 });
    expect(probePathname).toBe('/');
  });

  it('点击搜索按钮打开命令面板', async () => {
    const user = userEvent.setup();
    renderLayout();
    await user.click(screen.getByRole('button', { name: '打开搜索页' }));
    await screen.findByRole('dialog', { name: '命令面板' }, { timeout: 10000 });
    expect(probePathname).toBe('/');
  });

  // 等待移动端导航动画完成（data-state 从 opening 推进到 open）：
  // 用 waitFor 轮询状态而非固定 sleep —— 动画时长（MOBILE_NAV_ANIMATION_DURATION_MS）
  // 调整时测试不脆断，也不拖慢套件。超时放宽到 3s：动画本身是双 rAF + 340ms 计时，
  // 全量并发跑测试（多个 worker 抢 CPU）时 jsdom 的 rAF/计时器抖动会超过默认 1s。
  const waitForNavOpen = async () => {
    await waitFor(
      () => {
        const panel = screen.getByTestId('mobile-nav-panel');
        expect(panel.getAttribute('data-state')).toBe('open');
      },
      { timeout: 3000 },
    );
  };
  const waitForNavClosed = async () => {
    await waitFor(() => {
      expect(screen.queryByTestId('mobile-nav-panel')).not.toBeInTheDocument();
    });
  };

  it('汉堡按钮打开左侧抽屉并可再次点击关闭', async () => {
    const user = userEvent.setup();
    renderLayout();
    const menuButton = screen.getByRole('button', { name: '打开导航菜单' });
    await user.click(menuButton);
    expect(await screen.findByRole('dialog', { name: '移动端导航菜单' })).toBeInTheDocument();
    // 等待打开动画完成（否则切换关闭会被 isMobileNavAnimating 守卫忽略）。
    await waitForNavOpen();
    // aria-expanded 在面板真正进入 opening/open 态后才为 true：openMobileNav 先以
    // closed 态挂载面板（离屏）再经双 rAF 切入 opening，刚挂载那一刻仍是 false。
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    expect(menuButton).toHaveAttribute('aria-controls', 'mobile-navigation-panel');

    // 动画结束后按钮文案切换为「收起导航菜单」，再次点击关闭。
    const closeButton = await screen.findByRole('button', { name: '收起导航菜单' });
    await user.click(closeButton);
    await waitForNavClosed();
    expect(screen.queryByRole('dialog', { name: '移动端导航菜单' })).not.toBeInTheDocument();
  });

  it('抽屉的滚动锁只由共享锁接管：html 与 body 同时锁定、关闭后根元素复原', async () => {
    const user = userEvent.setup();
    renderLayout();
    const root = document.documentElement;
    expect(root.style.overflow).toBe('');

    await user.click(screen.getByRole('button', { name: '打开导航菜单' }));
    await waitForNavOpen();
    // WebKit 上只锁 body 不足以锁住视口，锁必须落到 html 上（见 useModalOverlay）。
    expect(document.body.style.overflow).toBe('hidden');
    expect(root.style.overflow).toBe('hidden');
    expect(root.style.getPropertyValue('overscroll-behavior')).toBe('none');

    await user.click(await screen.findByRole('button', { name: '收起导航菜单' }));
    await waitForNavClosed();
    expect(document.body.style.overflow).toBe('');
    expect(root.style.overflow).toBe('');
    expect(root.style.getPropertyValue('overscroll-behavior')).toBe('');
  });

  it('点击抽屉导航项后菜单关闭（close-then-navigate 守卫回归）', async () => {
    const user = userEvent.setup();
    renderLayout();
    await user.click(screen.getByRole('button', { name: '打开导航菜单' }));
    const dialog = await screen.findByRole('dialog', { name: '移动端导航菜单' });
    // 等待打开动画完成。
    await waitForNavOpen();

    // 抽屉内的栏目项是 button（先播关闭动画、动画结束再导航），不是 Link。
    await user.click(within(dialog).getByRole('button', { name: /^友链/ }));
    await waitForNavClosed();
    expect(screen.queryByRole('dialog', { name: '移动端导航菜单' })).not.toBeInTheDocument();
  });

  // 右滑呼出由 window 上的原生 touch 监听判定（不是 React 合成事件）。jsdom 没有
  // TouchEvent 构造器，用普通 Event 挂上 touches/changedTouches 即可满足读取。
  const dispatchSwipe = (fromX: number, toX: number, fromY = 400, toY = 400, target: EventTarget = document.body) => {
    const start = { clientX: fromX, clientY: fromY, target };
    const end = { clientX: toX, clientY: toY, target };

    const startEvent = new Event('touchstart', { bubbles: true, cancelable: true });
    Object.assign(startEvent, { touches: [start], changedTouches: [start] });
    window.dispatchEvent(startEvent);

    const endEvent = new Event('touchend', { bubbles: true, cancelable: true });
    Object.assign(endEvent, { touches: [], changedTouches: [end] });
    window.dispatchEvent(endEvent);
  };

  // 右滑被让位给页面时不会有状态更新，等过双 rAF 的起步窗口再断言抽屉缺席。
  const expectNavStaysClosed = async () => {
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(screen.queryByTestId('mobile-nav-panel')).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: '移动端导航菜单' })).not.toBeInTheDocument();
  };

  it('任意页面右滑即可呼出导航抽屉', async () => {
    renderLayout();
    dispatchSwipe(30, 260);
    const dialog = await screen.findByRole('dialog', { name: '移动端导航菜单' });
    expect(dialog).toBeInTheDocument();
  });

  // 回归：脚本聚焦在「页面还没发生过指针点击」时会被浏览器按键盘焦点处理，
  // :focus-visible 于是给抽屉品牌行（头像 + 站名）圈出一圈白色焦点框 —— 首次加载后
  // 右滑呼出可见，点汉堡按钮（那次点击已清掉判据）则不可见。手势呼出因此只聚焦
  // 对话框容器本身，Tab 才由焦点陷阱交给首个可聚焦项。
  it('右滑呼出的抽屉只聚焦对话框容器，不把焦点塞进品牌行', async () => {
    renderLayout();
    dispatchSwipe(30, 260);
    const panel = await screen.findByTestId('mobile-nav-panel');
    await waitForNavOpen();
    await waitFor(() => expect(document.activeElement).toBe(panel));
    // 抽屉里的品牌行存在且没被脚本聚焦（白色焦点框的来源就是它）。
    const brandedRow = panel.querySelector('.sidebar-brand');
    expect(brandedRow).not.toBeNull();
    expect(document.activeElement).not.toBe(brandedRow);
    // 容器自己带 outline-none：焦点落在对话框上不会画出焦点环。
    expect(panel.className).toContain('outline-none');
  });

  it('点汉堡按钮呼出的抽屉仍把焦点移入首个可聚焦项', async () => {
    const user = userEvent.setup();
    renderLayout();
    await user.click(screen.getByRole('button', { name: '打开导航菜单' }));
    const panel = await screen.findByTestId('mobile-nav-panel');
    await waitForNavOpen();
    // 打开动画结束后焦点被脚本移进抽屉（先等它真的落在面板内，别在按钮上就断言）。
    await waitFor(() => expect(panel.contains(document.activeElement)).toBe(true));
    expect(document.activeElement).not.toBe(panel);
  });

  it('纵向滚动与短促右滑不误开抽屉', async () => {
    renderLayout();
    dispatchSwipe(30, 340, 200, 700); // 横向位移被纵向位移压过
    dispatchSwipe(30, 60); // 未达位移阈值，也不构成甩动
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: '移动端导航菜单' })).not.toBeInTheDocument();
    });
    await expectNavStaysClosed();
  });

  it('代码块上的右滑让位给横向滚动，不呼出抽屉', async () => {
    renderLayout();
    // .code-scroll 声明了 touch-action: pan-x，即使没溢出也算认领横向手势。
    const code = screen.getByText('页面内容') as HTMLElement;
    code.style.touchAction = 'pan-x';
    dispatchSwipe(30, 260, 400, 400, code);
    await expectNavStaysClosed();
  });

  it('文本框上的右滑让位给文字操作，不呼出抽屉', async () => {
    renderLayout();
    const textarea = document.createElement('textarea');
    document.body.appendChild(textarea);
    try {
      dispatchSwipe(30, 260, 400, 400, textarea);
      await expectNavStaysClosed();
    } finally {
      textarea.remove();
    }
  });

  it('一次拖拽产生新选区时让位给选文字，不呼出抽屉', async () => {
    renderLayout();
    const getSelection = vi.spyOn(window, 'getSelection');
    try {
      // 按下时无选区，抬手时已选中一段文字：同一次手势的两种选择状态。
      getSelection
        .mockReturnValueOnce(null as unknown as Selection)
        .mockReturnValueOnce({ isCollapsed: false, toString: () => '页面内容' } as unknown as Selection);
      dispatchSwipe(30, 260);
      await expectNavStaysClosed();
    } finally {
      getSelection.mockRestore();
    }
  });

  it('双指捏合途中的横向位移不呼出抽屉', async () => {
    renderLayout();
    const point = (x: number) => ({ clientX: x, clientY: 400, target: document.body });

    const start = new Event('touchstart', { bubbles: true, cancelable: true });
    Object.assign(start, { touches: [point(30)], changedTouches: [point(30)] });
    window.dispatchEvent(start);

    // 第二根手指落下：这是缩放手势，第一根手指的右移不算右滑
    const move = new Event('touchmove', { bubbles: true, cancelable: true });
    Object.assign(move, { touches: [point(160), point(240)], changedTouches: [point(160)] });
    window.dispatchEvent(move);

    const end = new Event('touchend', { bubbles: true, cancelable: true });
    Object.assign(end, { touches: [point(240)], changedTouches: [point(320)] });
    window.dispatchEvent(end);

    await expectNavStaysClosed();
  });

  it('选区未变化时右滑仍呼出抽屉', async () => {
    renderLayout();
    const getSelection = vi.spyOn(window, 'getSelection');
    try {
      const selection = { isCollapsed: false, toString: () => '旧选区' } as unknown as Selection;
      getSelection.mockReturnValue(selection);
      dispatchSwipe(30, 260);
      expect(await screen.findByRole('dialog', { name: '移动端导航菜单' })).toBeInTheDocument();
    } finally {
      getSelection.mockRestore();
    }
  });
});
