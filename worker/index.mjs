/**
 * Cloudflare Workers ESM 入口。
 * 静态资源由 Static Assets 直接服务；当前 Worker 不再提供服务状态代理。
 */
export default {
  /** @returns {Response} */
  fetch() {
    return new Response('Not Found', { status: 404 });
  },
};
