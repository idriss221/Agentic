import { IDENTITES } from '../config/identites'
import { IconeActualiser, IconeFeuille } from './Icons'
import RoleBadge from './RoleBadge'

export default function Header({ identite, onUserChange, onRefresh, isLoading }) {
  const estMembre = identite.role === 'MEMBRE'

  return (
    <header className="site-header">
      <div className="site-header__inner container">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true">
            <IconeFeuille size={23} />
          </span>
          <div className="brand__text">
            <span className="brand__title">Caisse Sociale</span>
            <span className="brand__subtitle">Groupement Femmes Espoir</span>
          </div>
        </div>

        <nav className="main-nav" aria-label="Navigation principale">
          <a href="#tableau-de-bord">Tableau de bord</a>
          <a href="#enregistrement">Cotisation</a>
          <a href="#historique">Historique</a>
          {!estMembre && <a href="#audit">Journal d&apos;audit</a>}
        </nav>

        <div className="role-switcher">
          <div className="role-switcher__field">
            <label htmlFor="simulated-user" className="role-switcher__label">
              Profil simulé
            </label>
            <select
              id="simulated-user"
              className="select select--header"
              value={identite.id}
              onChange={(e) => onUserChange(e.target.value)}
              aria-label="Choisir le profil simulé"
            >
              {IDENTITES.map((profil) => (
                <option key={profil.id} value={profil.id}>
                  {profil.nom} · {profil.libelleRole}
                </option>
              ))}
            </select>
          </div>
          <RoleBadge role={identite.role} />
          <button
            type="button"
            className="btn btn--refresh"
            onClick={onRefresh}
            disabled={isLoading}
            title="Recharger toutes les données"
          >
            <IconeActualiser size={16} className={isLoading ? 'spin' : ''} />
            <span>Actualiser</span>
          </button>
        </div>
      </div>
    </header>
  )
}
