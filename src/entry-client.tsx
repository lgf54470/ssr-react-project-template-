import './index.css'
import { StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { SettingsProvider, parseCookieState } from './lib/settings'
import { routes } from './routes'

const router = createBrowserRouter(routes)

hydrateRoot(
  document.getElementById('root') as HTMLElement,
  <StrictMode>
    {/* 从 cookie 恢复 SSR 端使用的初始状态(仅作兜底,localStorage 优先),避免首帧 hydration 不一致 */}
    <SettingsProvider initial={parseCookieState(document.cookie)}>
      <RouterProvider router={router} />
    </SettingsProvider>
  </StrictMode>,
)
