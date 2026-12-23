/**
 * Données initiales de démonstration (Sprint 1 - store mémoire).
 * Ces données sont rechargées au démarrage et peuvent être réinitialisées via resetStore().
 */

export const MEMBRES_SEED = [
  { id: 'mariama-sow', nom: 'Mariama Sow', role: 'TRESORIERE' },
  { id: 'aminata-fall', nom: 'Aminata Fall', role: 'PRESIDENTE' },
  { id: 'awa-diallo', nom: 'Awa Diallo', role: 'MEMBRE' },
  { id: 'fatou-ndiaye', nom: 'Fatou Ndiaye', role: 'MEMBRE' },
];

export const COTISATIONS_SEED = [
  {
    id: 'cot-001',
    membre: 'Awa Diallo',
    membreId: 'awa-diallo',
    montant: 5000,
    referenceRecu: 'REC-2026-001',
    type: 'MENSUELLE',
    createdAt: '2026-01-10T09:30:00.000Z',
    enregistrePar: { id: 'mariama-sow', nom: 'Mariama Sow', role: 'TRESORIERE' },
  },
  {
    id: 'cot-002',
    membre: 'Fatou Ndiaye',
    membreId: 'fatou-ndiaye',
    montant: 10000,
    referenceRecu: 'REC-2026-002',
    type: 'MENSUELLE',
    createdAt: '2026-01-15T10:00:00.000Z',
    enregistrePar: { id: 'mariama-sow', nom: 'Mariama Sow', role: 'TRESORIERE' },
  },
  {
    id: 'cot-003',
    membre: 'Aminata Fall',
    membreId: 'aminata-fall',
    montant: 15000,
    referenceRecu: 'REC-2026-003',
    type: 'MENSUELLE',
    createdAt: '2026-02-02T14:15:00.000Z',
    enregistrePar: { id: 'mariama-sow', nom: 'Mariama Sow', role: 'TRESORIERE' },
  },
  {
    id: 'cot-004',
    membre: 'Awa Diallo',
    membreId: 'awa-diallo',
    montant: 5000,
    referenceRecu: 'REC-2026-004',
    type: 'MENSUELLE',
    createdAt: '2026-02-10T11:45:00.000Z',
    enregistrePar: { id: 'mariama-sow', nom: 'Mariama Sow', role: 'TRESORIERE' },
  },
  {
    id: 'cot-005',
    membre: 'Fatou Ndiaye',
    membreId: 'fatou-ndiaye',
    montant: 7500,
    referenceRecu: 'REC-2026-005',
    type: 'EXCEPTIONNELLE',
    createdAt: '2026-03-05T16:20:00.000Z',
    enregistrePar: { id: 'mariama-sow', nom: 'Mariama Sow', role: 'TRESORIERE' },
  },
];

export const AUDIT_SEED = [
  {
    id: 'audit-001',
    horodatage: '2026-01-10T09:30:00.000Z',
    acteur: { id: 'mariama-sow', nom: 'Mariama Sow', role: 'TRESORIERE' },
    action: 'COTISATION_ENREGISTREE',
    cible: 'Awa Diallo',
    montant: 5000,
    referenceRecu: 'REC-2026-001',
    type: 'MENSUELLE',
  },
  {
    id: 'audit-002',
    horodatage: '2026-01-15T10:00:00.000Z',
    acteur: { id: 'mariama-sow', nom: 'Mariama Sow', role: 'TRESORIERE' },
    action: 'COTISATION_ENREGISTREE',
    cible: 'Fatou Ndiaye',
    montant: 10000,
    referenceRecu: 'REC-2026-002',
    type: 'MENSUELLE',
  },
  {
    id: 'audit-003',
    horodatage: '2026-02-02T14:15:00.000Z',
    acteur: { id: 'mariama-sow', nom: 'Mariama Sow', role: 'TRESORIERE' },
    action: 'COTISATION_ENREGISTREE',
    cible: 'Aminata Fall',
    montant: 15000,
    referenceRecu: 'REC-2026-003',
    type: 'MENSUELLE',
  },
  {
    id: 'audit-004',
    horodatage: '2026-02-10T11:45:00.000Z',
    acteur: { id: 'mariama-sow', nom: 'Mariama Sow', role: 'TRESORIERE' },
    action: 'COTISATION_ENREGISTREE',
    cible: 'Awa Diallo',
    montant: 5000,
    referenceRecu: 'REC-2026-004',
    type: 'MENSUELLE',
  },
  {
    id: 'audit-005',
    horodatage: '2026-03-05T16:20:00.000Z',
    acteur: { id: 'mariama-sow', nom: 'Mariama Sow', role: 'TRESORIERE' },
    action: 'COTISATION_ENREGISTREE',
    cible: 'Fatou Ndiaye',
    montant: 7500,
    referenceRecu: 'REC-2026-005',
    type: 'EXCEPTIONNELLE',
  },
];
