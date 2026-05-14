import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import {
  applyResolvedTheme,
  getStoredThemePref,
  resolveTheme,
} from './lib/theme'
import './index.css'
import App from './App.tsx'

applyResolvedTheme(resolveTheme(getStoredThemePref()))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

registerSW({ immediate: true })
