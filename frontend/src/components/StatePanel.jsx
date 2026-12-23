import { IconeAlerte, IconeActualiser, IconeInfo } from './Icons'

/** Panneau d'état unifié : chargement, erreur ou vide. */
export default function StatePanel({
  etat = 'vide',
  titre,
  description,
  onRetry,
  compact = false,
}) {
  if (etat === 'loading') {
    return (
      <div className={`state-panel ${compact ? 'state-panel--compact' : ''}`} role="status">
        <div className="skeleton-lines" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <p className="state-panel__text">{titre || 'Chargement des données…'}</p>
      </div>
    )
  }

  const estErreur = etat === 'error'
  return (
    <div
      className={`state-panel ${compact ? 'state-panel--compact' : ''} ${
        estErreur ? 'state-panel--error' : ''
      }`}
      role={estErreur ? 'alert' : 'status'}
    >
      <span className="state-panel__icon">
        {estErreur ? <IconeAlerte size={22} /> : <IconeInfo size={22} />}
      </span>
      <p className="state-panel__title">{titre}</p>
      {description && <p className="state-panel__description">{description}</p>}
      {estErreur && onRetry && (
        <button type="button" className="btn btn--secondary btn--sm" onClick={onRetry}>
          <IconeActualiser size={15} />
          Réessayer
        </button>
      )}
    </div>
  )
}
