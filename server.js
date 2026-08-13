import fs from 'node:fs/promises'
import express from 'express'
import { Transform } from 'node:stream'
import zlib from 'node:zlib'

// Constants
const isProduction = process.env.NODE_ENV === 'production'
const port = process.env.PORT || 5173
const base = process.env.BASE || '/'
const ABORT_DELAY = 10000

// Cached production assets
const templateHtml = isProduction
  ? await fs.readFile('./dist/client/index.html', 'utf-8')
  : ''

// Create http server
const app = express()
app.disable('x-powered-by')

// 基础安全响应头:禁止 MIME 嗅探 / 禁止被 iframe 嵌入(防点击劫持) / 收紧 Referrer / 禁用高权限浏览器特性
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  })
  next()
})

// Add Vite or respective production middlewares
/** @type {import('vite').ViteDevServer | undefined} */
let vite
if (!isProduction) {
  const { createServer } = await import('vite')
  vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    base,
  })
  app.use(vite.middlewares)
} else {
  const compression = (await import('compression')).default
  const sirv = (await import('sirv')).default
  // compression 默认 brotli quality=4 与 gzip 几乎无差别(q11 又太慢),取 q9:约再省 7% 传输
  app.use(compression({ brotli: { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } } }))
  // 带内容哈希的静态资源可长期缓存(文件名变更即失效);其余入口文件由 sirv 走 no-cache + ETag 协商
  app.use(base, (req, res, next) => {
    if (req.path.startsWith('/assets/')) {
      res.set('Cache-Control', 'public, max-age=31536000, immutable')
    }
    next()
  })
  app.use(base, sirv('./dist/client', { extensions: [] }))
}

// Serve HTML
app.use('*all', async (req, res) => {
  try {
    // 仅剥离位于 URL 起始处的 base 前缀(原 replace 会误删路径中任意位置的相同子串)
    let url = req.originalUrl
    if (base && base !== '/') {
      url = url.startsWith(base) ? url.slice(base.length) : url
    } else {
      url = url.replace(/^\//, '')
    }

    /** @type {string} */
    let template
    /** @type {import('./src/entry-server.ts').render} */
    let render
    if (!isProduction) {
      // Always read fresh template in development
      template = await fs.readFile('./index.html', 'utf-8')
      template = await vite.transformIndexHtml(url, template)
      render = (await vite.ssrLoadModule('/src/entry-server.tsx')).render
    } else {
      template = templateHtml
      render = (await import('./dist/server/entry-server.js')).render
    }

    let didError = false

    // 注意:render 是 async(内部先 query 路由),onShellReady 可能先于 await 恢复触发,
    // 不能在回调里直接访问 pipe/abort,必须经 renderPromise.then 延迟获取
    const renderPromise = render(url, {
      cookie: req.headers.cookie || '',
      onShellError() {
        res.status(500)
        res.set({ 'Content-Type': 'text/html', 'Cache-Control': 'no-cache' })
        res.send('<h1>Something went wrong</h1>')
      },
      onShellReady() {
        renderPromise.then(({ pipe, statusCode }) => {
          res.status(didError ? 500 : (statusCode ?? 200))
          // SSR 输出为动态内容,禁止被代理/浏览器启发式缓存
          res.set({ 'Content-Type': 'text/html', 'Cache-Control': 'no-cache' })

          const [htmlStart, htmlEnd] = template.split(`<!--app-html-->`)

          const transformStream = new Transform({
            transform(chunk, encoding, callback) {
              res.write(chunk, encoding)
              callback()
            },
          })
          transformStream.on('finish', () => {
            res.write(htmlEnd)
            res.end()
          })

          res.write(htmlStart)
          pipe(transformStream)
        })
      },
      onError(error) {
        didError = true
        console.error(error)
      },
    })

    const { abort } = await renderPromise
    setTimeout(() => abort(), ABORT_DELAY)
  } catch (e) {
    vite?.ssrFixStacktrace(e)
    console.error(e)
    if (res.headersSent) {
      // 响应已开始写出,无法再改状态码,直接结束连接
      res.end()
    } else {
      res.status(500)
      res.set({ 'Content-Type': 'text/html' })
      // 生产环境不向客户端泄露内部错误详情(堆栈/文件路径),仅记录服务端日志;开发环境保留堆栈便于调试
      if (isProduction) {
        res.send('<h1>Internal Server Error</h1>')
      } else {
        res.send(`<pre>${e.stack ?? String(e)}</pre>`)
      }
    }
  }
})

// Start http server
app.listen(port, () => {
  console.log(`Server started at http://localhost:${port}`)
})