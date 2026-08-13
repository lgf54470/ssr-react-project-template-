import './index.css'
import { StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { SettingsProvider, parseCookieState } from './lib/settings'
import { routes } from './routes'

async function main() {
  const router = createBrowserRouter(routes)

  // route.lazy 路由模块的加载在 router 初始化阶段异步进行:若在初始化完成前 hydrateRoot,
  // RouterProvider 首帧与 SSR 输出不一致,hydration 会失败并产生重复 DOM(事件绑定全部失效,
  // 表现为右上角主题切换无响应)。等待初始化完成(含匹配路由 lazy 模块加载)后再 hydrate,
  // 保证客户端首帧与 SSR 输出完全一致;10s 超时兜底,避免加载异常时页面永远不可交互。
  if (!router.state.initialized) {
    await new Promise<void>((resolve) => {
      let settled = false
      const unsub = router.subscribe((state) => {
        if (state.initialized && !settled) {
          settled = true
          unsub()
          resolve()
        }
      })
      setTimeout(() => {
        if (!settled) {
          settled = true
          unsub()
          resolve()
        }
      }, 10000)
    })
  }

  hydrateRoot(
    document.getElementById('root') as HTMLElement,
    <StrictMode>
      {/* 从 cookie 恢复 SSR 端使用的初始状态(仅作兜底,localStorage 优先),避免首帧 hydration 不一致 */}
      <SettingsProvider initial={parseCookieState(document.cookie)}>
        <RouterProvider router={router} />
      </SettingsProvider>
    </StrictMode>,
  )
}

void main()
