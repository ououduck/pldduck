# RandomPIC PHP API

本服务不使用 `.htaccess` 或 URL 重写。请将本目录中的 `index.php`、`redirect.php`、`config.php` 和 `ecy-h`、`ecy-v`、`ys`、`yscos`、`jk`、`hs`、`bs` 七个子目录完整上传到 `randompic.pldduck.com` 的 PHP 虚拟主机文档根目录。主机需要 PHP 8.1+，并支持目录默认文档 `index.php`（Apache/Nginx 常见默认设置）。

每个接口目录内的 `index.php` 会指定对应接口，再共用根目录的 `redirect.php` 和 `config.php`；不需要改写规则。根路径 `/` 返回接口列表。

在 `config.php` 中编辑：

- `target_origin`：图片文件主机，例如 `https://example2.com`。
- `routes` 下各接口映射到目标目录；`ecy-h` 固定使用电脑图片目录，`ecy-v` 固定使用手机图片目录，其他接口目录名称可按文件服务器情况调整。
- 每个 route 的 `min` / `max` 是随机图片编号范围，`extension` 是目标图片后缀；当前配置中的图片接口均使用 WebP。请与实际图片目录中的文件名、后缀对应。

接口：`/ecy-h/` 为电脑二次元图，`/ecy-v/` 为手机二次元图，`/ys/` 为原神；`/yscos/`、`/jk/`、`/hs/`、`/bs/` 也作为配置中的独立图片接口提供。每次请求返回 302 到 `target_origin/目录/随机数.后缀`。接口不检查设备类型；需要电脑或手机图片时，请访问对应的独立接口。

仓库根目录可运行 `npx vitest run src/pages/RandomPicServer.test.ts` 检查服务端部署文件契约。
