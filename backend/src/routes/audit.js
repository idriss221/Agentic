import { Router } from 'express';
import { authentifier } from '../middlewares/authentifier.js';
import { listAudit } from '../store/memoryStore.js';

const router = Router();

function trierPlusRecentAuPlusAncien(entries) {
  return [...entries].sort((a, b) => {
    const dateDiff = new Date(b.horodatage).getTime() - new Date(a.horodatage).getTime();
    if (dateDiff !== 0) return dateDiff;
    return String(b.id).localeCompare(String(a.id));
  });
}

router.get('/audit', authentifier, (req, res) => {
  const { role } = req.utilisateur;

  if (role !== 'TRESORIERE' && role !== 'PRESIDENTE') {
    return res.status(403).json({
      error: 'Accès refusé : le journal d\'audit est réservé à la trésorière et à la présidente.',
      code: 'FORBIDDEN',
    });
  }

  const audit = trierPlusRecentAuPlusAncien(listAudit());
  return res.status(200).json({ audit });
});

export default router;
