import { findMembre, listMembres } from '../store/memoryStore.js';

/**
 * Authentification simulée (Sprint 1).
 * - Lit l'en-tête `x-user-id` (prioritaire)
 * - À défaut, lit `x-user-role` et mappe vers l'utilisatrice de démo de ce rôle
 * - Si identité absente ou inconnue -> 401
 */
export function authentifier(req, res, next) {
  const userIdHeader = req.header('x-user-id');
  const userRoleHeader = req.header('x-user-role');

  let utilisateur = null;

  if (userIdHeader && String(userIdHeader).trim()) {
    const idFourni = String(userIdHeader).trim();
    utilisateur = findMembre(idFourni);
    // findMembre accepte nom ou id ; pour l'auth on n'accepte que l'id exact
    if (utilisateur && utilisateur.id !== idFourni) {
      // correspondance par nom : on refuse pour éviter l'ambiguïté d'auth
      utilisateur = null;
    }
    // Un x-user-id présent mais inconnu ne doit jamais retomber sur x-user-role.
    if (!utilisateur) {
      return res.status(401).json({
        error: 'Authentification requise. Fournissez un en-tête x-user-id valide.',
        code: 'UNAUTHORIZED',
      });
    }
  }

  if (!utilisateur && userRoleHeader && String(userRoleHeader).trim()) {
    const role = String(userRoleHeader).trim().toUpperCase();
    const membres = listMembres();
    utilisateur = membres.find((m) => m.role === role) || null;
  }

  if (!utilisateur) {
    return res.status(401).json({
      error: 'Authentification requise. Fournissez un en-tête x-user-id valide.',
      code: 'UNAUTHORIZED',
    });
  }

  req.utilisateur = {
    id: utilisateur.id,
    nom: utilisateur.nom,
    role: utilisateur.role,
  };

  return next();
}
