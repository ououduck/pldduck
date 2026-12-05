# 我帮你搜 PHP 后端

本站参数链接使用 PHP 主机文档根目录的 `index.php`，不需要 URL 重写规则或 `.htaccess`。PHP 不保存数据、不使用数据库。

## 部署

1. 将本目录 `server/index.php` 复制为 PHP 虚拟主机文档根目录的 `index.php`（即直接访问 `https://wbns.pldduck.com/?engine=...&q=...`）。主机需支持 PHP 8.1+。
2. 在 PagesCMS「站点配置 → 我帮你搜链接配置」设置 PHP 服务域名 origin，并将路径前缀设为 `/`。
3. 发布主站静态前端。LMGTFY 线路仍直接访问 `https://zh.lmgtfy.com/`，不经过本站 PHP。

## 功能与约束

- 支持 `google`、`bing`、`baidu`、`duckduckgo`、`yahoo` 五种 `engine` 以及最多 300 个字符的 `q`。
- 使用固定引擎目标地址、转义 HTML 输出并编码查询参数。
- 保留黑色遮罩背景、引擎 Logo 与动画；动画完成后才启用搜索按钮，且必须由访客主动点击才能前往搜索结果。
- 查询词位于 URL 中，会出现在浏览器历史及服务器日志，请勿填写敏感信息。
- 本目录 PHP 只提供本站引导页，不进入 Vite 构建产物；请部署至 PHP 主机。

仓库根目录可运行 `npx vitest run src/pages/searchNudgePhp.test.ts` 检查部署文件契约。本机未安装 PHP CLI，因此未运行 `php -l`。
