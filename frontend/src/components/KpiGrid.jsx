import { formatFCFA, formatNombre } from '../utils/format'
import { IconeCoffre, IconeInfo, IconeListe, IconePersonnes } from './Icons'
import StatePanel from './StatePanel'

export default function KpiGrid({
  role,
  soldesState,
  cotisationsState,
  onRefresh,
}) {
  const estMembre = role === 'MEMBRE'
  const soldes = soldesState.payload || {}
  const cotisations = cotisationsState.payload || {}
  const isLoading = soldesState.loading || cotisationsState.loading

  if (isLoading && !soldesState.payload && !cotisationsState.payload) {
    return (
      <div className="kpi-grid" aria-label="Indicateurs de la caisse">
        {[0, 1, 2].map((index) => (
          <div className="kpi-card kpi-card--skeleton" key={index}>
            <div className="skeleton-lines" aria-hidden="true">
              <span />
              <span />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (soldesState.error && cotisationsState.error) {
    return (
      <StatePanel
        etat="error"
        titre="Impossible de charger les indicateurs"
        description={
          soldesState.error.status === 0 || cotisationsState.error.status === 0
            ? 'Le serveur de la caisse ne répond pas. Démarrez l’API puis réessayez.'
            : soldesState.error.message || cotisationsState.error.message
        }
        onRetry={onRefresh}
      />
    )
  }

  const soldeGlobal = soldes.soldeGlobal ?? cotisations.soldeGlobal
  // Pour une MEMBRE, le nombre de cotisations doit refléter SES opérations uniquement.
  const nombreCotisations = estMembre
    ? cotisations.nombreCotisations
    : (cotisations.nombreCotisations ?? soldes.nombreCotisations)
  const nombreMembresActives =
    cotisations.nombreMembresActives ?? soldes.nombreMembresActives
  const soldePersonnel = cotisations.soldePersonnel

  const cartes = [
    {
      id: 'solde-global',
      label: 'Solde global de la caisse',
      valeur: formatFCFA(soldeGlobal),
      legende: estMembre
        ? 'Montant agrégé, sans détail des autres membres'
        : 'Total des versements enregistrés',
      Icone: IconeCoffre,
      variante: 'principale',
    },
    {
      id: 'nombre-cotisations',
      label: estMembre ? 'Mes cotisations' : 'Nombre de cotisations',
      valeur: formatNombre(nombreCotisations),
      legende: estMembre
        ? 'Opérations vous concernant uniquement'
        : 'Versements enregistrés dans la caisse',
      Icone: IconeListe,
    },
    {
      id: 'membres-actives',
      label: 'Membres actives',
      valeur: formatNombre(nombreMembresActives),
      legende: 'Participantes au groupement',
      Icone: IconePersonnes,
    },
  ]

  if (estMembre) {
    cartes.push({
      id: 'solde-personnel',
      label: 'Mon solde personnel',
      valeur: formatFCFA(soldePersonnel),
      legende: 'Cumul de vos propres épargnes',
      Icone: IconeCoffre,
      variante: 'personnelle',
    })
  }

  return (
    <>
      {estMembre && (
        <div className="notice notice--info" role="note">
          <IconeInfo size={18} />
          <p>
            <strong>Vue personnelle et solde global anonyme.</strong> Le solde global de la
            caisse est affiché à titre agrégé : seules vos propres opérations sont visibles
            dans l&apos;historique.
          </p>
        </div>
      )}
      {(soldesState.error || cotisationsState.error) && (
        <div className="notice notice--warning" role="status">
          <p>
            Certaines données n&apos;ont pas pu être actualisées ; les valeurs indisponibles
            sont indiquées par « — ».
          </p>
        </div>
      )}
      <div className="kpi-grid" aria-label="Indicateurs de la caisse">
        {cartes.map(({ id, label, valeur, legende, Icone, variante }, index) => (
          <article
            key={id}
            className={`kpi-card ${variante ? `kpi-card--${variante}` : ''}`}
            style={{ '--cascade-delay': `${index * 60}ms` }}
          >
            <div className="kpi-card__top">
              <span className="kpi-card__label">{label}</span>
              <span className="kpi-card__icon" aria-hidden="true">
                <Icone size={18} />
              </span>
            </div>
            <p className="kpi-card__value">{valeur}</p>
            <p className="kpi-card__legend">{legende}</p>
          </article>
        ))}
      </div>
    </>
  )
}
