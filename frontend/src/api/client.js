/**
 * Client HTTP unique pour l'API Caisse Sociale.
 * Contrat : base `VITE_API_URL` (défaut http://localhost:3001/api) et
 * en-tête `x-user-id` sur toutes les requêtes authentifiées.
 */

export const API_BASE = (
  import.meta.env.VITE_API_URL || 'http://localhost:3001/api'
).replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'ERREUR_INCONNUE', data = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.data = data
  }
}

async function request(path, { method = 'GET', body, userId } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (userId) headers['x-user-id'] = userId

  let response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch (cause) {
    throw new ApiError(
      `Impossible de joindre le serveur de la caisse (${API_BASE}). Vérifiez que l'API est démarrée, puis cliquez sur « Actualiser ».`,
      { status: 0, code: 'ERREUR_RESEAU', data: { cause: cause?.message } },
    )
  }

  let payload = null
  try {
    payload = await response.json()
  } catch {
    throw new ApiError(
      `Le serveur a renvoyé une réponse illisible (HTTP ${response.status}).`,
      { status: response.status, code: 'REPONSE_INVALIDE' },
    )
  }

  if (!response.ok) {
    throw new ApiError(payload?.error || `Erreur HTTP ${response.status}.`, {
      status: response.status,
      code: payload?.code || `HTTP_${response.status}`,
      data: payload,
    })
  }

  return payload
}

/** Public : peuplera le sélecteur de membre du formulaire. */
export function getMembres() {
  return request('/membres')
}

/** Solde global agrégé de la caisse (authentification simulée requise). */
export function getSoldeGlobal(userId) {
  return request('/caisse/solde-global', { userId })
}

/** Cotisations (globales pour Trésorière/Présidente, personnelles pour Membre). */
export function getCotisations(userId) {
  return request('/cotisations', { userId })
}

/** Journal d'audit (réservé à TRESORIERE / PRESIDENTE). */
export function getAudit(userId) {
  return request('/audit', { userId })
}

/** Enregistrement d'une cotisation (TRESORIERE uniquement). */
export function createCotisation(userId, { membre, montant, referenceRecu, type }) {
  return request('/cotisations', {
    method: 'POST',
    userId,
    body: { membre, montant, referenceRecu, type },
  })
}
