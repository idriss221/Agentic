import { Router } from 'express';
import { authentifier } from '../middlewares/authentifier.js';
import { getNombreCotisations, getNombreMembresActives, getSoldeGlobal } from '../store/memoryStore.js';

const router = Router();

router.get('/solde-global', authentifier, (_req, res) => {
  return res.status(200).json({
    soldeGlobal: getSoldeGlobal(),
    nombreCotisations: getNombreCotisations(),
    nombreMembresActives: getNombreMembresActives(),
  });
});

export default router;
