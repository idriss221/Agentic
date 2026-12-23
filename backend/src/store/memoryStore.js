import { MEMBRES_SEED, COTISATIONS_SEED, AUDIT_SEED } from '../data/seed.js';

/**
 * Store mémoire (Sprint 1).
 *
 * Préparation migration PostgreSQL :
 * - les membres deviendront une table `membres` (id PK)
 * - les cotisations deviendront une table `cotisations` avec contrainte
 *   `UNIQUE(reference_recu)` garantissant RM-03 au niveau base
 * - les entrées d'audit deviendront une table `audit` en insertion seule (append-only)
 * - les fonctions ci-dessous seront remplacées par des requêtes SQL sans changer
 *   la surface métier utilisée par les routes/services
 */

const state = {
  membres: [],
  cotisations: [],
  audit: [],
};

// Index simulant la contrainte UNIQUE(reference_recu) en base.
const referenceIndex = new Set();

let cotisationSequence = 0;
let auditSequence = 0;

function nextCotisationId() {
  cotisationSequence += 1;
  return `cot-${String(cotisationSequence).padStart(3, '0')}`;
}

function nextAuditId() {
  auditSequence += 1;
  return `audit-${String(auditSequence).padStart(3, '0')}`;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normaliserTexte(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Clé d'unicité d'un reçu (RM-03) : insensible aux espaces, à la casse et aux accents.
 * Simule `UNIQUE(reference_recu)` en base tout en conservant la saisie pour l'affichage.
 */
export function cleReference(referenceRecu) {
  return String(referenceRecu ?? '')
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function indexerReferences() {
  referenceIndex.clear();
  for (const cotisation of state.cotisations) {
    referenceIndex.add(cleReference(cotisation.referenceRecu));
  }
}

function recalculerSequences() {
  const maxCot = state.cotisations.reduce((max, c) => {
    const match = String(c.id).match(/(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  const maxAudit = state.audit.reduce((max, a) => {
    const match = String(a.id).match(/(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  cotisationSequence = maxCot;
  auditSequence = maxAudit;
}

export function seed() {
  state.membres = clone(MEMBRES_SEED);
  state.cotisations = clone(COTISATIONS_SEED);
  state.audit = clone(AUDIT_SEED);
  indexerReferences();
  recalculerSequences();
}

export function resetStore() {
  seed();
}

export function listMembres() {
  return clone(state.membres);
}

export function findMembre(identifiant) {
  if (identifiant === undefined || identifiant === null) return null;
  const brut = String(identifiant).trim();
  if (!brut) return null;

  const parId = state.membres.find((m) => m.id === brut);
  if (parId) return clone(parId);

  const cible = normaliserTexte(brut);
  const parNom = state.membres.find((m) => normaliserTexte(m.nom) === cible);
  return parNom ? clone(parNom) : null;
}

export function listCotisations() {
  return clone(state.cotisations);
}

export function getCotisationById(id) {
  const cotisation = state.cotisations.find((c) => c.id === id);
  return cotisation ? clone(cotisation) : null;
}

export function hasReference(referenceRecu) {
  return referenceIndex.has(cleReference(referenceRecu));
}

export function addCotisation({ membre, membreId, montant, referenceRecu, type, createdAt, enregistrePar }) {
  const cotisation = {
    id: nextCotisationId(),
    membre,
    membreId,
    montant,
    referenceRecu,
    type,
    createdAt,
    enregistrePar: clone(enregistrePar),
  };
  state.cotisations.push(cotisation);
  referenceIndex.add(cleReference(referenceRecu));
  return clone(cotisation);
}

export function addAuditEntry({ horodatage, acteur, action, cible, montant, referenceRecu, type }) {
  const entry = Object.freeze({
    id: nextAuditId(),
    horodatage,
    acteur: Object.freeze(clone(acteur)),
    action,
    cible,
    montant,
    referenceRecu,
    type,
  });
  state.audit.push(entry);
  return clone(entry);
}

/**
 * RM-05 : écritures cotisation + audit regroupées sans point d'attente (atomiques
 * sous l'event loop), préparant une transaction SQL unique lors de la migration PostgreSQL.
 */
export function enregistrerCotisationAvecAudit(donneesCotisation, donneesAudit) {
  const cotisation = {
    id: nextCotisationId(),
    ...donneesCotisation,
    enregistrePar: clone(donneesCotisation.enregistrePar),
  };
  const entry = Object.freeze({
    id: nextAuditId(),
    ...donneesAudit,
    acteur: Object.freeze(clone(donneesAudit.acteur)),
  });
  state.cotisations.push(cotisation);
  state.audit.push(entry);
  referenceIndex.add(cleReference(cotisation.referenceRecu));
  return { cotisation: clone(cotisation), auditEntry: clone(entry) };
}

export function listAudit() {
  return clone(state.audit);
}

export function getSoldeGlobal() {
  return state.cotisations.reduce((total, c) => total + c.montant, 0);
}

export function getSoldePersonnel(membreId) {
  return state.cotisations
    .filter((c) => c.membreId === membreId)
    .reduce((total, c) => total + c.montant, 0);
}

export function getNombreCotisations(membreId = null) {
  if (membreId) {
    return state.cotisations.filter((c) => c.membreId === membreId).length;
  }
  return state.cotisations.length;
}

export function getNombreMembresActives() {
  return state.membres.length;
}

export function getMembreById(id) {
  const membre = state.membres.find((m) => m.id === id);
  return membre ? clone(membre) : null;
}

// Initialisation au chargement du module.
seed();
