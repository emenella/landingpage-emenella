# Favicon photo — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remplacer le favicon Vite par un carré arrondi du visage d'Erwan, généré depuis la photo source et branché dans le layout.

**Architecture:** `scripts/generate-assets.mjs` gagne une 3ᵉ étape : recadrage 1:1 de `assets-source/emenella.jpg`, coins arrondis (masque SVG sharp), export en `public/favicon.ico` multi-tailles (16/32/48, PNG-encoded, conteneur ICO écrit à la main — aucune nouvelle dépendance). Un script de vérification `scripts/check-favicon.mjs` valide le binaire généré (TDD : écrit et en échec avant la génération).

**Tech Stack:** Node ≥22, sharp 0.35, pnpm. Pas de test-runner (absent du dépôt) : le check est un script Node autonome.

**Spec:** `docs/superpowers/specs/2026-12-26-photo-favicon-design.md`

## Global Constraints

- Package manager : **pnpm** ; **aucune dépendance ajoutée** (conteneur ICO écrit à la main).
- Messages d'erreur en **anglais** (convention AGENTS.md) ; sorties de succès en français (`✔ …`) comme dans `generate-assets.mjs` existant.
- Fichiers générés **commités** : le build ne dépend pas de `pnpm assets`.
- Rayon des coins : `round(size × 0.22)` ; offset du recadrage : `round(H × 30/1352)` (calé sur l'aperçu validé).
- Le `favicon.ico` final contient exactement les tailles 16, 32, 48.

## Review Focus

1. **Photo source à dimensions différentes** (ex. nouvel original) → le recadrage reste un carré 1:1 correct : le check (Task 1) assert les dimensions carrées des entrées ; le calage du visage est visuel (Task 2, étape 4).
2. **Ancien binaire invalide** : le `favicon.ico` actuel est un PNG brut, pas un conteneur ICO → le check (Task 1, étape 2) doit échouer proprement sur le header (message lisible, exit 1), pas crasher.
3. **Coins réellement transparents** (alpha 0), pas noirs → le check (Task 1) lit l'alpha des 4 coins et du centre.
4. **Lien mort après suppression de `favicon.svg`** (Task 2) → le build/lint passe et seul `/favicon.ico` est référencé.
5. **Lisibilité à 16 px dans un onglet** (clair OU sombre) → check visuel final montré à Erwan (Task 2, étape 4).

---

### Task 1: Génération du favicon + check

**Files:**
- Create: `scripts/check-favicon.mjs`
- Modify: `scripts/generate-assets.mjs`
- Regenerate: `public/favicon.ico`

**Interfaces:**
- Consumes: `assets-source/emenella.jpg` (3280×4928), `sharp` (devDep existante).
- Produces: `public/favicon.ico` — conteneur ICO, 3 entrées PNG-encoded 16/32/48, coins alpha 0. Le check s'appelle `node scripts/check-favicon.mjs` (exit 0 = OK, exit 1 + message anglais sinon).

- [ ] **Step 1: Écrire le check `scripts/check-favicon.mjs` (le « test »)**

Script autonome, sans runner. Assertions exactes sur `public/favicon.ico` :
1. Le fichier existe ; header ICO valide : `reserved === 0`, `type === 1`, `count === 3`.
2. Les 3 entrées (ICODIRENTRY, 16 bytes) donnent les tailles `[16, 32, 48]` dans cet ordre, `planes === 1`, `bitCount === 32`.
3. Chaque image (extraite via `offset`/`size`) est un PNG décodable par `sharp` avec `width === height ===` la taille annoncée.
4. Coins transparents : alpha des pixels `(0,0)`, `(S-1,0)`, `(0,S-1)`, `(S-1,S-1)` < 128 ; centre opaque : alpha de `(S/2, S/2)` > 128 (via `sharp(buf).raw().toBuffer({ resolveWithObject: true })`).
5. Toute violation → `console.error` en anglais (chemin du champ concerné) + `process.exit(1)` ; succès → `console.log('✔ public/favicon.ico   16/32/48 px, coins arrondis (alpha)')` + exit 0.

Format du conteneur (little-endian) — à la fois spec du check et du générateur :
```
ICONDIR : u16 reserved=0, u16 type=1, u16 count=N          (6 bytes)
ENTRY×N : u8 w, u8 h, u8 colors=0, u8 reserved=0,
          u16 planes=1, u16 bitCount=32, u32 size, u32 offset (16 bytes)
Données : les N PNG concaténés, offset = 6 + 16*N + somme des PNG précédents
```

- [ ] **Step 2: Lancer le check — il doit échouer**

Run : `node scripts/check-favicon.mjs`
Expected : exit 1, erreur lisible en anglais (le `favicon.ico` actuel est un PNG brut 32×32 → échec du header, pas de crash).

- [ ] **Step 3: Ajouter l'étape favicon dans `scripts/generate-assets.mjs`**

Après la lecture de `photo` (et le `metadata()` de la photo pour `W`/`H`) :
- `const ICO_SIZES = [16, 32, 48]` ; crop `sharp(photo).extract({ left: 0, top: Math.round(H * 30 / 1352), width: W, height: W })`.
- Par taille `s` : `.resize(s, s)` puis `.composite([{ input: masqueSvg, blend: 'dest-in' }]).png().toBuffer()`, avec masque = `<svg xmlns="http://www.w3.org/2000/svg" width="s" height="s"><rect width="s" height="s" rx="round(s * 0.22)"/></svg>` (Buffer).
- Assembler le conteneur ICO (format ci-dessus, `Buffer.alloc` + `writeUInt16LE`/`writeUInt32LE`) et écrire `public/favicon.ico`.
- Ligne de log finale : `✔ public/favicon.ico       16/32/48 px, coins arrondis (favicon photo)` — et ajouter l'étape 3 au commentaire d'en-tête du script.

- [ ] **Step 4: Régénérer + vérifier**

Run : `pnpm assets && node scripts/check-favicon.mjs`
Expected : le check passe (exit 0, `✔ public/favicon.ico …`). Vérifier aussi que `src/assets/erwan.webp` et `public/og-image.png` sont inchangés : `git status --short` ne doit montrer que `public/favicon.ico` modifié (+ les fichiers du script).

- [ ] **Step 5: Commit**

```bash
git add scripts/check-favicon.mjs scripts/generate-assets.mjs public/favicon.ico
git commit -m "feat: favicon photo (carré arrondi, ICO 16/32/48)"
```

---

### Task 2: Brancher le favicon dans le layout

**Files:**
- Modify: `src/layouts/BaseLayout.astro` (lignes 42–44)
- Modify: `README.md` (ligne 34)
- Delete: `public/favicon.svg`

**Interfaces:**
- Consumes: `public/favicon.ico` (Task 1).
- Produces: un seul `<link rel="icon" href="/favicon.ico" />` dans le `<head>` de toutes les pages.

- [ ] **Step 1: Remplacer les deux liens favicon de `BaseLayout.astro`**

Remplacer :
```html
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="icon" href="/favicon.ico" />
```
par :
```html
    <link rel="icon" href="/favicon.ico" />
```
(Commentaire `<!-- Favicon -->` conservé.)

- [ ] **Step 2: Supprimer l'ancien SVG Vite + mettre à jour le README**

`git rm public/favicon.svg` — et dans `README.md`, la ligne :
```
pnpm assets     # régénérer src/assets/erwan.webp + public/og-image.png (sharp)
```
devient :
```
pnpm assets     # régénérer src/assets/erwan.webp + public/og-image.png + public/favicon.ico (sharp)
```

- [ ] **Step 3: Lint**

Run : `pnpm lint`
Expected : 0 erreur (aucune référence restante à `favicon.svg`).

- [ ] **Step 4: Check visuel final — montrer le résultat**

Extraire les entrées 16/32/48 du `public/favicon.ico` généré et composer un aperçu sur fond `#0a111f` (comme l'aperçu de brainstorming) dans `/tmp/opencode/favicon-final.png`, puis le montrer à Erwan : les coins arrondis lisibles, pas d'effet pastiche, bon calage du visage. S'il demande un autre calage/rayon : ajuster `top` ou le coefficient `0.22` dans `generate-assets.mjs`, rejouer Task 1 étapes 4–5.

- [ ] **Step 5: Commit**

```bash
git add src/layouts/BaseLayout.astro README.md
git commit -m "feat: brancher le favicon photo dans le layout"
```
(La suppression de `public/favicon.svg` est déjà staged depuis l'étape 2 et entre dans ce commit.)
