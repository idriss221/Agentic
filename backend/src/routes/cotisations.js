import { Router } from 'express';
import { authentifier } from '../middlewares/authentifier.js';
import {
  getCotisationById,
  getNombreCotisations,
  getNombreMembresActives,
  getSoldeGlobal,
  getSoldePersonnel,
  listCotisations,
} from '../store/memoryStore.js';
import { ServiceError, validerEtCreerCotisation } from '../services/cotisationService.js';

const router = Router();

function trierPlusRecentAuPlusAncien(cotisations) {
  return [...cotisations].sort((a, b) => {
    const dateDiff = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (dateDiff !== 0) return dateDiff;
    return String(b.id).localeCompare(String(a.id));
  });
}

function projeterCotisation(cotisation) {
  return {
    id: cotisation.id,
    membre: cotisation.membre,
    membreId: cotisation.membreId,
    montant: cotisation.montant,
    referenceRecu: cotisation.referenceRecu,
    type: cotisation.type,
    createdAt: cotisation.createdAt,
    enregistrePar: cotisation.enregistrePar,
  };
}

router.get('/cotisations', authentifier, (req, res) => {
  const { role, id: utilisateurId } = req.utilisateur;
  const toutes = listCotisations();
  const soldeGlobal = getSoldeGlobal();
  const nombreMembresActives = getNombreMembresActives();

  if (role === 'TRESORIERE' || role === 'PRESIDENTE') {
    const cotisations = trierPlusRecentAuPlusAncien(toutes).map(projeterCotisation);
    return res.status(200).json({
      cotisations,
      soldeGlobal,
      nombreCotisations: toutes.length,
      nombreMembresActives,
    });
  }

  // MEMBRE : uniquement ses propres cotisations (ABAC)
  const propres = toutes.filter((c) => c.membreId === utilisateurId);
  const cotisations = trierPlusRecentAuPlusAncien(propres).map(projeterCotisation);

  return res.status(200).json({
    cotisations,
    soldePersonnel: getSoldePersonnel(utilisateurId),
    soldeGlobal,
    nombreCotisations: propres.length,
    nombreMembresActives,
  });
});

router.get('/cotisations/:id', authentifier, (req, res) => {
  const { id } = req.params;
  const cotisation = getCotisationById(id);

  if (!cotisation) {
    return res.status(404).json({
      error: 'Cotisation introuvable.',
      code: 'NOT_FOUND',
    });
  }

  const { role, id: utilisateurId } = req.utilisateur;
  if (role === 'MEMBRE' && cotisation.membreId !== utilisateurId) {
    return res.status(403).json({
      error: 'Accès refusé : cette cotisation ne vous appartient pas.',
      code: 'FORBIDDEN',
    });
  }

  return res.status(200).json(projeterCotisation(cotisation));
});

router.post('/cotisations', authentifier, (req, res, next) => {
  try {
    const { role } = req.utilisateur;
    if (role !== 'TRESORIERE') {
      return res.status(403).json({
        error: 'Accès refusé : seule la trésorière peut enregistrer une cotisation.',
        code: 'FORBIDDEN',
      });
    }

    const resultat = validerEtCreerCotisation({
      payload: req.body,
      acteur: req.utilisateur,
    });

    return res.status(201).json(resultat);
  } catch (err) {
    if (err instanceof ServiceError) {
      return res.status(err.status).json({
        error: err.message,
        code: err.code,
      });
    }
    return next(err);
  }
});

export default router;
