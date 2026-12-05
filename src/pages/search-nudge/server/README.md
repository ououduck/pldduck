# 我帮你搜 PHP 后端

本目录承载当前本站引导页。前端仅生成 `/go?engine=...&q=...` 参数链接；PHP 不保存数据、不使用数据库。

## 部署

1. 将此 `server/` 目录中的 `index.php` 和 `.htaccess` 部署到一个支持 PHP 8.1+、Apache `mod_rewrite` 的虚拟主机文档根目录。
2. 确认虚拟主机允许 `.htaccess` 覆盖 `Options` 和 `FileInfo`，并启用 `mod_rewrite`。
3. 在 PagesCMS「站点配置 → 我帮你搜链接配置」设置：
   - **PHP 服务域名**：此 PHP 虚拟主机的 HTTPS origin。
   - **PHP 路径前缀**：`/go`（需与 `.htaccess` 重写规则对应）。
4. 发布主站静态前端配置。LMGTFY 线路仍直接指向 `https://zh.lmgtfy.com/`，不经过本站 PHP。

## 功能与约束

- 支持 `google`、`bing`、`baidu`、`duckduckgo`、`yahoo` 五种 `engine`，以及最多 300 字符的 `q` 搜索内容。
- 使用固定的搜索引擎 URL 映射；查询值在 HTML 输出时转义，跳转目标参数进行 URL 编码。
- 页面沿用站点黑色遮罩背景及用户指定的引擎 Logo；动画结束后启用搜索按钮，必须由访客主动点击才前往结果。
- 分享 URL 会在浏览器地址栏、历史记录及服务器日志中包含搜索词，不要输入敏感内容。
- 本目录的 PHP 文件不进入 Vite 前端构建产物。此目录只提供本站路线，不能直接托管在 Cloudflare Workers；请放到 PHP 主机。

## 验证

仓库根目录可运行 `npx vitest run src/pages/searchNudgePhp.test.ts` 检查部署文件契约。在 PHP 主机部署后应手工验收有效/无效参数、引擎 Logo 与按钮跳转；本机无 PHP 运行时，因此当前不能执行 `php -l`。
