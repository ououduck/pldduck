# RandomPIC PHP API

本服务不使用 `.htaccess` 或 URL 重写。请将本目录中的 `index.php`、`redirect.php`、`config.php` 和 `ecy-`、`ecy-h`、`ecy-v`、`fj`、`ys` 五个子目录完整上传到 `randompic.pldduck.com` 的 PHP 虚拟主机文档根目录。主机需要 PHP 8.1+，并支持目录默认文档 `index.php`（Apache/Nginx 常见默认设置）。

每个接口目录内的 `index.php` 会指定对应接口，再共用根目录的 `redirect.php` 和 `config.php`；不需要改写规则。根路径 `/` 返回接口列表。

在 `config.php` 中编辑：

- `target_origin`：图片文件主机 A，例如 `https://example2.com`。
- `routes` 下各接口映射到目标目录，例如 `ecy-`、`ecy-h` 自动判断设备后映射桌面 `ecy-h` 或手机 `ecy-y`；所有目录名都可以按你的文件服务器调整。
- 每个 route 的 `min` / `max` 是随机图片编号范围，`extension` 是目标图片后缀。配置中 ecy/ys 默认 WebP，fj 默认 JPG；请与实际图片目录的文件名、后缀对应。

接口：`/ecy-h/` 自动识别设备、`/ecy-v/` 固定手机、`/fj/` 风景、`/ys/` 原神。每次请求返回 302 到 `target_origin/目录/随机数.后缀`。设备自动识别优先使用 `Sec-CH-UA-Mobile`，然后回退 User-Agent；桌面/手机的路径布局可以在 `config.php` 修改。

仓库根目录可运行 `npx vitest run src/pages/RandomPicServer.test.ts` 检查服务端部署文件契约。
