import type { ReactNode } from 'react'
import { AppLink } from './AppLink'
import type { User } from '../types/user'

type StatusState = 'loading' | 'success' | 'error'

interface TopBarProps {
  action?: ReactNode
  statusState?: StatusState
  statusLabel?: string
  endpoint?: string
  user?: User | null
  onLogout?: () => void
}

export function TopBar({ action, statusState, statusLabel, endpoint, user, onLogout }: TopBarProps) {
  return (
    <header className="topbar">
      <AppLink className="wordmark" to="/" aria-label="TaskPilot, inicio">
        TASKPILOT<span>/</span>
      </AppLink>

      <div className="topbar-actions">
        {action}

        {user && (
          <div className="topbar-session">
            <span className="topbar-session__identity">
              <strong>{user.name}</strong>
              <span>
                <b>{user.role}</b> · {user.email}
              </span>
            </span>
            {onLogout && (
              <button className="topbar-logout" type="button" onClick={onLogout}>
                Salir
              </button>
            )}
          </div>
        )}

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
