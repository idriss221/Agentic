/** Identités du sélecteur de rôle simulé (MVP sans authentification réelle). */
export const IDENTITES = [
  {
    id: 'mariama-sow',
    nom: 'Mariama Sow',
    role: 'TRESORIERE',
    libelleRole: 'Trésorière',
    initiales: 'MS',
  },
  {
    id: 'aminata-fall',
    nom: 'Aminata Fall',
    role: 'PRESIDENTE',
    libelleRole: 'Présidente',
    initiales: 'AF',
  },
  {
    id: 'awa-diallo',
    nom: 'Awa Diallo',
    role: 'MEMBRE',
    libelleRole: 'Membre',
    initiales: 'AD',
  },
  {
    id: 'fatou-ndiaye',
    nom: 'Fatou Ndiaye',
    role: 'MEMBRE',
    libelleRole: 'Membre',
    initiales: 'FN',
  },
]

export const DEFAULT_USER_ID = IDENTITES[0].id

export function getIdentite(userId) {
  return IDENTITES.find((identite) => identite.id === userId) || IDENTITES[0]
}

export function getIdentiteByRole(role) {
  if (!role) return null
  const normalized = String(role).trim().toUpperCase()
  return IDENTITES.find((identite) => identite.role === normalized) || null
}

export function getRoleLabel(role) {
  const identite = getIdentiteByRole(role)
  if (identite) return identite.libelleRole
  return role ? String(role) : 'Rôle inconnu'
}
