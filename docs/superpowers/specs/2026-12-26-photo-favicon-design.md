# Favicon photo — design (2026-12-26)

Changement small : remplacer le favicon par défaut (logo Vite) par le visage d'Erwan, coins arrondis.

## Intent

Marque personnelle : le visage dans l'onglet est un rappel de marque plus fort qu'un monogramme. La photo a un fond bleu nuit cohérent avec le thème sombre du site.

## Approaches

| Option | Trade-off | Verdict |
|---|---|---|
| **A. Favicon photo** (1:1 centré sur le visage, coins arrondis) | Perte de détail à 16 px (silhouette lisible) ; régénération si la photo change | **Choisie** (décision Erwan, 2026-12-26) |
| B. Monogramme « E » SVG | Net à toutes les tailles, moins personnel | Écartée |
| C. Hybride (photo + fallback « E ») | Redondant pour une seule photo | Écartée |

## Design

- **Source** : `assets-source/emenella.jpg` (l'original 3280×4928, déjà source des autres assets).
- **Recadrage** : carré 1:1 depuis le haut, offset proportionnel (`top = H × 30/1352`) — calé sur l'aperçu validé (crop 0..900 × 30..930 en 900 px de large).
- **Coins arrondis** : rayon ≈ 22 % de la taille, appliqués après redimensionnement (masque SVG `dest-in`, fond transparent).
- **Sorties** : `public/favicon.ico` multi-tailles PNG-encoded (16, 32, 48) — conteneur ICO écrit à la main dans le script, **aucune dépendance ajoutée**.
- **`BaseLayout.astro`** : un seul `<link rel="icon" href="/favicon.ico" />` (les liens `favicon.svg` + `favicon.ico` Vite sont remplacés).
- **Suppression** : `public/favicon.svg` (logo Vite).
- **Vérification** : `scripts/check-favicon.mjs` — parse l'ICO généré (n° d'entrées, tailles 16/32/48, dimensions réelles des PNG, coins transparents) ; exécuté après `pnpm assets`.
- **README** : mise à jour de la ligne `pnpm assets`.

## Non-goals

- Pas d'`apple-touch-icon`, pas de favicon SVG dédié, pas de variante clair/sombre (le fond photo gère les deux thèmes).
- Pas de test-runner ajouté (pas d'infrastructure de tests dans le dépôt) : le check est un script Node autonome.
