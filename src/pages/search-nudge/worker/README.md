# 我帮你搜 — 无状态 Cloudflare Worker

本目录是可独立部署的 Cloudflare Worker；主站仍只部署静态前端。此方案**不使用 D1、KV 或其他存储**，也不提供创建短链 API。

## 部署步骤

1. 通过 Cloudflare Dashboard 或 Workers Builds 将本目录部署为独立 Worker。
   - 若 Cloudflare 的 Deploy command 在仓库根目录执行，设置为 `npm run deploy:search-nudge`。这个根目录脚本会先切换到本目录再调用 Wrangler；不要在仓库根目录直接执行 `npx wrangler deploy`，否则会读到主站 `wrangler.jsonc` 并要求 `dist/` 静态资源目录。
   - 也可以将 Deploy command 的工作目录直接设为本目录，再执行 `npm run deploy`。
2. 为 Worker 启用 `workers.dev` 子域或绑定自定义域名。
3. 在 PagesCMS「站点配置 → 我帮你搜链接配置」设置：
   - **Worker 域名**：当前配置为 `https://wbns.pldduck.com`；需先把此域名配置为 Worker 自定义域名，或在 PagesCMS 中改用实际 `workers.dev` 地址。
   - **Worker 路径前缀**：与 `wrangler.toml` 中 `SHORT_LINK_PREFIX` 相同，默认 `/go`。
4. 部署静态前端配置。浏览器会直接生成 `{origin}{prefix}?engine={engine}&q={query}`，不调用 API。

## 工作方式与限制

- Worker 本站线路支持 Google、Bing、百度、DuckDuckGo 和 Yahoo；访问参数链接后 Worker 验证 `engine` 与 `q`，即时生成对应动画页，不写入数据库。若选择 LMGTFY 线路，前端直接链接到 `zh.lmgtfy.com`：Google 不带 `s`，Bing 为 `s=b`、DuckDuckGo 为 `s=d`、Yahoo 为 `s=y`；该线路使用参考站原版动画。
- 动画完成后，搜索按钮才启用；页面**不会自动跳转**，收件人必须自行点击按钮前往搜索结果。
- 这是无状态参数链接，不是随机短码：链接长度随问题长度增加，参数可从浏览器地址栏、历史记录和服务日志中看到，请勿放入敏感内容。
- Worker 本身只校验参数并渲染页面；链接域名和路径可在 PagesCMS 配置。

## 测试

在仓库根目录运行：

```sh
npx vitest run src/pages/search-nudge/worker/index.test.ts src/pages/searchNudgeLinks.test.ts
```
