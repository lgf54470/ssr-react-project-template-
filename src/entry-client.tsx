import './index.css'
import { StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { SettingsProvider } from './lib/settings'
import { routes } from './routes'

const router = createBrowserRouter(routes)

hydrateRoot(
  document.getElementById('root') as HTMLElement,
  <StrictMode>
    <SettingsProvider>
      <RouterProvider router={router} />
    </SettingsProvider>
  </StrictMode>,
)
