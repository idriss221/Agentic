import { useRef, useState } from 'react'
import { createCotisation } from '../api/client'
import { formatFCFA, formatMembre } from '../utils/format'
import FeedbackAlert from './FeedbackAlert'
import { IconeActualiser, IconeCadenas } from './Icons'

function titreErreur(status, code) {
  if (status === 0) return 'Serveur inaccessible'
  if (status === 400 || code === 'VALIDATION_ERROR') return 'Données invalides'
  if (status === 401 || code === 'UNAUTHORIZED') return 'Profil non autorisé'
  if (status === 403 || code === 'FORBIDDEN') return 'Action refusée'
  if (status === 409 || code === 'REFERENCE_DUPLICATEE')
    return 'Référence de reçu déjà utilisée'
  return 'Échec de l’enregistrement'
}

function FormulaireCotisation({ identite, membresState, onRetryMembres, onFeedback, onCreated }) {
  const [membre, setMembre] = useState('')
  const [montant, setMontant] = useState('')
  const [referenceRecu, setReferenceRecu] = useState('')
  const [type, setType] = useState('')
  const [envoiEnCours, setEnvoiEnCours] = useState(false)
  const envoiRef = useRef(false)

  async function handleSubmit(event) {
    event.preventDefault()
    // Verrou synchrone anti-double-clic / double submit avant re-render.
    if (envoiRef.current) return
    envoiRef.current = true
    onFeedback(null)
    setEnvoiEnCours(true)

    const payload = {
      membre,
      montant: montant === '' ? null : Number(montant),
      referenceRecu: referenceRecu.trim(),
      // Champ optionnel côté interface, valeur par défaut pour l'API qui exige un libellé non vide.
      type: type.trim() || 'Cotisation mensuelle',
    }

    try {
      const resultat = await createCotisation(identite.id, payload)
      const cotisation = resultat?.cotisation || {}
      const montantValide = cotisation.montant ?? payload.montant
      const referenceValide = cotisation.referenceRecu ?? payload.referenceRecu
      const membreValide = cotisation.membre ?? payload.membre

      onFeedback({
        type: 'success',
        titre: 'Cotisation enregistrée avec succès',
        message: `${formatFCFA(montantValide)} enregistrés pour ${formatMembre(
          membreValide,
        )} — référence ${referenceValide || 'non renseignée'}.`,
      })

      // Réinitialisation de tous les champs sauf la membre sélectionnée.
      setMontant('')
      setReferenceRecu('')
      setType('')
      onCreated(resultat)
    } catch (erreur) {
      onFeedback({
        type: 'error',
        titre: titreErreur(erreur.status, erreur.code),
        message: erreur.message,
        status: erreur.status,
        code: erreur.code,
      })
    } finally {
      envoiRef.current = false
      setEnvoiEnCours(false)
    }
  }

  return (
    <form className="form-cotisation" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="cotisation-membre">Membre</label>
          {membresState.error ? (
            <div className="field__error-inline">
              <p>Impossible de charger la liste des membres.</p>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={onRetryMembres}
              >
                <IconeActualiser size={14} />
                Réessayer
              </button>
            </div>
          ) : (
            <select
              id="cotisation-membre"
              className="select"
              value={membre}
              onChange={(e) => setMembre(e.target.value)}
              disabled={membresState.loading || envoiEnCours}
            >
              <option value="">
                {membresState.loading
                  ? 'Chargement des membres…'
                  : 'Sélectionner une membre'}
              </option>
              {membresState.items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nom}
                  {item.role ? ` · ${item.role}` : ''}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="field">
          <label htmlFor="cotisation-montant">Montant (FCFA)</label>
          <input
            id="cotisation-montant"
            className="input"
            type="number"
            inputMode="numeric"
            min="1"
            max="5000000"
            step="1"
            placeholder="Ex. 5000"
            value={montant}
            onChange={(e) => setMontant(e.target.value)}
            disabled={envoiEnCours}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="cotisation-reference">Référence du reçu</label>
          <input
            id="cotisation-reference"
            className="input"
            type="text"
            placeholder="Ex. REC-2026-006"
            value={referenceRecu}
            onChange={(e) => setReferenceRecu(e.target.value)}
            disabled={envoiEnCours}
            autoComplete="off"
          />
        </div>

        <div className="field">
          <label htmlFor="cotisation-type">
            Type / libellé <span className="field__optional">optionnel · « Cotisation mensuelle » par défaut</span>
          </label>
          <input
            id="cotisation-type"
            className="input"
            type="text"
            placeholder="Ex. Cotisation mensuelle, Épargne volontaire"
            value={type}
            onChange={(e) => setType(e.target.value)}
            disabled={envoiEnCours}
          />
        </div>
      </div>

      <div className="form-footer">
        <p className="form-hint">
          La validation et l&apos;unicité de la référence sont contrôlées par l&apos;API avant
          enregistrement.
        </p>
        <button
          type="submit"
          className="btn btn--primary"
          disabled={envoiEnCours || membresState.loading}
        >
          {envoiEnCours && <span className="spinner" aria-hidden="true" />}
          {envoiEnCours ? 'Enregistrement…' : 'Enregistrer la cotisation'}
        </button>
      </div>
    </form>
  )
}

export default function CotisationSection({
  identite,
  membresState,
  onRetryMembres,
  feedback,
  onFeedback,
  onCreated,
}) {
  const peutEnregistrer = identite.role === 'TRESORIERE'

  return (
    <section id="enregistrement" className="section-card" aria-labelledby="titre-enregistrement">
      <div className="section-card__header">
        <div>
          <span className="eyebrow">Opération de caisse</span>
          <h2 id="titre-enregistrement">Enregistrer une cotisation</h2>
          <p className="section-card__subtitle">
            Saisissez le versement reçu et sa référence de reçu pour le journal de la caisse.
          </p>
        </div>
        {peutEnregistrer && <span className="pill pill--gold">Accès Trésorière</span>}
      </div>

      {peutEnregistrer ? (
        <>
          {feedback && (
            <div className="form-feedback">
              <FeedbackAlert feedback={feedback} onClose={() => onFeedback(null)} />
            </div>
          )}
          <FormulaireCotisation
            identite={identite}
            membresState={membresState}
            onRetryMembres={onRetryMembres}
            onFeedback={onFeedback}
            onCreated={onCreated}
          />
        </>
      ) : (
        <div className="restriction-banner" role="note">
          <span className="restriction-banner__icon" aria-hidden="true">
            <IconeCadenas size={20} />
          </span>
          <div>
            <p className="restriction-banner__title">Enregistrement réservé à la Trésorière</p>
            <p className="restriction-banner__text">
              En tant que {identite.libelleRole.toLowerCase()}, vous consultez la caisse en
              lecture seule. Seule la Trésorière peut enregistrer une cotisation.
            </p>
          </div>
        </div>
      )}
    </section>
  )
}
