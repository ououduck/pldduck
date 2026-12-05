# 我帮你搜 — 独立 Cloudflare Worker

本目录是**单独部署的 Worker 项目**，不属于主站 Worker 构建或部署流程；主站仍只部署静态前端。

## 部署步骤

1. 在本目录独立安装依赖：
   ```sh
   npm install
   ```
2. 创建 D1 数据库并复制返回的 ID：
   ```sh
   npx wrangler d1 create pldduck-search-nudge
   ```
3. 将 `wrangler.toml` 中 `REPLACE_WITH_YOUR_D1_DATABASE_ID` 替换为数据库 ID。
4. 本地应用迁移并启动开发 Worker（另开终端运行 `wrangler dev`，验证后停止该进程）：
   ```sh
   npx wrangler d1 migrations apply pldduck-search-nudge --local
   npx wrangler dev
   ```
5. 确认后应用远端迁移并独立部署 Worker：
   ```sh
   npx wrangler d1 migrations apply pldduck-search-nudge --remote
   npx wrangler deploy
   ```
6. 为 Worker 配置自定义域名，或使用部署后的 `*.workers.dev` 地址；短链路径前缀（默认 `/go`）与 API `/api/create` 都需由此 Worker origin 处理。
7. 在 PagesCMS「站点配置 → 我帮你搜短链配置」中配置：
   - **短链主域名**：Worker 绑定的域名 origin，例如 `https://go.example.com`。
   - **短链路径前缀**：与 Worker 的 `SHORT_LINK_PREFIX` 相同，默认 `/go`。
   - **Cloudflare Worker 创建短链 API 地址**：Worker origin 下的 `/api/create`，例如 `https://go.example.com/api/create`。

## 协议和行为

- 浏览器生成六位 slug；短链地址由前端拼接 `{shortLinkOrigin}{shortLinkPrefix}/{slug}`。Worker 不分配或返回短链地址。
- API 不校验来源域名且不使用凭据。请在 Cloudflare Dashboard 为 `POST /api/create` 配置 Rate Limiting Rule，并为 D1 设置用量告警，降低公开接口被滥用造成的配额消耗。
- 访问 `/{SHORT_LINK_PREFIX}/{slug}`，Worker 返回对应搜索引擎主题与动画的页面。动画完成后启用搜索按钮；**不自动跳转**，必须由访客主动点击按钮才前往 Google、Bing、百度或 DuckDuckGo 的结果页。
- 链接记录目前没有过期和清理逻辑；如需生命周期策略，请通过 D1 定期清理。

## 测试和类型检查

在仓库根目录运行 Worker 合约测试：

```sh
npx vitest run src/pages/search-nudge/worker/index.test.ts
```

在本目录独立安装依赖后运行 `npm run typecheck` 与 `npm run deploy`。
