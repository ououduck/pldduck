# 服务状态（Better Stack 官方徽章）— AI 修改规则

## 功能概述

服务状态由 Better Stack 托管，站点通过官方 embeddable badge iframe 显示实时整体状态。浏览器不再自行请求 Worker/API、不做轮询，也不维护状态页 URL 配置。

- 首页状态卡第一行展示 `PLDDUCK 整体状态：` 与 Better Stack 官方深色主题整体 iframe；其下展示四个项目的独立 SVG 状态 badge：`PLDDUCK`（`33g4l`）、`PLDDUCK RandomPIC`（`33g50`）、`PLDDUCK DownLoad`（`33g4z`）、`PLDDUCK IMG`（`33g4w`）。
- 独立 badge 通过官方 SVG 链接呈现，点击统一跳转 `https://incidents.betterstack.com/?utm_source=status_badge`；包裹在深色语义卡片内，不用白底。
- 侧栏不展示状态入口，只保留侧栏版权；状态信息仅在首页卡片中出现。
- 无需自建状态探测、Worker 代理、客户端轮询、状态缓存或 Workers 限额提示。

## 规则

1. 首页第一行是整体官方 iframe，随后是四个项目独立状态 badge，项目名称及监控 ID 必须保持与 `StatusWidget.tsx` 一致。
2. 状态显示只使用 Better Stack 提供的徽章，不实现浏览器侧探测或自建轮询。
3. 独立徽章卡片走站点深色 surface 语义，不用白色背景；徽章本身由 Better Stack SVG 提供。
4. 侧栏不得恢复状态入口；状态信息只在首页状态卡展示。
5. 不要在站点配置、Pages CMS 或构建环境变量中新增状态页 URL 字段；官方徽章地址由嵌入代码直接指定。
6. 不得尝试从跨域 iframe 读取或改写内部 DOM/文案。
7. Worker/API 状态代理、状态轮询服务、旧状态入口与 Workers 限额 toast 均已退役；不得恢复已删除实现或对应测试。

官方文档：[Embeddable status badge](https://betterstack.com/docs/uptime/working-with-status-pages/embeddable-status-badge.md)。

## 常见陷阱

- 把官方徽章误当成纯图标：徽章会携带实时状态文字，但文案由 Better Stack 控制。
- 在前端通过同源请求、Worker 代理或计时器另外探测状态：官方 iframe 已是唯一状态来源。
- 把 status URL 配置回填到 `site.config.json`、CMS schema 或 `VITE_*` 环境变量：不再需要这些配置。
- 读取跨域 iframe 内容来复刻文字：受浏览器同源策略限制，且没有必要。

## 破例条款

> 本文件规则为硬性约束。当 AI 认为有必要打破其中任何一条规则时，必须先向用户说明理由并请求授权；获得明确准许后方可实施。
