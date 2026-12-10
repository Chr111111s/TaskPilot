import type { CSSProperties } from 'react'
import type { Role } from '../types/role'
import { getRoleDetail } from '../utils/roleDetails'

interface RoleCardProps {
  role: Role
  index: number
}

export function RoleCard({ role, index }: RoleCardProps) {
  const detail = getRoleDetail(role.name)
  const isTopRole = role.name === 'SUPERADMIN'

  return (
    <li
      className={`role-station${isTopRole ? ' role-station--top' : ''}`}
      style={{ '--index': index } as CSSProperties}
    >
      <span className="role-marker" aria-hidden="true">
        {String(detail.scope).padStart(2, '0')}
      </span>

      <article className="role-card">
        <header className="role-card__header">
          <span className="role-code">{role.name}</span>
          <h2>{detail.title}</h2>
        </header>

        <p className="role-description">{detail.description}</p>
         <p className="role-description">{detail.description}</p>

        <ul className="role-tags" aria-label={`Alcance de ${detail.title}`}>
          {detail.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>

        <div className="role-scope">
          <span className="role-scope__label">Alcance</span>
          <span className="role-scope__ticks" aria-hidden="true">
            {[1, 2, 3].map((tick) => (
              <span key={tick} className={tick <= detail.scope ? 'is-filled' : ''} />
            ))}
          </span>
          <span className="role-scope__value">{detail.scope}/3</span>
        </div>
      </article>
    </li>
  )
}
