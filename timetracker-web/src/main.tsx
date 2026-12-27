import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { isTauri } from '@tauri-apps/api/core'
import { Timer } from 'lucide-react'
import './index.css'
import App from './App.tsx'

const apiBase = isTauri() ? 'http://127.0.0.1:5000/api' : '/api'

async function waitForApiReady(): Promise<void> {
  const startedAt = Date.now()

  while (true) {
    try {
      const response = await fetch(`${apiBase}/health`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(1500),
      })
      if (response.ok) break
    } catch {
      // The API sidecar may still be starting.
    }

    await new Promise((resolve) => window.setTimeout(resolve, 350))
  }

  const remainingMinimumTime = 2000 - (Date.now() - startedAt)
  if (remainingMinimumTime > 0) {
    await new Promise((resolve) => window.setTimeout(resolve, remainingMinimumTime))
  }
}

function StartupScreen() {
  return (
    <main className="startup-screen" role="status" aria-live="polite">
      <div className="startup-panel">
        <div className="startup-emblem" aria-hidden="true">
          <span className="startup-orbit startup-orbit-outer" />
          <span className="startup-orbit startup-orbit-inner" />
          <Timer className="startup-timer" />
          <span className="startup-orbit-dot" />
        </div>
        <div className="startup-copy">
          <p className="startup-eyebrow">TIME TRACKER</p>
          <h1>Подготавливаем рабочее пространство</h1>
          <p className="startup-description">Запускаем локальный сервис и загружаем ваши данные</p>
          <div className="startup-progress" aria-hidden="true">
            <span />
          </div>
          <p className="startup-caption">Все данные остаются на этом устройстве</p>
        </div>
      </div>
    </main>
  )
}

const root = createRoot(document.getElementById('root')!)
root.render(<StartupScreen />)

void waitForApiReady().then(() => {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
