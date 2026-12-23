import {
  formatActeur,
  formatFCFA,
  formatHorodatage,
  formatMembre,
  pick,
} from '../utils/format'
import StatePanel from './StatePanel'

export default function AuditLog({ role, state, onRetry }) {
  // Double sécurité : le journal n'est jamais rendu pour un MEMBRE.
  if (role === 'MEMBRE') return null

  const entries = state.items || []

  return (
    <section id="audit" className="section-card" aria-labelledby="titre-audit">
      <div className="section-card__header">
        <div>
          <span className="eyebrow">Traçabilité</span>
          <h2 id="titre-audit">Journal d&apos;audit</h2>
          <p className="section-card__subtitle">
            Traces horodatées et immuables de chaque opération sur la caisse.
          </p>
        </div>
        <span className="pill pill--gold">Traces horodatées et immuables</span>
      </div>

      {state.loading && !state.items?.length ? (
        <StatePanel etat="loading" titre="Chargement du journal d’audit…" />
      ) : state.error ? (
        <StatePanel
          etat="error"
          titre={
            state.error.status === 403
              ? 'Accès au journal refusé'
              : 'Impossible de charger le journal d’audit'
          }
          description={
            state.error.status === 403
              ? `Le serveur a refusé l'accès (HTTP 403 · ${state.error.code}).`
              : state.error.message
          }
          onRetry={onRetry}
        />
      ) : entries.length === 0 ? (
        <StatePanel
          etat="vide"
          titre="Aucune trace d’audit"
          description="Les opérations enregistrées seront consignées ici avec leur horodatage."
        />
      ) : (
        <div className="table-wrap" role="region" aria-label="Tableau du journal d'audit" tabIndex={0}>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Horodatage</th>
                <th scope="col">Acteur + rôle</th>
                <th scope="col">Action</th>
                <th scope="col">Pour qui</th>
                <th scope="col" className="col-num">Montant</th>
                <th scope="col">Référence</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry, index) => {
                const acteur = formatActeur(
                  pick(entry, ['acteur', 'acteurId', 'utilisateur', 'userId', 'auteur']),
                  pick(entry, ['role', 'acteurRole'], ''),
                )
                const roleActeur = acteur.role || ''
                return (
                  <tr
                    key={entry.id ?? `${index}-${pick(entry, ['horodatage', 'timestamp'])}`}
                  >
                    <td data-label="Horodatage" className="cell-date">
                      {formatHorodatage(
                        pick(entry, ['horodatage', 'timestamp', 'createdAt', 'date']),
                      )}
                    </td>
                    <td data-label="Acteur + rôle" className="cell-acteur">
                      <span className="cell-strong">{acteur.nom}</span>
                      {roleActeur && <span className="cell-acteur__role">{roleActeur}</span>}
                    </td>
                    <td data-label="Action">
                      <span className="action-chip">
                        {pick(entry, ['action'])}
                      </span>
                    </td>
                    <td data-label="Pour qui">
                      {formatMembre(
                        pick(entry, ['pourQui', 'membre', 'cible', 'beneficiaire']),
                      )}
                    </td>
                    <td data-label="Montant" className="col-num cell-montant">
                      {formatFCFA(pick(entry, ['montant']))}
                    </td>
                    <td data-label="Référence">
                      <span className="ref-chip">
                        {pick(entry, ['referenceRecu', 'reference', 'numeroRecu'])}
                      </span>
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
