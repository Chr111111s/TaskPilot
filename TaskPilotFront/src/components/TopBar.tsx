import type { ReactNode } from 'react'
import { AppLink } from './AppLink'

type StatusState = 'loading' | 'success' | 'error'

interface TopBarProps {
  action?: ReactNode
  statusState?: StatusState
  statusLabel?: string
  endpoint?: string
}

export function TopBar({ action, statusState, statusLabel, endpoint }: TopBarProps) {
  return (
    <header className="topbar">
      <AppLink className="wordmark" to="/" aria-label="TaskPilot, inicio">
        TASKPILOT<span>/</span>
      </AppLink>

      <div className="topbar-actions">
        {action}

        {statusState && statusLabel && (
          <div className="topbar-status" aria-live="polite">
            <span className={`status-dot status-dot--${statusState}`} aria-hidden="true" />
            <span className="topbar-status__text">{statusLabel}</span>
            {endpoint && (
              <>
                <span className="topbar-status__divider" aria-hidden="true" />
                <span className="topbar-status__endpoint">{endpoint}</span>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
