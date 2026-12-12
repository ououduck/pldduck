# 服务状态（Better Stack 官方徽章）— AI 修改规则

## 功能概述

服务状态由 Better Stack 托管，站点通过官方 embeddable badge iframe 显示实时整体状态。浏览器不再自行请求 Worker/API、不做轮询，也不维护状态页 URL 配置。

- 官方徽章地址：`https://status.pldduck.com/badge?theme=dark`
- iframe 尺寸：250 × 30，`frameborder="0"`、`scrolling="no"`，并按官方指引设置 `color-scheme: normal`。
- 徽章自身展示整体状态与对应文字；文字内容由官方页面决定（例如 `All services are online`），本站无法改写跨域 iframe 内文案。
- 无需自建状态探测、Worker 代理、客户端轮询、状态缓存或 Workers 限额提示。

## 规则

1. 状态展示使用 Better Stack 官方 iframe 徽章，保留官方实时状态文字，不要再实现浏览器侧探测或自建轮询。
2. 不要在站点配置、Pages CMS 或构建环境变量中新增状态页 URL 字段；官方徽章地址由嵌入代码直接指定。
3. 不得尝试从跨域 iframe 读取或改写内部 DOM/文案。若官方徽章暂时无法显示，保留 iframe 及其外围页面结构，不得伪造一个实时状态作为替代。
4. 官方 iframe 的尺寸、主题与安全策略变更需核对 Better Stack 官方嵌入文档。深色主题使用 `theme=dark`，必要时保留 `color-scheme: normal`。
5. Worker/API 状态代理、状态轮询服务、旧状态入口与 Workers 限额 toast 均已退役；不得恢复已删除实现或对应测试。

官方文档：[Embeddable status badge](https://betterstack.com/docs/uptime/working-with-status-pages/embeddable-status-badge.md)。

## 常见陷阱

- 把官方徽章误当成纯图标：徽章会携带实时状态文字，但文案由 Better Stack 控制。
- 在前端通过同源请求、Worker 代理或计时器另外探测状态：官方 iframe 已是唯一状态来源。
- 把 status URL 配置回填到 `site.config.json`、CMS schema 或 `VITE_*` 环境变量：不再需要这些配置。
- 读取跨域 iframe 内容来复刻文字：受浏览器同源策略限制，且没有必要。

## 破例条款

> 本文件规则为硬性约束。当 AI 认为有必要打破其中任何一条规则时，必须先向用户说明理由并请求授权；获得明确准许后方可实施。
