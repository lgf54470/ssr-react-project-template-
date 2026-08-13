# AGENTS.md — SSR React 项目开发规范

> 供 AI 编码代理与开发者共同遵守的强制性规范,经验源自本模板实际修复的安全/逻辑问题
> (见 git 提交历史 b04c5b3 起)。违反"安全红线"的代码一律禁止合入。

## 1. 技术栈与架构(勿擅自替换)

- Vite 8 + React 19 流式 SSR(`renderToPipeableStream`),React Router 8 library mode
- Express 5 生产服务器(`sirv` 静态资源 + `compression`)
- Tailwind CSS 4 + shadcn/ui(base-ui 变体)

## 2. 强制约束

1. **shadcn 组件严禁手写**:一律 `npx shadcn@latest add ...` 安装,与官方保持一致。
2. **持久化状态双写**:localStorage 与 cookie 必须同时写入;读取时 localStorage 优先、cookie 兜底。
3. **存储值必须白名单校验**:cookie/localStorage 可被用户篡改,凡读入状态的字符串(locale/theme/
   外观/侧边栏)先按固定取值集合校验,非法值回退默认——否则会导致页面崩溃或状态与 DOM 脱节。
4. **cookie 解析必须安全解码**:`decodeURIComponent` 遇 `%zz` 等非法编码会抛 `URIError` 拖垮整个
   SSR,必须 try/catch 后忽略该值。
5. **SSR 与客户端首帧一致**:服务端从请求 cookie 解析初始状态;客户端入口同样从 cookie 恢复
   (localStorage 优先);`index.html` PREPAINT 脚本负责 hydration 前应用主题/外观。

## 3. 安全红线(禁止)

- **禁止向客户端返回错误堆栈/内部细节**:生产环境 500 只返回通用文案,详情仅记录服务端日志。
- **禁止关闭安全响应头 / 重新启用 `X-Powered-By`**:
  `X-Content-Type-Options: nosniff`、`X-Frame-Options: SAMEORIGIN`、`Referrer-Policy`、`Permissions-Policy`。
- **禁止将未校验的用户输入拼进 DOM**:class 名、`dangerouslySetInnerHTML`、内联样式、`href`
  均不得拼接不可信数据(防 XSS / class 注入)。
- **禁止 `eval` / `new Function` / 动态执行用户输入**。
- **新增 cookie 必须带 `SameSite=Lax`**;敏感 cookie 再加 `Secure`。
- **禁止在客户端代码、日志、注释中硬编码或泄露令牌/密钥**。
- **路由表必须有 `*` 兜底 404 页**,禁止未知路径返回 200 空页面。

## 4. 性能要求

1. **保持流式 SSR 不阻塞**:shell 就绪前不得 `await` 阻塞;`pipe`/`abort` 只能在 `onShellReady`
   后经 `renderPromise.then` 获取(回调可能先于 await 恢复触发)。
2. **必须设置 `ABORT_DELAY` 超时中止**流式渲染,防止连接挂死。
3. 页面默认同步渲染;需要代码分割时用动态 `import()` 或 react-router `route.lazy`
   (SSR query 会 await 懒加载,保证 HTML 完整),客户端 chunk 不宜超 500 kB,按依赖拆分 vendor。
   **route.lazy 与 SSR 并用时,客户端入口必须在 hydrateRoot 前等待 `router.state.initialized`**
   (带超时兜底),否则 RouterProvider 首帧与 SSR 不一致,hydration 失败产生重复 DOM、事件全部失效。
4. 避免高频同步写 localStorage/cookie,状态写入尽量合并。
5. 依赖放置正确:构建期工具(shadcn CLI 等)放 `devDependencies`。
6. **缓存策略**:带内容哈希的静态资源必须 `Cache-Control: public, max-age=31536000, immutable`;
   SSR HTML 必须 `no-cache`(动态内容禁止启发式缓存);生产压缩启用 brotli(quality 9,默认 q4 与
   gzip 无差别、q11 过慢),并保留 gzip 兜底。

## 5. 逻辑正确性红线

1. **hydration mismatch 零容忍**:SSR 输出与客户端首次渲染必须一致;改状态读取逻辑必须同步修改
   SSR 端 cookie 解析、客户端初始状态与 PREPAINT 脚本三处。
2. **事件处理必须覆盖取消路径**:拖拽/指针类交互要处理 `pointercancel`/`lostpointercapture`,
   监听器、全局 class 与状态必须有对应清理,防止交互永久卡死。
3. **可受外部输入的状态必须钳制**:数值(如侧边栏宽度)写入前按 [min, max] 钳制并取整。
4. **存储格式与状态类型必须一致**:如圆角存像素串 `0.5rem`,读回时必须映射回枚举值,禁止直接
   把存储串当状态用。
5. **URL/base 剥离用前缀匹配**(`startsWith` + `slice`),禁止 `replace` 误删路径中相同子串。
6. **新增文案必须补齐 zh-CN / zh-TW / en 三语言字典**,`t()` 引用的 key 必须存在。

## 6. 提交前检查清单

- [ ] `npx tsc -b` 通过
- [ ] `npm run build` 通过
- [ ] 生产模式启动后 curl 验证:正常页、404 页、非法 cookie、安全响应头
- [ ] `git status` 干净;一项修复一个 commit,提交信息说明问题与影响
