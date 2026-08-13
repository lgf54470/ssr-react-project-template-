import { StrictMode } from 'react'
import {
  type RenderToPipeableStreamOptions,
  renderToPipeableStream,
} from 'react-dom/server'
import {
  createStaticHandler,
  createStaticRouter,
  StaticRouterProvider,
} from 'react-router'
import { SettingsProvider, parseCookieState } from './lib/settings'
import { routes } from './routes'

export interface RenderOptions extends RenderToPipeableStreamOptions {
  /** 请求 Cookie,用于恢复持久化状态(语言/主题/外观/侧边栏),避免 hydration mismatch */
  cookie?: string
}

export type RenderResult = ReturnType<typeof renderToPipeableStream> & {
  statusCode: number
}

export async function render(url: string, options?: RenderOptions): Promise<RenderResult> {
  // React Router library-mode SSR(与 remix 模板同款 data router)
  const { query, dataRoutes } = createStaticHandler(routes)
  // server.js 传入的 url 可能不带前导斜杠(base='/' 时被 replace 吃掉),补回避免 host 解析错误
  const request = new Request('http://localhost/' + url.replace(/^\/+/, ''))
  const context = await query(request)
  if (context instanceof Response) {
    throw new Error('Unexpected redirect: ' + context.status)
  }
  const router = createStaticRouter(dataRoutes, context)

  // 未匹配任何业务路由时(命中 * 兜底)返回 404 状态码,而非 200
  const statusCode = context.matches.some((m) => m.route.path === '*') ? 404 : 200

  const stream = renderToPipeableStream(
    <StrictMode>
      <SettingsProvider initial={parseCookieState(options?.cookie ?? '')}>
        <StaticRouterProvider router={router} context={context} />
      </SettingsProvider>
    </StrictMode>,
    options,
  )
  return { ...stream, statusCode }
}