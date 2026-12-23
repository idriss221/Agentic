import { getRoleLabel } from '../config/identites'

/** Badge coloré du rôle courant (TRESORIERE / PRESIDENTE / MEMBRE). */
export default function RoleBadge({ role, compact = false }) {
  const normalized = role ? String(role).trim().toUpperCase() : 'INCONNU'
  const classe = `role-badge role-badge--${normalized.toLowerCase()}`
  return (
    <span className={classe} title={`Rôle : ${getRoleLabel(normalized)}`}>
      <span className="role-badge__dot" aria-hidden="true" />
      {compact ? normalized : getRoleLabel(normalized)}
    </span>
  )
}
