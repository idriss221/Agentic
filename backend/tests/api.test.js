import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { resetStore, listAudit, listCotisations, getSoldeGlobal } from '../src/store/memoryStore.js';

/**
 * Tests d'intégration API - Caisse Sociale MVP
 *
 * Couverture alignée sur les règles métier du sujet :
 * - RM-01 Validation
 * - RM-02 RBAC
 * - RM-03 Idempotence (referenceRecu)
 * - RM-04 ABAC (visibilité / confidentialité)
 * - RM-05 Audit Trail
 * + Auth simulée, endpoints publics, JSON invalide
 *
 * Runner : node:test (natif) | Assertions : assert/strict | HTTP : fetch
 * Serveur : app.listen(0) sur port éphémère (ne touche pas au port 3001 dev).
 */

let server;
let baseUrl;

async function request(method, path, { headers = {}, body, rawBody } = {}) {
  const opts = {
    method,
    headers: { ...headers },
  };
  if (rawBody !== undefined) {
    opts.body = rawBody;
    if (!opts.headers['Content-Type'] && !opts.headers['content-type']) {
      opts.headers['Content-Type'] = 'application/json';
    }
  } else if (body !== undefined) {
    opts.body = JSON.stringify(body);
    opts.headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(`${baseUrl}${path}`, opts);
  const contentType = res.headers.get('content-type') || '';
  let json = null;
  if (contentType.includes('application/json')) {
    json = await res.json();
  } else {
    json = await res.text();
  }
  return { status: res.status, json, headers: res.headers };
}

const TRESORIERE = { 'x-user-id': 'mariama-sow' };
const PRESIDENTE = { 'x-user-id': 'aminata-fall' };
const AWA = { 'x-user-id': 'awa-diallo' };
const FATOU = { 'x-user-id': 'fatou-ndiaye' };

const COTISATION_VALIDE = {
  membre: 'Awa Diallo',
  montant: 2500,
  referenceRecu: 'REC-TEST-001',
  type: 'MENSUELLE',
};

describe('API Caisse Sociale - intégration', () => {
  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  beforeEach(() => {
    resetStore();
  });

  // ---------------------------------------------------------------------------
  // Endpoints publics
  // ---------------------------------------------------------------------------
  describe('Endpoints publics', () => {
    it('GET /api/health retourne 200 {status:"ok", service:"caisse-sociale-api"} sans auth', async () => {
      const res = await request('GET', '/api/health');
      assert.equal(res.status, 200);
      assert.deepEqual(res.json, { status: 'ok', service: 'caisse-sociale-api' });
    });

    it('GET /api/membres retourne 200 avec la liste des membres SANS solde', async () => {
      const res = await request('GET', '/api/membres');
      assert.equal(res.status, 200);
      assert.ok(Array.isArray(res.json.membres));
      assert.equal(res.json.membres.length, 4);
      for (const m of res.json.membres) {
        assert.deepEqual(Object.keys(m).sort(), ['id', 'nom', 'role']);
        assert.equal('solde' in m, false);
        assert.equal('soldePersonnel' in m, false);
        assert.equal('soldeGlobal' in m, false);
      }
      const ids = res.json.membres.map((m) => m.id).sort();
      assert.deepEqual(ids, ['aminata-fall', 'awa-diallo', 'fatou-ndiaye', 'mariama-sow']);
    });

    it('GET /api/caisse/solde-global retourne le solde cohérent avec la somme des cotisations (auth requise)', async () => {
      const res = await request('GET', '/api/caisse/solde-global', { headers: TRESORIERE });
      assert.equal(res.status, 200);
      const sommeSeed = 5000 + 10000 + 15000 + 5000 + 7500; // 42500
      assert.equal(res.json.soldeGlobal, sommeSeed);
      assert.equal(res.json.nombreCotisations, 5);
      assert.equal(res.json.nombreMembresActives, 4);
      // Cohérence avec le store
      assert.equal(res.json.soldeGlobal, getSoldeGlobal());
    });
  });

  // ---------------------------------------------------------------------------
  // Auth simulée
  // ---------------------------------------------------------------------------
  describe('Auth simulée', () => {
    it("absence d'en-tête d'auth sur une route protégée -> 401 UNAUTHORIZED", async () => {
      const res = await request('GET', '/api/cotisations');
      assert.equal(res.status, 401);
      assert.equal(res.json.code, 'UNAUTHORIZED');
      assert.equal(typeof res.json.error, 'string');
    });

    it('x-user-id inconnu -> 401 UNAUTHORIZED', async () => {
      const res = await request('GET', '/api/cotisations', { headers: { 'x-user-id': 'inconnu' } });
      assert.equal(res.status, 401);
      assert.equal(res.json.code, 'UNAUTHORIZED');
    });

    it('fallback x-user-role fonctionne (TRESORIERE) -> 200', async () => {
      const res = await request('GET', '/api/cotisations', { headers: { 'x-user-role': 'TRESORIERE' } });
      assert.equal(res.status, 200);
      assert.ok(Array.isArray(res.json.cotisations));
      // la trésorière voit tout
      assert.equal(res.json.cotisations.length, 5);
    });

    it('fallback x-user-role fonctionne (MEMBRE) -> 200 vue membre', async () => {
      const res = await request('GET', '/api/cotisations', { headers: { 'x-user-role': 'MEMBRE' } });
      assert.equal(res.status, 200);
      // le fallback MEMBRE mappe sur le premier membre de rôle MEMBRE dans la liste (Awa Diallo)
      // on vérifie que la réponse a la forme "membre" (soldePersonnel, pas nombre global exposé comme total global seul)
      assert.equal(typeof res.json.soldePersonnel, 'number');
      assert.equal(typeof res.json.soldeGlobal, 'number');
      // Toutes les cotisations retournées appartiennent au même membre
      for (const c of res.json.cotisations) {
        assert.equal(c.membreId, res.json.cotisations[0].membreId);
      }
    });

    it('x-user-id prioritaire sur x-user-role', async () => {
      // x-user-id = Awa (MEMBRE) mais role header dit TRESORIERE => doit être traité comme Awa
      const res = await request('GET', '/api/cotisations', {
        headers: { 'x-user-id': 'awa-diallo', 'x-user-role': 'TRESORIERE' },
      });
      assert.equal(res.status, 200);
      assert.equal(typeof res.json.soldePersonnel, 'number');
      // Awa ne voit que ses cotisations
      for (const c of res.json.cotisations) {
        assert.equal(c.membreId, 'awa-diallo');
      }
    });
  });

  // ---------------------------------------------------------------------------
  // RM-01 Validation
  // ---------------------------------------------------------------------------
  describe('RM-01 Validation (POST /api/cotisations)', () => {
    it('rejette un montant 0 -> 400 VALIDATION_ERROR', async () => {
      const res = await request('POST', '/api/cotisations', {
        headers: TRESORIERE,
        body: { ...COTISATION_VALIDE, referenceRecu: 'REC-RM01-0', montant: 0 },
      });
      assert.equal(res.status, 400);
      assert.equal(res.json.code, 'VALIDATION_ERROR');
    });

    it('rejette un montant négatif -> 400 VALIDATION_ERROR', async () => {
      const res = await request('POST', '/api/cotisations', {
        headers: TRESORIERE,
        body: { ...COTISATION_VALIDE, referenceRecu: 'REC-RM01-NEG', montant: -500 },
      });
      assert.equal(res.status, 400);
      assert.equal(res.json.code, 'VALIDATION_ERROR');
    });

    it('rejette un montant décimal -> 400 VALIDATION_ERROR', async () => {
      const res = await request('POST', '/api/cotisations', {
        headers: TRESORIERE,
        body: { ...COTISATION_VALIDE, referenceRecu: 'REC-RM01-DEC', montant: 1500.5 },
      });
      assert.equal(res.status, 400);
      assert.equal(res.json.code, 'VALIDATION_ERROR');
    });

    it('rejette un montant en chaîne -> 400 VALIDATION_ERROR', async () => {
      const res = await request('POST', '/api/cotisations', {
        headers: TRESORIERE,
        body: { ...COTISATION_VALIDE, referenceRecu: 'REC-RM01-STR', montant: '5000' },
      });
      assert.equal(res.status, 400);
      assert.equal(res.json.code, 'VALIDATION_ERROR');
    });

    it('rejette un montant > 5 000 000 -> 400 VALIDATION_ERROR', async () => {
      const res = await request('POST', '/api/cotisations', {
        headers: TRESORIERE,
        body: { ...COTISATION_VALIDE, referenceRecu: 'REC-RM01-MAX', montant: 5_000_001 },
      });
      assert.equal(res.status, 400);
      assert.equal(res.json.code, 'VALIDATION_ERROR');
    });

    it('rejette un membre manquant -> 400 VALIDATION_ERROR', async () => {
      const res = await request('POST', '/api/cotisations', {
        headers: TRESORIERE,
        body: { montant: 1000, referenceRecu: 'REC-RM01-NOMEM', type: 'MENSUELLE' },
      });
      assert.equal(res.status, 400);
      assert.equal(res.json.code, 'VALIDATION_ERROR');
    });

    it('rejette un membre inconnu -> 400 VALIDATION_ERROR', async () => {
      const res = await request('POST', '/api/cotisations', {
        headers: TRESORIERE,
        body: { ...COTISATION_VALIDE, referenceRecu: 'REC-RM01-UNK', membre: 'Personne Inconnue' },
      });
      assert.equal(res.status, 400);
      assert.equal(res.json.code, 'VALIDATION_ERROR');
    });

    it('rejette une referenceRecu vide -> 400 VALIDATION_ERROR', async () => {
      const res = await request('POST', '/api/cotisations', {
        headers: TRESORIERE,
        body: { ...COTISATION_VALIDE, referenceRecu: '   ' },
      });
      assert.equal(res.status, 400);
      assert.equal(res.json.code, 'VALIDATION_ERROR');
    });

    it('rejette une referenceRecu manquante -> 400 VALIDATION_ERROR', async () => {
      const { referenceRecu: _omit, ...sansRef } = COTISATION_VALIDE;
      const res = await request('POST', '/api/cotisations', {
        headers: TRESORIERE,
        body: sansRef,
      });
      assert.equal(res.status, 400);
      assert.equal(res.json.code, 'VALIDATION_ERROR');
    });
  });

  // ---------------------------------------------------------------------------
  // RM-02 RBAC
  // ---------------------------------------------------------------------------
  describe('RM-02 RBAC (POST /api/cotisations)', () => {
    it('POST par PRESIDENTE -> 403 FORBIDDEN', async () => {
      const res = await request('POST', '/api/cotisations', {
        headers: PRESIDENTE,
        body: { ...COTISATION_VALIDE, referenceRecu: 'REC-RBAC-PRES' },
      });
      assert.equal(res.status, 403);
      assert.equal(res.json.code, 'FORBIDDEN');
    });

    it('POST par MEMBRE -> 403 FORBIDDEN', async () => {
      const res = await request('POST', '/api/cotisations', {
        headers: AWA,
        body: { ...COTISATION_VALIDE, referenceRecu: 'REC-RBAC-MEM' },
      });
      assert.equal(res.status, 403);
      assert.equal(res.json.code, 'FORBIDDEN');
    });

    it('POST par TRESORIERE -> 201 Created', async () => {
      const res = await request('POST', '/api/cotisations', {
        headers: TRESORIERE,
        body: { ...COTISATION_VALIDE, referenceRecu: 'REC-RBAC-TRES' },
      });
      assert.equal(res.status, 201);
      assert.ok(res.json.cotisation);
      assert.equal(res.json.cotisation.referenceRecu, 'REC-RBAC-TRES');
      assert.equal(res.json.cotisation.montant, 2500);
      assert.equal(res.json.cotisation.membre, 'Awa Diallo');
      assert.equal(res.json.cotisation.membreId, 'awa-diallo');
    });
  });

  // ---------------------------------------------------------------------------
  // RM-03 Idempotence
  // ---------------------------------------------------------------------------
  describe('RM-03 Idempotence (referenceRecu unique)', () => {
    it('même referenceRecu deux fois -> 201 puis 409 REFERENCE_DUPLICATEE, sans double crédit ni double audit', async () => {
      const payload = { ...COTISATION_VALIDE, referenceRecu: 'REC-DUP-001', montant: 3000 };

      const soldeAvant = getSoldeGlobal();
      const nbCotAvant = listCotisations().length;
      const nbAuditAvant = listAudit().length;

      const first = await request('POST', '/api/cotisations', { headers: TRESORIERE, body: payload });
      assert.equal(first.status, 201);
      assert.equal(first.json.cotisation.referenceRecu, 'REC-DUP-001');

      const soldeApresFirst = getSoldeGlobal();
      const nbCotApresFirst = listCotisations().length;
      const nbAuditApresFirst = listAudit().length;

      assert.equal(soldeApresFirst, soldeAvant + 3000);
      assert.equal(nbCotApresFirst, nbCotAvant + 1);
      assert.equal(nbAuditApresFirst, nbAuditAvant + 1);

      // Deuxième envoi : même référence
      const second = await request('POST', '/api/cotisations', { headers: TRESORIERE, body: payload });
      assert.equal(second.status, 409);
      assert.equal(second.json.code, 'REFERENCE_DUPLICATEE');

      // Aucun double crédit ni double entrée d'audit
      assert.equal(getSoldeGlobal(), soldeApresFirst);
      assert.equal(listCotisations().length, nbCotApresFirst);
      assert.equal(listAudit().length, nbAuditApresFirst);

      // Vérifie qu'il n'y a bien qu'une seule cotisation avec cette référence
      const matches = listCotisations().filter((c) => c.referenceRecu === 'REC-DUP-001');
      assert.equal(matches.length, 1);
    });
  });

  // ---------------------------------------------------------------------------
  // RM-04 ABAC
  // ---------------------------------------------------------------------------
  describe('RM-04 ABAC (visibilité)', () => {
    it('MEMBRE Awa ne voit que ses propres cotisations, soldePersonnel cohérent, soldeGlobal identique au global, nombreCotisations = les siennes', async () => {
      const res = await request('GET', '/api/cotisations', { headers: AWA });
      assert.equal(res.status, 200);

      // Awa a 2 cotisations seed (cot-001 5000, cot-004 5000)
      assert.equal(res.json.cotisations.length, 2);
      for (const c of res.json.cotisations) {
        assert.equal(c.membreId, 'awa-diallo');
        assert.equal(c.membre, 'Awa Diallo');
      }

      // soldePersonnel = somme de ses cotisations uniquement
      assert.equal(res.json.soldePersonnel, 10000);

      // soldeGlobal = solde global réel (toutes cotisations) -> anonymisé mais identique au global
      const sommeGlobale = 5000 + 10000 + 15000 + 5000 + 7500;
      assert.equal(res.json.soldeGlobal, sommeGlobale);

      // nombreCotisations = nombre de SES cotisations
      assert.equal(res.json.nombreCotisations, 2);

      // nombreMembresActives est présent (info globale non sensible)
      assert.equal(res.json.nombreMembresActives, 4);

      // Pas de fuite de données d'autres membres
      const autres = res.json.cotisations.filter((c) => c.membreId !== 'awa-diallo');
      assert.equal(autres.length, 0);
    });

    it("MEMBRE accédant à GET /api/cotisations/:id d'une autre personne -> 403 FORBIDDEN", async () => {
      // cot-002 appartient à Fatou Ndiaye
      const res = await request('GET', '/api/cotisations/cot-002', { headers: AWA });
      assert.equal(res.status, 403);
      assert.equal(res.json.code, 'FORBIDDEN');
    });

    it('MEMBRE accédant à sa propre cotisation -> 200', async () => {
      // cot-001 appartient à Awa
      const res = await request('GET', '/api/cotisations/cot-001', { headers: AWA });
      assert.equal(res.status, 200);
      assert.equal(res.json.id, 'cot-001');
      assert.equal(res.json.membreId, 'awa-diallo');
    });

    it('MEMBRE GET /api/audit -> 403 FORBIDDEN', async () => {
      const res = await request('GET', '/api/audit', { headers: AWA });
      assert.equal(res.status, 403);
      assert.equal(res.json.code, 'FORBIDDEN');
    });

    it('TRESORIERE voit toutes les cotisations et le total global', async () => {
      const res = await request('GET', '/api/cotisations', { headers: TRESORIERE });
      assert.equal(res.status, 200);
      assert.equal(res.json.cotisations.length, 5);
      assert.equal(res.json.soldeGlobal, 42500);
      assert.equal(res.json.nombreCotisations, 5);
      // Pas de soldePersonnel pour la vue gestionnaire
      assert.equal('soldePersonnel' in res.json, false);
    });

    it('PRESIDENTE voit toutes les cotisations et le total global', async () => {
      const res = await request('GET', '/api/cotisations', { headers: PRESIDENTE });
      assert.equal(res.status, 200);
      assert.equal(res.json.cotisations.length, 5);
      assert.equal(res.json.soldeGlobal, 42500);
      assert.equal(res.json.nombreCotisations, 5);
      assert.equal('soldePersonnel' in res.json, false);
    });

    it("TRESORIERE peut accéder à GET /api/cotisations/:id de n'importe quel membre", async () => {
      const res = await request('GET', '/api/cotisations/cot-001', { headers: TRESORIERE });
      assert.equal(res.status, 200);
      assert.equal(res.json.id, 'cot-001');
    });

    it("PRESIDENTE peut accéder à GET /api/cotisations/:id de n'importe quel membre", async () => {
      const res = await request('GET', '/api/cotisations/cot-002', { headers: PRESIDENTE });
      assert.equal(res.status, 200);
      assert.equal(res.json.id, 'cot-002');
    });

    it("GET /api/cotisations/:id inexistant -> 404 NOT_FOUND", async () => {
      const res = await request('GET', '/api/cotisations/cot-999', { headers: TRESORIERE });
      assert.equal(res.status, 404);
      assert.equal(res.json.code, 'NOT_FOUND');
    });
  });

  // ---------------------------------------------------------------------------
  // RM-05 Audit Trail
  // ---------------------------------------------------------------------------
  describe('RM-05 Audit Trail', () => {
    it('une opération POST 201 génère exactement 1 entrée d\'audit horodatée avec acteur/cible/montant/referenceRecu/action', async () => {
      const auditAvant = listAudit().length;

      const res = await request('POST', '/api/cotisations', {
        headers: TRESORIERE,
        body: { membre: 'Fatou Ndiaye', montant: 7500, referenceRecu: 'REC-AUDIT-001', type: 'EXCEPTIONNELLE' },
      });
      assert.equal(res.status, 201);

      const auditApres = listAudit();
      assert.equal(auditApres.length, auditAvant + 1);

      // L'entrée retournée par l'API
      const auditEntry = res.json.auditEntry;
      assert.ok(auditEntry);
      assert.equal(auditEntry.action, 'COTISATION_ENREGISTREE');
      assert.equal(auditEntry.cible, 'Fatou Ndiaye');
      assert.equal(auditEntry.montant, 7500);
      assert.equal(auditEntry.referenceRecu, 'REC-AUDIT-001');
      assert.equal(auditEntry.type, 'EXCEPTIONNELLE');
      assert.deepEqual(auditEntry.acteur, { id: 'mariama-sow', nom: 'Mariama Sow', role: 'TRESORIERE' });

      // horodatage présent et ISO valide
      assert.equal(typeof auditEntry.horodatage, 'string');
      assert.ok(!Number.isNaN(Date.parse(auditEntry.horodatage)), 'horodatage doit être une date ISO valide');

      // L'entrée est bien persistée dans le store (même contenu clé)
      const persisted = auditApres.find((e) => e.referenceRecu === 'REC-AUDIT-001');
      assert.ok(persisted);
      assert.equal(persisted.action, 'COTISATION_ENREGISTREE');
      assert.deepEqual(persisted.acteur, { id: 'mariama-sow', nom: 'Mariama Sow', role: 'TRESORIERE' });
      assert.equal(persisted.cible, 'Fatou Ndiaye');
      assert.equal(persisted.montant, 7500);
    });

    it("aucune entrée d'audit n'est créée sur rejet 400 (validation)", async () => {
      const auditAvant = listAudit().length;
      const res = await request('POST', '/api/cotisations', {
        headers: TRESORIERE,
        body: { ...COTISATION_VALIDE, referenceRecu: 'REC-AUDIT-400', montant: -1 },
      });
      assert.equal(res.status, 400);
      assert.equal(listAudit().length, auditAvant);
    });

    it("aucune entrée d'audit n'est créée sur rejet 403 (RBAC)", async () => {
      const auditAvant = listAudit().length;
      const res = await request('POST', '/api/cotisations', {
        headers: PRESIDENTE,
        body: { ...COTISATION_VALIDE, referenceRecu: 'REC-AUDIT-403' },
      });
      assert.equal(res.status, 403);
      assert.equal(listAudit().length, auditAvant);
    });

    it("aucune entrée d'audit n'est créée sur rejet 409 (doublon)", async () => {
      // Crée une première fois
      const first = await request('POST', '/api/cotisations', {
        headers: TRESORIERE,
        body: { ...COTISATION_VALIDE, referenceRecu: 'REC-AUDIT-409', montant: 1000 },
      });
      assert.equal(first.status, 201);
      const auditApresFirst = listAudit().length;

      // Doublon
      const second = await request('POST', '/api/cotisations', {
        headers: TRESORIERE,
        body: { ...COTISATION_VALIDE, referenceRecu: 'REC-AUDIT-409', montant: 1000 },
      });
      assert.equal(second.status, 409);
      assert.equal(listAudit().length, auditApresFirst);
    });

    it('GET /api/audit accessible pour TRESORIERE et retourne les entrées', async () => {
      const res = await request('GET', '/api/audit', { headers: TRESORIERE });
      assert.equal(res.status, 200);
      assert.ok(Array.isArray(res.json.audit));
      assert.equal(res.json.audit.length, 5); // 5 entrées seed
      // Vérifie la structure d'une entrée
      const entry = res.json.audit[0];
      assert.equal(typeof entry.id, 'string');
      assert.equal(typeof entry.horodatage, 'string');
      assert.equal(typeof entry.action, 'string');
      assert.equal(typeof entry.cible, 'string');
      assert.equal(typeof entry.montant, 'number');
      assert.equal(typeof entry.referenceRecu, 'string');
      assert.equal(typeof entry.acteur, 'object');
      assert.equal(entry.acteur.nom, 'Mariama Sow');
      assert.equal(entry.acteur.role, 'TRESORIERE');
    });

    it('GET /api/audit accessible pour PRESIDENTE', async () => {
      const res = await request('GET', '/api/audit', { headers: PRESIDENTE });
      assert.equal(res.status, 200);
      assert.ok(Array.isArray(res.json.audit));
      assert.equal(res.json.audit.length, 5);
    });
  });

  // ---------------------------------------------------------------------------
  // Cohérence après écriture
  // ---------------------------------------------------------------------------
  describe('Cohérence état après POST', () => {
    it('POST valide met à jour soldeGlobal, nombreCotisations et nombreMembresActives dans la réponse', async () => {
      const res = await request('POST', '/api/cotisations', {
        headers: TRESORIERE,
        body: { membre: 'Aminata Fall', montant: 2000, referenceRecu: 'REC-COH-001', type: 'MENSUELLE' },
      });
      assert.equal(res.status, 201);
      assert.equal(res.json.soldeGlobal, 42500 + 2000);
      assert.equal(res.json.nombreCotisations, 6);
      assert.equal(res.json.nombreMembresActives, 4);
      // La cotisation créée contient l'acteur
      assert.deepEqual(res.json.cotisation.enregistrePar, { id: 'mariama-sow', nom: 'Mariama Sow', role: 'TRESORIERE' });
    });

    it('GET /api/caisse/solde-global reflète le nouveau total après un POST', async () => {
      await request('POST', '/api/cotisations', {
        headers: TRESORIERE,
        body: { membre: 'Aminata Fall', montant: 2000, referenceRecu: 'REC-COH-002', type: 'MENSUELLE' },
      });
      const res = await request('GET', '/api/caisse/solde-global', { headers: TRESORIERE });
      assert.equal(res.status, 200);
      assert.equal(res.json.soldeGlobal, 44500);
      assert.equal(res.json.nombreCotisations, 6);
    });
  });

  // ---------------------------------------------------------------------------
  // JSON invalide
  // ---------------------------------------------------------------------------
  describe('Gestion JSON invalide', () => {
    it('corps JSON invalide -> 400 (erreur JSON)', async () => {
      const res = await request('POST', '/api/cotisations', {
        headers: TRESORIERE,
        rawBody: '{ "membre": "Awa Diallo", montant: }', // JSON malformé
      });
      assert.equal(res.status, 400);
      // Le handler renvoie code INVALID_JSON
      assert.equal(res.json.code, 'INVALID_JSON');
      assert.equal(typeof res.json.error, 'string');
    });
  });

  // ---------------------------------------------------------------------------
  // RM-01 cas limite valide (DERNIER pour ne pas polluer les autres tests)
  // ---------------------------------------------------------------------------
  describe('RM-01 Montant limite valide (isolation / dernier)', () => {
    it('accepte un montant exactement égal à 5 000 000 -> 201', async () => {
      resetStore(); // isolation explicite
      const auditAvant = listAudit().length;
      const soldeAvant = getSoldeGlobal();

      const res = await request('POST', '/api/cotisations', {
        headers: TRESORIERE,
        body: {
          membre: 'Awa Diallo',
          montant: 5_000_000,
          referenceRecu: 'REC-LIMITE-5M',
          type: 'EXCEPTIONNELLE',
        },
      });

      assert.equal(res.status, 201);
      assert.equal(res.json.cotisation.montant, 5_000_000);
      assert.equal(res.json.cotisation.referenceRecu, 'REC-LIMITE-5M');
      assert.equal(res.json.soldeGlobal, soldeAvant + 5_000_000);
      assert.equal(listAudit().length, auditAvant + 1);

      // Nettoyage pour ne pas polluer (même si beforeEach le fera)
      resetStore();
    });
  });
});
