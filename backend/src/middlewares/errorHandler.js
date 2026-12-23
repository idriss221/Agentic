/**
 * Gestionnaire d'erreurs JSON uniforme.
 * - Corps JSON invalide -> 400
 * - Erreur inattendue -> 500
 */
export function errorHandler(err, req, res, _next) {
  // Corps JSON malformé (généré par express.json)
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'Corps JSON invalide.',
      code: 'INVALID_JSON',
    });
  }

  const status =
    err.status && Number.isInteger(err.status) && err.status >= 400 && err.status <= 599
      ? err.status
      : 500;
  const message = status === 500
    ? 'Erreur interne du serveur.'
    : (err.message || 'Erreur de requête.');

  if (status === 500) {
    console.error('[ERREUR]', err);
  }

  return res.status(status).json({
    error: message,
    code: err.code || (status === 500 ? 'INTERNAL_ERROR' : 'ERROR'),
  });
}

export function notFoundHandler(req, res) {
  return res.status(404).json({
    error: `Route introuvable : ${req.method} ${req.originalUrl}`,
    code: 'NOT_FOUND',
  });
}
