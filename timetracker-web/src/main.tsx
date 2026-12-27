import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { isTauri } from '@tauri-apps/api/core'
import { settingsApi } from './api/endpoints'
import { cacheStartupTheme, readStartupTheme, THEMES } from './components/themes'
import './index.css'
import App from './App.tsx'

const cachedTheme = readStartupTheme()
document.documentElement.setAttribute('data-theme', cachedTheme ?? 'slate')

const apiBase = isTauri() ? 'http://127.0.0.1:5000/api' : '/api'

async function waitForApiReady(): Promise<void> {
  while (true) {
    try {
      const response = await fetch(`${apiBase}/health`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(1500),
      })
      if (response.ok) return
    } catch {
      // The API sidecar may still be starting.
    }

    await new Promise((resolve) => window.setTimeout(resolve, 350))
  }
}

let showingStartup = true

async function applySavedTheme(): Promise<void> {
  try {
    const { theme } = await settingsApi.get()
    let savedTheme = THEMES.find((candidate) => candidate.id === theme)?.id
    if (!savedTheme) {
      try {
        const legacyTheme = localStorage.getItem('app-color-theme')
        savedTheme = THEMES.find((candidate) => candidate.id === legacyTheme)?.id
      } catch {
        // Use the default when local storage is unavailable.
      }
    }
    savedTheme ??= 'slate'
    if (showingStartup) {
      document.documentElement.setAttribute('data-theme', savedTheme)
      cacheStartupTheme(savedTheme)
    }
  } catch {
    // The app can still open with its cached or default theme if settings are unavailable.
  }
}

function StartupScreen() {
  return (
    <main className="startup-screen" role="status" aria-live="polite">
      <div className="startup-content">
        <div className="startup-copy">
          <h1>TimeTracker</h1>
          <div className="startup-status">
            <span className="startup-status-dot" aria-hidden="true" />
            Подготовка приложения
          </div>
        </div>
        <div className="startup-visual" aria-hidden="true">
          <span className="startup-ring" />
          <div className="startup-bars"><span /><span /><span /><span /></div>
        </div>
      </div>
    </main>
  )
}

const root = createRoot(document.getElementById('root')!)
const startupStartedAt = Date.now()
root.render(<StartupScreen />)

if (isTauri()) void applySavedTheme()
void (async () => {
  await waitForApiReady()
  if (!isTauri()) void applySavedTheme()

  const remainingMinimumTime = 2000 - (Date.now() - startupStartedAt)
  if (remainingMinimumTime > 0) {
    await new Promise((resolve) => window.setTimeout(resolve, remainingMinimumTime))
  }

  showingStartup = false
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})()
