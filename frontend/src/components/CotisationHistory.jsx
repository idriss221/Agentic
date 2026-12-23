import {
  formatActeur,
  formatDate,
  formatFCFA,
  formatMembre,
  pick,
} from '../utils/format'
import StatePanel from './StatePanel'

export default function CotisationHistory({ role, state, onRetry }) {
  const estMembre = role === 'MEMBRE'
  const items = state.items || []
  const enregistreurPar = (row) => {
    const brut = pick(row, [
      'enregistrePar',
      'enregistreePar',
      'enregistréePar',
      'createdBy',
      'acteur',
      'auteur',
      'userId',
    ])
    const roleActeur = pick(row, ['enregistreParRole', 'acteurRole', 'roleActeur'], '')
    return formatActeur(brut === '—' ? null : brut, roleActeur === '—' ? '' : roleActeur)
  }

  return (
    <section id="historique" className="section-card" aria-labelledby="titre-historique">
      <div className="section-card__header">
        <div>
          <span className="eyebrow">Registre des versements</span>
          <h2 id="titre-historique">
            {estMembre ? 'Mes épargnes' : 'Historique des épargnes'}
          </h2>
          <p className="section-card__subtitle">
            {estMembre
              ? 'Vue strictement personnelle : seules vos opérations apparaissent ici.'
              : 'Ensemble des cotisations et épargnes enregistrées pour le groupement.'}
          </p>
        </div>
        <span className={`pill ${estMembre ? 'pill--slate' : 'pill--green'}`}>
          {estMembre ? 'Vue personnelle' : 'Vue globale'}
        </span>
      </div>

      {state.loading && !state.items?.length ? (
        <StatePanel etat="loading" titre="Chargement de l’historique…" />
      ) : state.error ? (
        <StatePanel
          etat="error"
          titre="Impossible de charger l’historique"
          description={state.error.message}
          onRetry={onRetry}
        />
      ) : items.length === 0 ? (
        <StatePanel
          etat="vide"
          titre={estMembre ? 'Aucune épargne à votre nom' : 'Aucune cotisation enregistrée'}
          description={
            estMembre
              ? 'Vos versements apparaîtront ici dès leur enregistrement par la Trésorière.'
              : 'Le registre est vide pour le moment.'
          }
        />
      ) : (
        <div className="table-wrap" role="region" aria-label="Tableau des épargnes" tabIndex={0}>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Membre</th>
                <th scope="col">Référence</th>
                <th scope="col">Type / libellé</th>
                <th scope="col" className="col-num">Montant</th>
                <th scope="col">Enregistrée par</th>
              </tr>
            </thead>
            <tbody>
              {items.map((row, index) => {
                const acteur = enregistreurPar(row)
                const date = pick(row, [
                  'date',
                  'createdAt',
                  'horodatage',
                  'timestamp',
                  'dateEnregistrement',
                ])
                return (
                  <tr key={row.id ?? `${index}-${pick(row, ['referenceRecu', 'reference'])}`}>
                    <td data-label="Date" className="cell-date">
                      {formatDate(date === '—' ? null : date)}
                    </td>
                    <td data-label="Membre" className="cell-strong">
                      {formatMembre(
                        pick(row, ['membre', 'membreNom', 'nomMembre', 'nom']),
                      )}
                    </td>
                    <td data-label="Référence">
                      <span className="ref-chip">
                        {pick(row, ['referenceRecu', 'reference', 'numeroRecu'])}
                      </span>
                    </td>
                    <td data-label="Type / libellé">
                      {pick(row, ['type', 'libelle', 'label', 'motif'])}
                    </td>
                    <td data-label="Montant" className="col-num cell-montant">
                      {formatFCFA(pick(row, ['montant']))}
                    </td>
                    <td data-label="Enregistrée par" className="cell-acteur">
                      {acteur.nom}
                      {acteur.role && <span className="cell-acteur__role">{acteur.role}</span>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
