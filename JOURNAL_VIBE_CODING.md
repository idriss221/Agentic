# Journal de bord Vibe Coding — Sprint 1

## 1. En-tête

- **Projet** : Caisse Sociale — Groupement de femmes « Femmes Espoir ».
- **Livrable** : TP Étudiants Partie 1 — Sprint 1 (MVP).
- **Date de rédaction du journal** : 2026-12-23.
- **Dépôt (constaté)** : `https://github.com/idriss221/Agentic.git` (remote `origin` dans `.git/config`). Branche courante constatée : `TP1` (`.git/HEAD`).

### Contexte
Le groupement « Femmes Espoir » a besoin d'un outil numérique simple pour centraliser les cotisations/épargnes, sécuriser les enregistrements (anti-doublon, traçabilité) et donner une vision claire des soldes selon le rôle de l'utilisatrice.

### Périmètre Sprint 1 (MVP livré)
- Consultation de la liste des membres (sans solde).
- Enregistrement d'une cotisation par la Trésorière (montant entier strictement positif, référence de reçu unique).
- Consultation des cotisations/solde selon le rôle : Trésorière/Présidente = vue globale + solde global ; Membre = vue personnelle + solde personnel (et solde global agrégé affiché côté UI, sans détail des autres membres).
- Journal d'audit horodaté et consultable (Trésorière/Présidente uniquement).
- Authentification **simulée** par en-tête HTTP `x-user-id` (pas de vrai login).
- Stockage **en mémoire** (réinitialisé au redémarrage du serveur).

### Hors périmètre explicite (Sprint 1)
- Mobile Money / paiements réels.
- Intérêts composés / calculs financiers avancés.
- Notifications SMS / WhatsApp.
- Authentification réelle (JWT/session), gestion de comptes/mots de passe.
- Persistance base de données réelle (préparation PostgreSQL prévue, non branchée).

### Stack (constatée dans le code)
| Couche | Technologie | Preuve |
|---|---|---|
| Frontend | React 18 + Vite 5 (`react`, `react-dom`, `vite`, `@vitejs/plugin-react`) | `frontend/package.json` |
| Backend | Node.js + Express 4 + CORS | `backend/package.json` (`type: module`, `express`, `cors`) |
| Données | Store mémoire (module JS) + seed de démonstration | `backend/src/store/memoryStore.js`, `backend/src/data/seed.js` |
| API | REST JSON, préfixe `/api` | `backend/src/app.js` |

### Organisation Git (consigne TP)
- Branche `TP1` : Partie 1 livrée (Sprint 1). **Constat** : le dépôt local est sur `TP1`.
- Branche `TP2` : réservée à la Partie 2 (non créée/modifiée dans cette session).
- Tag prévu : `vibe-sprint1` (non créé dans cette session ; aucune commande git exécutée).

---

## 2. Check-list de veille préparatoire

> Légende : `[x]` = pris en compte dans le livrable Sprint 1 / vérifié dans le code ; `[ ]` = hors périmètre ou à faire ultérieurement.

### A. Domaine métier & Produit
- [x] **MVP/exclusions clarifiés** — *Pourquoi utile* : évite le scope creep (pas de Mobile Money/intérêts/SMS dans le Sprint 1) et concentre l'effort sur la valeur démontrable.
- [x] **Caisse communautaire & rôles (Trésorière, Présidente, Membre) définis** — *Pourquoi utile* : les règles d'accès (RBAC/ABAC) et les écrans dépendent du rôle (`backend/src/data/seed.js`, `frontend/src/config/identites.js`).
- [x] **Audit trail prévu** — *Pourquoi utile* : toute opération sensible (enregistrement de cotisation) doit laisser une trace horodatée pour la confiance et le contrôle (`backend/src/store/memoryStore.js`, `backend/src/services/cotisationService.js`).

### B. API REST, RBAC, ABAC, idempotence/anti-doublon, codes HTTP
- [x] **Contrat API REST clair (ressources, méthodes, codes)** — *Pourquoi utile* : permet au frontend et aux tests de s'appuyer sur un comportement prévisible (`backend/src/routes/*.js`).
- [x] **RBAC (qui peut faire quoi) + ABAC (quelles données)** — *Pourquoi utile* : empêche une membre de voir les données d'autrui ou d'enregistrer une cotisation (`authentifier.js`, contrôles dans `cotisations.js` / `audit.js` / `caisse.js`).
- [x] **Idempotence / anti-doublon sur `referenceRecu`** — *Pourquoi utile* : évite de créditer deux fois la caisse pour le même reçu (contrôle en service + index `Set` ; réponse 409). 
- [x] **Codes HTTP cohérents (200/201/400/401/403/404/409)** — *Pourquoi utile* : le frontend et la démo peuvent distinguer validation, auth, droit, conflit, ressource absente.

### C. Node/Express/CORS/monolithe modulaire, React/Vite/useState/useEffect/fetch
- [x] **Backend Node/Express en monolithe modulaire** — *Pourquoi utile* : structure lisible (routes / middlewares / services / store / data) et facile à migrer vers PostgreSQL plus tard.
- [x] **CORS configuré** — *Pourquoi utile* : le frontend Vite (port 5173) peut appeler l'API (port 3001) en local (`backend/src/app.js`).
- [x] **Frontend React + Vite avec `useState`/`useEffect`/`fetch`** — *Pourquoi utile* : MVP sans dépendance lourde, cycle de chargement/erreur/état vide maîtrisé (`frontend/src/App.jsx`, `frontend/src/api/client.js`).
- [x] **Build frontend reproductible** — *Pourquoi utile* : confirme que l'UI compile (script `build` présent ; artefact `frontend/dist/` constaté).

### D. Git & Vibe Coding
- [x] **Dépôt git et branche de livraison identifiés (`TP1`)** — *Pourquoi utile* : isole la Partie 1 et évite de mélanger avec la Partie 2.
- [ ] **Tag `vibe-sprint1` posé** — *Pourquoi utile* : fige le livrable Sprint 1 ; non posé dans cette session (aucune commande git exécutée, contrainte respectée).
- [x] **Journal de bord rédigé** — *Pourquoi utile* : rend le Vibe Coding auditable (prompts/intention, production IA, vérifications, limites).
- [x] **Vérification factuelle (pas d'affirmation non prouvée)** — *Pourquoi utile* : crédibilité du livrable ; les limites de vérification sont explicitées.

---

## 3. Déroulement du Vibe Coding (étapes)

> Reconstitution factuelle à partir des artefacts présents dans le dépôt (code, structure, dist). Aucun historique de conversation n'est stocké dans le repo ; les « prompts/intentions » ci-dessous décrivent l'intention observable des livrables produits.

| Étape | Prompt / intention (reconstituée) | Ce que l'IA a produit | Points vérifiés (lecture code) | Corrections / alignements notables |
|---|---|---|---|---|
| 1. Cadrage | « Poser le MVP caisse sociale (Femmes Espoir), rôles, règles RM-01..RM-05, hors périmètre. » | Structure `backend/` + `frontend/`, seed de données réalistes (5 cotisations, 4 membres, 5 entrées d'audit). | Rôles présents : TRESORIERE, PRESIDENTE, MEMBRE (`seed.js`). Données cohérentes (références REC-2026-001..005). | Hors périmètre explicitement maintenu (pas de Mobile Money/SMS/intérêts). |
| 2. Backend API | « Implémenter l'API Express modulaire avec auth simulée `x-user-id`, RBAC/ABAC, anti-doublon, audit. » | Routes `health`, `membres`, `caisse/solde-global`, `cotisations` (GET liste, GET détail, POST), `audit` ; middlewares `authentifier` + `errorHandler` ; service `cotisationService` ; store mémoire. | `x-user-id` prioritaire, fallback `x-user-role` (`authentifier.js`). 401 si inconnu. 403 POST cotisation si non TRESORIERE. 403 détail cotisation d'autrui pour MEMBRE. 409 référence dupliquée. Audit inséré à la création. | Contrôle d'auth n'accepte que l'id exact quand `x-user-id` est fourni (refus d'une correspondance par nom) pour éviter l'ambiguïté (`authentifier.js:17-22`). |
| 3. Frontend React | « Construire l'UI React/Vite : sélecteur de profil simulé, KPI, formulaire Trésorière, historique, journal d'audit. » | `App.jsx` orchestre les chargements ; composants `Header`, `KpiGrid`, `CotisationSection`, `CotisationHistory`, `AuditLog`, `StatePanel`, `FeedbackAlert` ; client API unique (`api/client.js`) ; formatage FCFA/date (`utils/format.js`). | Rechargement sur changement de profil et sur « Actualiser ». États loading/erreur/vide gérés. Journal d'audit masqué pour MEMBRE (UI + garde composant). POST réussi déclenche rechargement. | **Alignement UI/API sur `type`** : le backend exige `type` chaîne non vide (`cotisationService.js:69-72`, sinon 400). L'UI affiche le champ comme « optionnel » mais envoie la valeur par défaut `'Cotisation mensuelle'` si vide (`CotisationSection.jsx:34-36, 142-154`). Correction/alignement pour éviter un 400 tout en gardant l'ergonomie. |
| 4. Validation / revue | « Vérifier la conformité RM-01..RM-05, les codes HTTP, la séparation des vues. » | Contrôles de validation dans le service, tri plus récent → plus ancien, projection des champs exposés, messages d'erreur JSON uniformes. | Validation membre/montant/référence/type côté service. Codes 400/401/403/404/409/201 observés dans le code. Audit append-only côté store (push, pas de modification/suppression exposée). | Erreurs JSON uniformes (`{ error, code }`) via `ServiceError` et `errorHandler`. |
| 5. Journal | « Rédiger le journal de bord factuel. » | Ce fichier `Agentic/JOURNAL_VIBE_CODING.md`. | Rédigé après lecture du code source ; aucune commande git exécutée ; aucun autre fichier modifié. | Les tests n'ont pas été exécutés dans cette session (voir §8). |

---

## 4. Tableau de conformité RM-01 à RM-05

| Règle | Implémentation (fichiers / éléments) | Code HTTP / comportement | Preuve de vérification (lecture code) |
|---|---|---|---|
| **RM-01** — Validation des données de cotisation : membre existant, montant entier strictement positif ≤ 5 000 000, `referenceRecu` chaîne non vide, `type` chaîne non vide. | `backend/src/services/cotisationService.js` (`validerEtCreerCotisation`) ; membre résolu via `findMembre` (`store/memoryStore.js`). | `400` + `code: VALIDATION_ERROR` pour chaque cas invalide (membre absent/introuvable, montant string/non nombre/non entier/<=0/>5 000 000, référence vide/non string, type vide/non string). | `cotisationService.js:36-72` (contrôles) ; `cotisationService.js:15-24` (`ServiceError`, contrôle entier strictement positif). |
| **RM-02** — Contrôle d'accès par rôle (RBAC) + restriction par ressource (ABAC). | Auth : `backend/src/middlewares/authentifier.js` (résout l'utilisatrice, injecte `req.utilisateur`). RBAC : POST cotisation réservé TRESORIERE (`routes/cotisations.js`) ; audit réservé TRESORIERE/PRESIDENTE (`routes/audit.js`) ; solde global derrière auth (`routes/caisse.js`). ABAC : liste cotisations filtrée par `membreId` pour MEMBRE ; détail cotisation 403 si MEMBRE demande la cotisation d'un autre (`routes/cotisations.js`). | `401 UNAUTHORIZED` si identité absente/inconnue. `403 FORBIDDEN` si rôle non autorisé ou ressource non appartenant au membre. `200` sinon. | `authentifier.js:9-44` ; `cotisations.js:89-95` (POST TRESORIERE only) ; `cotisations.js:52-63` (filtre ABAC MEMBRE) ; `cotisations.js:77-82` (403 détail autre membre) ; `audit.js:18-23`. |
| **RM-03** — Anti-doublon sur `referenceRecu` (unicité). | `backend/src/store/memoryStore.js` : index `Set` `referenceIndex` + `hasReference()` + ajout à l'index lors de `addCotisation()` ; `backend/src/services/cotisationService.js` : vérification avant écriture. Commentaire de migration : contrainte `UNIQUE(reference_recu)` prévue en PostgreSQL. | `409 REFERENCE_DUPLICATEE` avec message explicite, aucun crédit enregistré. | `memoryStore.js:22,49-54,107-125` ; `cotisationService.js:74-78`. |
| **RM-04** — Visibilité des soldes/cotisations selon le rôle. | `backend/src/routes/cotisations.js` : TRESORIERE/PRESIDENTE reçoivent toutes les cotisations + `soldeGlobal` ; MEMBRE reçoit ses cotisations + `soldePersonnel` + `soldeGlobal` (agrégé) + `nombreCotisations` personnel. `backend/src/routes/caisse.js` expose `soldeGlobal`. Front : KPI adapte les libellés et affiche « Mon solde personnel » seulement pour MEMBRE (`KpiGrid.jsx`), historique libellé « Mes épargnes » (`CotisationHistory.jsx`), note « Vue personnelle et solde global anonyme » (`KpiGrid.jsx:96-103`). | `200` avec payload adapté au rôle. | `cotisations.js:36-63` ; `caisse.js:7-13` ; `KpiGrid.jsx:11-91,95-104` ; `CotisationHistory.jsx:14-44`. |
| **RM-05** — Traçabilité / audit immuable horodaté. | `backend/src/services/cotisationService.js` : à chaque création, calcule un `horodatage` ISO, crée la cotisation puis ajoute une entrée d'audit (`action: 'COTISATION_ENREGISTREE'`, acteur, cible, montant, référence, type). `backend/src/store/memoryStore.js` : `addAuditEntry()` pousse en fin de liste (append-only) ; aucune route de modification/suppression d'audit. `backend/src/routes/audit.js` : lecture seule, tri plus récent → plus ancien. | `201` sur création cotisation (retourne cotisation + auditEntry + indicateurs). `200` sur lecture audit. `403` si MEMBRE tente de lire l'audit. | `cotisationService.js:79-108` ; `memoryStore.js:127-144` ; `audit.js:15-27` ; seed d'audit initial `seed.js:66-117`. |

**Note de vérification** : conformité évaluée par lecture statique du code source. Aucun test automatisé exécuté dans cette session (voir §8).

---

## 5. Contrat d'API résumé

Base URL par défaut : `http://localhost:3001/api` (backend). Frontend : `VITE_API_URL` (défaut `http://localhost:3001/api`, `frontend/src/api/client.js`).

### En-têtes
| En-tête | Usage |
|---|---|
| `Content-Type: application/json` | Requis pour les requêtes avec corps JSON (POST). |
| `x-user-id` | Identité simulée (prioritaire). Valeurs seed : `mariama-sow`, `aminata-fall`, `awa-diallo`, `fatou-ndiaye`. |
| `x-user-role` | Fallback d'identité (mappé vers la première utilisatrice du rôle). Accepté par le middleware. |

### Endpoints

| Méthode | Route | Auth | Rôle / accès | Corps (requête) | Réponse succès | Codes possibles |
|---|---|---|---|---|---|---|
| GET | `/api/health` | Non | Public | — | `{ status: "ok", service: "caisse-sociale-api" }` | 200 |
| GET | `/api/membres` | Non | Public (sans solde) | — | `{ membres: [{id, nom, role}] }` | 200 |
| GET | `/api/caisse/solde-global` | Oui | Tout utilisateur authentifié | — | `{ soldeGlobal, nombreCotisations, nombreMembresActives }` | 200, 401 |
| GET | `/api/cotisations` | Oui | TRESORIERE/PRESIDENTE : global ; MEMBRE : ses cotisations uniquement (ABAC) | — | T/P : `{ cotisations, soldeGlobal, nombreCotisations, nombreMembresActives }`. MEMBRE : `{ cotisations, soldePersonnel, soldeGlobal, nombreCotisations, nombreMembresActives }` | 200, 401 |
| GET | `/api/cotisations/:id` | Oui | TRESORIERE/PRESIDENTE : toute cotisation ; MEMBRE : seulement la sienne | — | Objet cotisation | 200, 401, 403, 404 |
| POST | `/api/cotisations` | Oui | **TRESORIERE uniquement** | `{ "membre": "<id ou nom>", "montant": <entier>, "referenceRecu": "<string>", "type": "<string>" }` | `201` `{ cotisation, auditEntry, soldeGlobal, nombreCotisations, nombreMembresActives }` | 201, 400, 401, 403, 409 |
| GET | `/api/audit` | Oui | TRESORIERE ou PRESIDENTE | — | `{ audit: [...] }` (tri plus récent → plus ancien) | 200, 401, 403 |

### Notes contrat (constatées)
- Le champ `type` est **exigé** par le backend (chaîne non vide). L'UI le présente comme optionnel mais envoie `"Cotisation mensuelle"` par défaut si l'utilisateur ne le renseigne pas.
- Le `montant` doit être un **nombre JSON entier** strictement positif (les chaînes sont refusées avec 400).
- `referenceRecu` est normalisée par `trim()` côté service avant contrôle d'unicité et stockage.
- Réponses d'erreur JSON : `{ "error": "<message>", "code": "<CODE>" }`.

---

## 6. Script de démonstration (2 minutes)

### Prérequis / démarrage
Terminal 1 (backend) :
```bash
cd "Agentic/backend"
npm install
npm start
# API attendue sur http://localhost:3001
```

Terminal 2 (frontend) :
```bash
cd "Agentic/frontend"
npm install
npm run dev
# UI attendue sur http://localhost:5173
```

### Déroulé démo

**(a) TRESORIERE — Mariama Sow enregistre une cotisation**
1. Ouvrir `http://localhost:5173`.
2. Vérifier que le profil simulé est « Mariama Sow · Trésorière » (par défaut).
3. Dans « Enregistrer une cotisation », choisir une membre (ex. Awa Diallo), montant `2500`, référence `REC-2026-006`, type laissé vide ou `Cotisation mensuelle`.
4. Cliquer « Enregistrer la cotisation ».
5. Résultat attendu : alerte succès verte, montant formaté en FCFA ; le tableau « Historique des épargnes » et les KPI se rechargent (nouvelle cotisation visible).

Exemple `curl` équivalent :
```bash
curl -i -X POST http://localhost:3001/api/cotisations \
  -H "Content-Type: application/json" \
  -H "x-user-id: mariama-sow" \
  -d '{"membre":"awa-diallo","montant":2500,"referenceRecu":"REC-2026-006","type":"Cotisation mensuelle"}'
# Attendu : HTTP 201 + JSON (cotisation, auditEntry, soldeGlobal, ...)
```

**(b) Bascule MEMBRE — Awa Diallo : solde personnel isolé**
1. Dans le sélecteur « Profil simulé », choisir « Awa Diallo · Membre ».
2. Observer : la section « Enregistrer une cotisation » affiche un bandeau de restriction (lecture seule).
3. Observer les KPI : « Mon solde personnel » visible, « Mes cotisations » visible, « Solde global de la caisse » affiché (agrégé) avec la note « Vue personnelle et solde global anonyme ».
4. Observer l'historique : titre « Mes épargnes », uniquement les cotisations d'Awa Diallo.
5. Observer : le lien/menu « Journal d'audit » est absent.

Vérification API (ABAC) :
```bash
curl -s http://localhost:3001/api/cotisations -H "x-user-id: awa-diallo"
# Attendu : 200, cotisations uniquement pour awa-diallo + soldePersonnel
```

**(c) Bascule PRESIDENTE — Aminata Fall : solde global + journal d'audit**
1. Basculer sur « Aminata Fall · Présidente ».
2. Observer : KPI vue globale (solde global, nombre de cotisations, membres actives) — pas de carte « Mon solde personnel ».
3. Observer : historique global (toutes les membres).
4. Observer : section « Journal d'audit » visible avec les traces horodatées (acteur, rôle, action, cible, montant, référence).
5. Vérifier qu'une tentative d'enregistrement par la Présidente est refusée (côté API) :

```bash
curl -i -X POST http://localhost:3001/api/cotisations \
  -H "Content-Type: application/json" \
  -H "x-user-id: aminata-fall" \
  -d '{"membre":"awa-diallo","montant":1000,"referenceRecu":"REC-TEST-INTERDIT","type":"Test"}'
# Attendu : HTTP 403 + {"error":"...","code":"FORBIDDEN"}
```

**(bonus démo anti-doublon / validation)**
```bash
# Référence déjà utilisée -> 409
curl -i -X POST http://localhost:3001/api/cotisations \
  -H "Content-Type: application/json" \
  -H "x-user-id: mariama-sow" \
  -d '{"membre":"awa-diallo","montant":1000,"referenceRecu":"REC-2026-001","type":"MENSUELLE"}'

# Montant invalide -> 400
curl -i -X POST http://localhost:3001/api/cotisations \
  -H "Content-Type: application/json" \
  -H "x-user-id: mariama-sow" \
  -d '{"membre":"awa-diallo","montant":-500,"referenceRecu":"REC-2026-999","type":"MENSUELLE"}'
```

---

## 7. Commandes de démarrage et de vérification

### Backend (`Agentic/backend`)
```bash
cd Agentic/backend
npm install
npm start        # démarre sur http://localhost:3001 (node src/server.js)
npm run dev      # mode watch (node --watch src/server.js)
```
Port : **3001** (ou `PORT` env).

### Frontend (`Agentic/frontend`)
```bash
cd Agentic/frontend
npm install
npm run dev      # Vite sur http://localhost:5173 (strictPort: true)
npm run build    # build de production (vite build)
npm run preview  # prévisualisation du build
```
Port : **5173** (configuré dans `frontend/vite.config.js`, `strictPort: true`).

### Tests / vérification
| Commande | Statut dans le projet | Constat |
|---|---|---|
| `npm test` (backend) | **Non défini** | Aucun script `test` dans `backend/package.json`. |
| `npm test` (frontend) | **Non défini** | Aucun script `test` dans `frontend/package.json`. |
| `npm run build` (frontend) | Défini | Script présent (`vite build`). Un artefact `frontend/dist/` est présent dans le dépôt (constaté) ; le build n'a pas été relancé dans cette session. |
| `npm run lint` | **Non défini** | Aucun script lint dans les `package.json`. |

**Important (factuel)** : aucune commande de test/build n'a été exécutée pendant la rédaction de ce journal. La conformité ci-dessus repose sur la lecture du code source et la présence des artefacts (`frontend/dist/`). L'absence de suite de tests automatisés est une limite assumée du Sprint 1.

---

## 8. Bilan / limites assumées du Sprint 1

### Ce qui est livré (vérifié par lecture du code)
- API Express modulaire fonctionnelle sur le plan structurel : routes, middleware d'auth simulée, service de validation, store mémoire, gestion d'erreurs JSON.
- Règles métier RM-01 à RM-05 implémentées dans le code (validation, RBAC/ABAC, anti-doublon référence, visibilité par rôle, audit append-only).
- Frontend React/Vite avec sélecteur de profil, KPI, formulaire Trésorière, historique, journal d'audit, états loading/erreur/vide, messages d'erreur API (HTTP/code métier).
- CORS configuré pour le dev local.

### Limites assumées
- **Authentification simulée** : identité portée par `x-user-id` / `x-user-role` (non sécurisé, MVP démo uniquement). Pas de mot de passe, pas de session, pas de JWT.
- **Store mémoire non persistant** : redémarrage du serveur = retour au seed (`memoryStore.js` initialise au chargement). Pas de concurrence multi-instance gérée.
- **Pas de tests automatisés** : aucun script `test`, aucun fichier de test dans `backend/` ou `frontend/` (hors `node_modules`). La vérification réalisée ici est une revue de code statique.
- **Pas de CI/CD, pas de Docker, pas de déploiement** dans ce sprint.
- **`type` exigé par l'API** : le backend refuse un `type` vide ; l'UI compense avec une valeur par défaut. Contrat à stabiliser (rendre optionnel côté API ou obligatoire côté UI) en Sprint suivant.
- **Pas de pagination / filtrage** sur les listes (volume MVP faible).
- **CORS ouvert (`*`)** : acceptable en dev, à restreindre en production.

### Migration PostgreSQL préparée (constatée dans le code)
- `backend/src/store/memoryStore.js` documente la migration : table `membres` (id PK), table `cotisations` avec `UNIQUE(reference_recu)` (garantie RM-03 en base), table `audit` en insertion seule (append-only).
- L'index mémoire `referenceIndex` (Set) simule déjà la contrainte d'unicité.
- Les fonctions du store (`listCotisations`, `addCotisation`, `addAuditEntry`, etc.) forment une surface remplaçable par des requêtes SQL sans changer les routes/services.

### Ce que la Partie 2 pourra reprendre (sans inventer le contenu)
- Remplacer le store mémoire par une persistance PostgreSQL (en s'appuyant sur la préparation `UNIQUE(reference_recu)` et la séparation store/service déjà en place).
- Ajouter une authentification réelle à la place du header simulé.
- Ajouter des tests automatisés (API + UI) et une CI.
- Durcir la sécurité (CORS restreint, rate limiting, validation schéma, secrets).
- Étendre le périmètre fonctionnel selon le sujet de la Partie 2 (à définir dans le TP Partie 2) — **aucune fonctionnalité Partie 2 n'est anticipée ici**.
