# Édition des pages avec une IA

Les pages du site sont **pilotées par des données JSON** : une page = un fichier
JSON validé par un schéma strict au build. Une IA (ou un humain) modifie une page
en retournant un fichier JSON — jamais en touchant aux composants.

## Comment une page est assemblée

```
src/content/pages/{lang}/{slug}.json   →  SEO (title, description, jsonLd) + liste ordonnée de blocs
src/content/site/{lang}.json           →  habillage partagé : marque, navigation, CTA header, contact, footer
```

| Fichier | Rendu |
|---|---|
| `pages/fr/home.json` | `/` (accueil, `src/pages/index.astro`) |
| `pages/fr/{slug}.json` | `/{slug}` (français = langue par défaut, sans préfixe) |
| `pages/{lang}/{slug}.json` | `/{lang}/{slug}` (toute autre langue) |

Chaque bloc du JSON a un `type` ; `src/blocks/BlockRenderer.astro` choisit le
composant d'affichage correspondant (`src/components/blocks/*.astro`). Le JSON-LD
`FAQPage` est généré automatiquement depuis un bloc `faq` — il ne faut pas le
dupliquer dans le JSON.

**Aucune route ni composant à écrire pour ajouter ou modifier une page** : un
fichier JSON suffit. Les routes statiques (`/mentions-legales`,
`/confidentialite`, `/api/contact`) restent en `.astro`.

## Références (générées, à jour)

| Fichier | Rôle |
|---|---|
| `docs/schema/blocks.md` | Cookbook : description + exemple valide pour chaque type de bloc |
| `docs/schema/page.schema.json` | JSON Schema d'un fichier de page (`z.toJSONSchema`) |
| `docs/schema/site.schema.json` | JSON Schema du fichier de configuration de site |

> Ces fichiers sont générés par `pnpm schema` depuis `packages/site-kit` :
> ne jamais les éditer à la main.

## Prompt standard (modifier une page)

```
Tu modifies la page « {slug} » du site Emenella.

Règles :
1. Ne renvoyer QUE le JSON complet du fichier src/content/pages/{lang}/{slug}.json,
   rien d'autre (pas de prose, pas de code).
2. Respecter strictement le schéma : docs/schema/blocks.md (cookbook par type de
   bloc) et docs/schema/page.schema.json. Chaque champ a une description ; les
   champs « Markdown » acceptent **gras**, [lien](url), `code` et listes.
3. title ≤ {max} caractères (marque comprise), description ≤ 170 caractères.
4. Ton : professionnel et factuel, en français. Chaque terme technique est
   expliqué en une phrase pour un public non technique. Aucun jargon non expliqué.
5. Messages d'erreur (si le contenu en contient) en anglais ; le reste en français.
6. Ne pas inventer de prix, de garantie ou de délai : se limiter au cahier des
   charges (AGENTS.md §4) et au contenu existant.
7. « Sauvetage » reste l'offre en tête du bloc « offers » (featured : true),
   et la ligne « Devis définitif selon périmètre — réponse sous 48 h. » reste
   présente (footnote).

Demande : {description de la modification}

JSON actuel :
{contenu de src/content/pages/{lang}/{slug}.json}
```

## Boucle de vérification (après chaque modification)

```bash
pnpm check:data   # 1. valide le JSON contre le schéma (erreurs lisibles, avec le chemin du champ)
pnpm build        # 2. assemble le site — casse si un bloc inconnu ou un champ invalide
```

- `check:data` valide aussi les **références** : les valeurs de `need` (bloc
  `offers`) existent bien dans la liste du formulaire, les images pointées par
  `photo.src` existent dans `public/`.
- Une erreur de schéma indique le **chemin exact** du champ fautif
  (ex. `blocks[0].type : Invalid discriminator value`).
- Pendant la phase de migration, on ajoute un diff HTML
  (`scripts/diff-html.mjs <snapshot>/`) pour vérifier qu'une modification de
  données ne change rien d'autre que l'intentionnel.

## Ajouter une langue

1. Créer `src/content/site/{lang}.json` (copier `fr.json`, traduire l'habillage).
2. Créer le dossier `src/content/pages/{lang}/` avec les pages traduites.

Aucun code à modifier : les routes `[lang]/[...slug].astro` et `[slug].astro`
découvrent les pages automatiquement au build.

## Ajouter un type de bloc

Voir la procédure dans `AGENTS.md` (§ « Ajouter un type de bloc ») : 3 endroits à
toucher (schéma + documentation dans `packages/site-kit`, composant dans
`src/components/blocks/`, cas du `switch` dans `src/blocks/BlockRenderer.astro`).
