import {
  cleReference,
  enregistrerCotisationAvecAudit,
  findMembre,
  getNombreCotisations,
  getNombreMembresActives,
  getSoldeGlobal,
  hasReference,
} from '../store/memoryStore.js';

const MONTANT_MAX = 5_000_000;
const TYPE_LONGUEUR_MAX = 80;

export class ServiceError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function normaliserReference(referenceRecu) {
  return String(referenceRecu).trim();
}

export function validerEtCreerCotisation({ payload, acteur }) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new ServiceError(400, 'VALIDATION_ERROR', 'Corps de requête invalide.');
  }

  const { membre, montant, referenceRecu, type } = payload;

  // RM-01 : membre obligatoire et existant
  if (membre === undefined || membre === null || String(membre).trim() === '') {
    throw new ServiceError(400, 'VALIDATION_ERROR', 'Le champ "membre" est obligatoire.');
  }
  const membreTrouve = findMembre(membre);
  if (!membreTrouve) {
    throw new ServiceError(400, 'VALIDATION_ERROR', 'Le membre indiqué est introuvable.');
  }

  // RM-01 : montant entier strictement positif, <= 5 000 000
  if (typeof montant === 'string') {
    throw new ServiceError(400, 'VALIDATION_ERROR', 'Le montant doit être un nombre entier (les chaînes ne sont pas acceptées).');
  }
  if (typeof montant !== 'number' || !Number.isFinite(montant)) {
    throw new ServiceError(400, 'VALIDATION_ERROR', 'Le montant doit être un nombre entier strictement positif.');
  }
  if (!Number.isInteger(montant)) {
    throw new ServiceError(400, 'VALIDATION_ERROR', 'Le montant doit être un entier (les nombres décimaux sont refusés).');
  }
  if (montant <= 0) {
    throw new ServiceError(400, 'VALIDATION_ERROR', 'Le montant doit être strictement positif (> 0).');
  }
  if (montant > MONTANT_MAX) {
    throw new ServiceError(400, 'VALIDATION_ERROR', `Le montant ne doit pas dépasser ${MONTANT_MAX.toLocaleString('fr-FR')} FCFA.`);
  }

  // RM-01 : referenceRecu chaîne non vide
  if (referenceRecu === undefined || referenceRecu === null || typeof referenceRecu !== 'string' || referenceRecu.trim() === '') {
    throw new ServiceError(400, 'VALIDATION_ERROR', 'Le champ "referenceRecu" est obligatoire et doit être une chaîne non vide.');
  }
  const referenceNormalisee = normaliserReference(referenceRecu);

  // type : requis par le contrat (présent dans le body)
  if (type === undefined || type === null || typeof type !== 'string' || type.trim() === '') {
    throw new ServiceError(400, 'VALIDATION_ERROR', 'Le champ "type" est obligatoire et doit être une chaîne non vide.');
  }
  const typeNormalise = type.trim();
  if (typeNormalise.length > TYPE_LONGUEUR_MAX) {
    throw new ServiceError(400, 'VALIDATION_ERROR', `Le champ "type" ne doit pas dépasser ${TYPE_LONGUEUR_MAX} caractères.`);
  }

  // RM-03 : unicité referenceRecu (insensible à la casse / accents, sans double crédit)
  if (hasReference(referenceNormalisee)) {
    throw new ServiceError(409, 'REFERENCE_DUPLICATEE', `La référence de reçu "${referenceNormalisee}" existe déjà. Aucun crédit n'a été enregistré.`);
  }

  const horodatage = new Date().toISOString();
  const acteurPublic = { id: acteur.id, nom: acteur.nom, role: acteur.role };

  // RM-05 : création cotisation + audit en une opération atomique (event loop / transaction SQL future)
  const { cotisation, auditEntry } = enregistrerCotisationAvecAudit(
    {
      membre: membreTrouve.nom,
      membreId: membreTrouve.id,
      montant,
      referenceRecu: referenceNormalisee,
      type: typeNormalise,
      createdAt: horodatage,
      enregistrePar: acteurPublic,
    },
    {
      horodatage,
      acteur: acteurPublic,
      action: 'COTISATION_ENREGISTREE',
      cible: membreTrouve.nom,
      montant,
      referenceRecu: referenceNormalisee,
      type: typeNormalise,
    },
  );

  return {
    cotisation,
    auditEntry,
    soldeGlobal: getSoldeGlobal(),
    nombreCotisations: getNombreCotisations(),
    nombreMembresActives: getNombreMembresActives(),
  };
}
