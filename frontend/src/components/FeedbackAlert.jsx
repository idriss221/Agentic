import { IconeAlerte, IconeCheck, IconeFermer, IconeInfo } from './Icons'

/**
 * Alerte colorée par type de retour.
 * Affiche le code HTTP, le code métier et le message du serveur pour les erreurs API.
 */
export default function FeedbackAlert({ feedback, onClose }) {
  if (!feedback) return null

  const { type = 'error', titre, message, status, code } = feedback
  const Icone = type === 'success' ? IconeCheck : type === 'info' ? IconeInfo : IconeAlerte
  const codeClass = code ? ` alert--code-${String(code).toLowerCase().replace(/[^a-z0-9]+/g, '_')}` : ''

  return (
    <div
      className={`alert alert--${type}${codeClass}`}
      role={type === 'error' ? 'alert' : 'status'}
    >
      <span className="alert__icon">
        <Icone />
      </span>
      <div className="alert__body">
        <p className="alert__title">{titre}</p>
        {(status !== undefined || code) && (
          <div className="alert__codes">
            {status !== undefined && (
              <span className="alert__code-chip">HTTP {status}</span>
            )}
            {code && <span className="alert__code-chip alert__code-chip--code">{code}</span>}
          </div>
        )}
        {message && <p className="alert__message">{message}</p>}
      </div>
      {onClose && (
        <button
          type="button"
          className="alert__close"
          onClick={onClose}
          aria-label="Fermer le message"
        >
          <IconeFermer />
        </button>
      )}
    </div>
  )
}
