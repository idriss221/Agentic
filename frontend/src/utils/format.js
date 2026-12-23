import { getIdentiteByRole } from '../config/identites'

const numberFormatter = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 0,
})

/** Formate un montant en FCFA avec espaces de milliers (ex. 25 000 FCFA). */
export function formatFCFA(montant) {
  if (montant === null || montant === undefined || montant === '') return '—'
  const valeur = Number(montant)
  if (!Number.isFinite(valeur)) return '—'
  return `${numberFormatter.format(valeur)} FCFA`
}

/** Formate un nombre entier (KPI) avec espaces de milliers. */
export function formatNombre(valeur) {
  if (valeur === null || valeur === undefined || valeur === '') return '—'
  const nombre = Number(valeur)
  if (!Number.isFinite(nombre)) return '—'
  return numberFormatter.format(nombre)
}

/** Date lisible en français, avec ou sans heure selon les données disponibles. */
export function formatDate(valeur, { avecHeure = false } = {}) {
  if (!valeur) return '—'
  const date = valeur instanceof Date ? valeur : new Date(valeur)
  if (Number.isNaN(date.getTime())) return String(valeur)

  const options = avecHeure
    ? {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }
    : { day: '2-digit', month: 'short', year: 'numeric' }

  return new Intl.DateTimeFormat('fr-FR', options).format(date)
}

/** Lisibilité d'une date horodatée : ajoute l'heure si l'horodatage en contient une. */
export function formatHorodatage(valeur) {
  if (typeof valeur === 'string' && /\d{1,2}:\d{2}/.test(valeur)) {
    return formatDate(valeur, { avecHeure: true })
  }
  if (valeur instanceof Date || (typeof valeur === 'string' && valeur.includes('T'))) {
    return formatDate(valeur, { avecHeure: true })
  }
  return formatDate(valeur)
}

/**
 * Lecture tolérante des champs renvoyés par l'API (les noms de clés peuvent
 * varier légèrement entre les ressources cotisations et audit).
 */
export function pick(obj, keys, fallback = '—') {
  if (!obj || typeof obj !== 'object') return fallback
  for (const key of keys) {
    const valeur = obj[key]
    if (valeur !== null && valeur !== undefined && valeur !== '') return valeur
  }
  return fallback
}

/** Retourne le nom lisible d'un membre (chaîne ou objet). */
export function formatMembre(membre) {
  if (membre === null || membre === undefined || membre === '') return '—'
  if (typeof membre === 'object') {
    return String(pick(membre, ['nom', 'name', 'membre', 'label', 'id'], '—'))
  }
  const identite = getIdentiteByRole(String(membre).toUpperCase())
  if (identite) return identite.nom
  return String(membre)
}

/** Retourne le nom et le rôle d'un acteur à partir d'un id, d'un objet ou d'un libellé. */
export function formatActeur(acteur, role) {
  if (!acteur && !role) return { nom: '—', role: '' }
  let nom = '—'
  let roleEffectif = role || ''

  if (typeof acteur === 'object' && acteur !== null) {
    nom = String(pick(acteur, ['nom', 'name', 'acteur', 'label', 'id'], '—'))
    roleEffectif = roleEffectif || String(pick(acteur, ['role'], ''))
  } else if (acteur) {
    const identite = getIdentiteByRole(String(acteur).toUpperCase())
    nom = identite ? identite.nom : String(acteur)
    roleEffectif = roleEffectif || (identite ? identite.role : '')
  }

  const identiteParRole = getIdentiteByRole(roleEffectif)
  if (nom === '—' && identiteParRole) nom = identiteParRole.nom
  if (!roleEffectif && typeof acteur === 'string') {
    const identite = getIdentiteByRole(acteur)
    roleEffectif = identite ? identite.role : ''
  }

  return { nom, role: roleEffectif }
}
