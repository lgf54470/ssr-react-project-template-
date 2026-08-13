# SSR React Project Template

基于 `create vite-extra@latest`(ssr-react-streaming-ts 变体)的 **Vite SSR + React 19 流式渲染**管理后台模板,与参考项目采用相同的 App Shell 布局:可拖拽/可折叠侧边栏、毛玻璃顶栏、单一内容滚动区、主题设置面板、三语言 i18n。

## 技术栈

- **Vite 8 + React 19**(`renderToPipeableStream` 流式 SSR)
- **React Router 8**(library mode:服务端 `createStaticHandler` / `createStaticRouter`,客户端 `createBrowserRouter`)
- **Tailwind CSS 4**(`@tailwindcss/vite` 插件,无配置文件)
- **shadcn/ui**(base-ui 变体,`npx shadcn@latest` CLI 安装,严禁手写)
- **Express 5**(生产服务器,`sirv` 静态资源 + `compression`)

## 快速开始

```bash
npm install
npm run dev        # 开发(Express + Vite middleware,流式 SSR)
npm run build      # tsc -b + 客户端/服务端双构建
npm run preview    # 生产模式运行(dist/)
```

## 目录结构

```
├── index.html                 # HTML 模板(PREPAINT 首帧脚本 + html 默认类)
├── server.js                  # Express 服务器(流式 pipe、cookie 透传)
├── vite.config.ts             # react + tailwindcss 插件、@ 别名
└── src/
    ├── entry-server.tsx       # SSR 入口:static handler + 流式渲染
    ├── entry-client.tsx       # 客户端入口:hydrateRoot + BrowserRouter
    ├── routes.tsx             # 9 条路由(1 layout + 8 页面)
    ├── index.css              # zinc 令牌 + 8 套风格 + 调色板 + 无动画规则
    ├── style-*.css            # 8 套组件风格(nova/vega/maia/lyra/mira/luma/sera/rhea)
    ├── theme-palettes.css     # 调色板
    ├── lib/
    │   ├── settings.tsx       # SettingsContext(语言/主题/外观/侧边栏,localStorage + cookie 双写)
    │   ├── i18n.ts            # 三语言字典(zh-CN/zh-TW/en)
    │   ├── nav.ts             # 侧边栏导航配置
    │   └── preview-icons.ts   # 参考项目 SVG 预览图标
    ├── components/
    │   ├── app-shell.tsx      # SidebarProvider + 唯一滚动区
    │   ├── sidebar-nav.tsx    # 侧边栏(团队下拉/拖拽调宽/文档二级菜单)
    │   ├── app-header.tsx     # 56px 顶栏(语言/主题/设置/退出)
    │   ├── theme-settings.tsx # 主题设置面板(Sheet)
    │   ├── theme-toggle.tsx   # system/light/dark ToggleGroup
    │   └── ui/                # shadcn CLI 生成的 15 个组件
    └── pages/                 # 9 个页面(仪表盘/渠道/令牌/日志/系统/文档×4)
```

## 关键实现

- **SSR 状态一致**:持久化状态(language/theme/appearance/sidebar)写入 `localStorage + cookie`;服务端从请求 cookie 解析初始状态,客户端首次渲染读 localStorage,两边一致,无 hydration mismatch。
- **首帧无闪烁**:`index.html` 内联 PREPAINT 脚本,在 hydration 前应用主题/语言/外观/侧边栏。
- **全局无动画**:`* { animation: none !important; transition: none !important; backdrop-filter: none !important }`。
- **offcanvas 折叠**:`[data-slot="sidebar"][data-collapsible="offcanvas"] { width: 0 }`,全屏布局下内容区占满。

## 注意事项

- 本模板由 `create vite-extra@latest` 的 **Streaming + TypeScript** 变体生成;Suspense 流式能力保留,但本项目页面均为同步渲染。
- 所有 shadcn 组件通过 `npx shadcn@latest add ...` 安装,勿手写以免与官方不一致。
