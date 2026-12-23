import { Router } from 'express';
import { listMembres } from '../store/memoryStore.js';

const router = Router();

// Public : liste des membres sans aucun solde.
router.get('/membres', (_req, res) => {
  const membres = listMembres().map(({ id, nom, role }) => ({ id, nom, role }));
  return res.status(200).json({ membres });
});

export default router;
