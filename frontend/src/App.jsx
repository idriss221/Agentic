import { useCallback, useEffect, useState } from 'react'
import { getAudit, getCotisations, getMembres, getSoldeGlobal } from './api/client'
import AuditLog from './components/AuditLog'
import CotisationHistory from './components/CotisationHistory'
import CotisationSection from './components/CotisationSection'
import Header from './components/Header'
import { IconeActualiser, IconeAlerte, IconeFeuille } from './components/Icons'
import KpiGrid from './components/KpiGrid'
import RoleBadge from './components/RoleBadge'
import { DEFAULT_USER_ID, getIdentite } from './config/identites'

export default function App() {
  const [userId, setUserId] = useState(DEFAULT_USER_ID)
  const [reloadKey, setReloadKey] = useState(0)
  const [membresReloadKey, setMembresReloadKey] = useState(0)

  const [membresState, setMembresState] = useState({
    loading: true,
    error: null,
    items: [],
  })
  const [soldesState, setSoldesState] = useState({
    loading: true,
    error: null,
    payload: null,
  })
  const [cotisationsState, setCotisationsState] = useState({
    loading: true,
    error: null,
    items: [],
    payload: null,
  })
  const [auditState, setAuditState] = useState({
    loading: false,
    error: null,
    items: [],
  })
  const [formFeedback, setFormFeedback] = useState(null)

  const identite = getIdentite(userId)
  const estMembre = identite.role === 'MEMBRE'
  const isLoading =
    soldesState.loading || cotisationsState.loading || auditState.loading

  // Liste des membres pour le formulaire (endpoint public).
  useEffect(() => {
    let ignore = false
    setMembresState((prev) => ({ ...prev, loading: true, error: null }))
    getMembres()
      .then((payload) => {
        if (!ignore) {
          setMembresState({
            loading: false,
            error: null,
            items: Array.isArray(payload?.membres) ? payload.membres : [],
          })
        }
      })
      .catch((error) => {
        if (!ignore) {
          setMembresState((prev) => ({ ...prev, loading: false, error }))
        }
      })
    return () => {
      ignore = true
    }
  }, [membresReloadKey])

  // Changer de rôle vide immédiatement les messages de retour du formulaire.
  useEffect(() => {
    setFormFeedback(null)
  }, [userId])

  // Rechargement complet dès que l'utilisateur simulé change ou sur Actualiser / succès POST.
  useEffect(() => {
    let ignore = false

    setSoldesState((prev) => ({ ...prev, loading: true, error: null }))
    setCotisationsState((prev) => ({ ...prev, loading: true, error: null }))
    if (estMembre) {
      setAuditState({ loading: false, error: null, items: [] })
    } else {
      setAuditState((prev) => ({ ...prev, loading: true, error: null }))
    }

    getSoldeGlobal(userId)
      .then((payload) => {
        if (!ignore) setSoldesState({ loading: false, error: null, payload })
      })
      .catch((error) => {
        if (!ignore) setSoldesState({ loading: false, error, payload: null })
      })

    getCotisations(userId)
      .then((payload) => {
        if (!ignore) {
          setCotisationsState({
            loading: false,
            error: null,
            items: Array.isArray(payload?.cotisations) ? payload.cotisations : [],
            payload,
          })
        }
      })
      .catch((error) => {
        if (!ignore) {
          setCotisationsState({ loading: false, error, items: [], payload: null })
        }
      })

    if (!estMembre) {
      getAudit(userId)
        .then((payload) => {
          if (!ignore) {
            setAuditState({
              loading: false,
              error: null,
              items: Array.isArray(payload?.audit) ? payload.audit : [],
            })
          }
        })
        .catch((error) => {
          if (!ignore) setAuditState({ loading: false, error, items: [] })
        })
    }

    return () => {
      ignore = true
    }
  }, [userId, estMembre, reloadKey])

  const handleRefresh = useCallback(() => {
    setReloadKey((key) => key + 1)
    setMembresReloadKey((key) => key + 1)
  }, [])

  // Après un POST réussi : cotisations + audit + KPIs sont rechargés.
  const handleCreated = useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  const erreurReseau =
    soldesState.error?.status === 0 ||
    cotisationsState.error?.status === 0 ||
    membresState.error?.status === 0

  return (
    <div className="app-shell">
      <Header
        identite={identite}
        onUserChange={setUserId}
        onRefresh={handleRefresh}
        isLoading={isLoading}
      />

      <main className="container main-content">
        <section className="hero" aria-labelledby="titre-accueil">
          <div className="hero__copy">
            <span className="eyebrow eyebrow--light">Espace de gestion · Sprint 1</span>
            <h1 id="titre-accueil">La caisse, en toute clarté.</h1>
            <p>
              Suivez les cotisations du groupement <strong>Femmes Espoir</strong>, consultez
              votre solde et gardez une trace fiable de chaque versement.
            </p>
            <div className="hero__identity">
              <span className="hero__avatar" aria-hidden="true">
                {identite.initiales}
              </span>
              <div>
                <span className="hero__identity-label">Session simulée</span>
                <span className="hero__identity-name">
                  {identite.nom}
                  <RoleBadge role={identite.role} compact />
                </span>
              </div>
            </div>
          </div>
          <div className="hero__emblem" aria-hidden="true">
            <IconeFeuille size={68} />
          </div>
        </section>

        {erreurReseau && (
          <div className="notice notice--error" role="alert">
            <IconeAlerte size={18} />
            <p>
              <strong>Connexion à l&apos;API impossible.</strong> Le serveur de la caisse ne
              répond pas. Vérifiez qu&apos;il est démarré sur l&apos;adresse configurée, puis
              cliquez sur « Actualiser ».
            </p>
            <button type="button" className="btn btn--secondary btn--sm" onClick={handleRefresh}>
              <IconeActualiser size={14} />
              Réessayer
            </button>
          </div>
        )}

        <section id="tableau-de-bord" className="dashboard-section" aria-labelledby="titre-kpi">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Vue d&apos;ensemble</span>
              <h2 id="titre-kpi">Tableau de bord</h2>
            </div>
            <span className="section-heading__meta">
              {isLoading ? 'Actualisation en cours…' : 'Données à jour'}
            </span>
          </div>

          <KpiGrid
            role={identite.role}
            soldesState={soldesState}
            cotisationsState={cotisationsState}
            onRefresh={handleRefresh}
          />
        </section>

        <CotisationSection
          identite={identite}
          membresState={membresState}
          onRetryMembres={() => setMembresReloadKey((key) => key + 1)}
          feedback={formFeedback}
          onFeedback={setFormFeedback}
          onCreated={handleCreated}
        />

        <CotisationHistory
          role={identite.role}
          state={cotisationsState}
          onRetry={handleRefresh}
        />

        {!estMembre && (
          <AuditLog role={identite.role} state={auditState} onRetry={handleRefresh} />
        )}
      </main>

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <span>Caisse Sociale — Groupement de femmes Femmes Espoir</span>
          <span>MVP · Données issues de l&apos;API</span>
        </div>
      </footer>
    </div>
  )
}
