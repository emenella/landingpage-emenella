# Emenella — Landing page

Landing page de devis pour **Erwan Menella** (développeur freelance) : mise en ligne, DevOps
(CI/CD, sauvegardes, maintenance) et **sauvetage de projets créés avec des outils d'IA**
(Lovable, Bolt, Cursor…). Objectif unique : **une demande de devis** (formulaire + Discord).

> Source de vérité : [AGENTS.md](./AGENTS.md).

## Stack

- **Astro 7** (site statique + 1 route serveur) + **Tailwind CSS v4** (config CSS-first dans
  `src/styles/global.css`)
- **Cloudflare** : adaptateur `@astrojs/cloudflare`. ⚠️ **Note infrastructure (2026)** : le
  support de *Cloudflare Pages* a été supprimé dans l'adaptateur officiel (v13+) — le site se
  déploie sur **Cloudflare Workers + assets statiques**, le successeur de Pages : même domaine
  `emenella.fr`, HTTPS forcé, CDN mondial. Le DNS reste géré par Cloudflare (cf. AGENTS.md §7.4).
- Composants **style shadcn écrits nativement en Astro** (`src/components/ui/`) : zéro runtime
  framework, zéro JS superflu (contrainte AGENTS.md §7.1 « pas de dépendance inutile »).
  Les 3 éléments interactifs — bascule de thème, accordéon FAQ, formulaire — sont du JS
  vanilla minimal (~1 Ko).
- Formulaire : endpoint `POST /api/contact` (**fichier `.ts`** obligatoire en Astro 7 — un
  fichier `.astro` est une page, pas un endpoint) → **API REST du Cloudflare Email Service** →
  `contact@emenella.fr` + confirmation écrite au client.
- Analytics : **Plausible**, sans cookies, **pas de bandeau cookies**.

## Développement

```bash
pnpm install
pnpm dev        # serveur de développement (workerd, comme en prod)
pnpm build      # build production (dist/)
pnpm preview    # prévisualiser le build (workerd)
pnpm lint       # astro check (lint TypeScript + Astro)
pnpm assets     # régénérer src/assets/erwan.webp + public/og-image.png (sharp)
```

Package manager : **pnpm**. Node ≥ 22.23.4.

Scripts de build des dépendances (esbuild, sharp, workerd) autorisés dans
`pnpm-workspace.yaml` (`allowBuilds`) — requis pour `pnpm install` en CI.

## Variables d'environnement

Le site tourne sur le runtime `workerd` : les variables **runtime** se lisent via
`process.env` (jamais `import.meta.env`, qui est figé au build).

| Variable | Où | Rôle |
|---|---|---|
| `CLOUDFLARE_EMAIL_TOKEN` | **Secret** — dashboard Cloudflare (prod) / `.dev.vars` (local) | Envoi du formulaire (permission « Email Sending Write » uniquement, token dédié distinct du token CI) |
| `CLOUDFLARE_ACCOUNT_ID` | dashboard (vars) / `.dev.vars` (local) | Identifiant du compte Cloudflare |
| `EMAIL_FROM` | `wrangler.jsonc` (default) ou dashboard | Adresse « from » (`contact@emenella.fr`) |
| `EMAIL_API_URL` | `.dev.vars` (test local uniquement) | Pointer l'API vers un mock (`scripts/mock-cloudflare-email.mjs`) |
| `PLAUSIBLE_DOMAIN`, Discord URL | `src/lib/config.ts` (valeurs stables de la marque) | Analytics / CTA Discord |

**Staging / PR (previews)** : `CLOUDFLARE_EMAIL_TOKEN` (secret GitHub) et
`CLOUDFLARE_ACCOUNT_ID` (variable GitHub) — cf. [Déploiement](#déploiement).

- **Local** : créer `.dev.vars` à la racine (gitignored) — voir [.env.example](./.env.example)
  pour la liste et le mock : `node scripts/mock-cloudflare-email.mjs`.
- **Production** : dans le dashboard Cloudflare (Workers → votre worker → Settings) :
  - `CLOUDFLARE_EMAIL_TOKEN` comme *secret* (token API dédié, permission « Email Sending Write ») ;
  - `CLOUDFLARE_ACCOUNT_ID` en variable simple ;
  - **prérequis** : domaine `emenella.fr` on-boarded dans **Email Sending** (le dashboard crée
    les enregistrements DNS `cf-bounce.*` automatiquement) et plan **Workers Paid** (envoi vers
    les adresses clients non « vérifiées », cf. docs pricing).

## Structure

```
wrangler.jsonc                  # config Cloudflare minimale (le reste est généré par l'adaptateur)
.env.example                    # référence des variables
.github/workflows/deploy.yml    # CI/CD : lint → build → deploy (wrangler)
public/
├── og-image.svg / og-image.png # Open Graph 1200×630 (PNG généré par sharp)
└── robots.txt
assets-source/
└── emenella.jpg                # photo d'origine (3280×4928) — source non servie
scripts/
├── generate-assets.mjs         # photo → webp, SVG → PNG OG
└── mock-cloudflare-email.mjs   # mock du Cloudflare Email Service local (test du flux email)
src/
├── layouts/BaseLayout.astro    # head SEO/OG, script thème anti-flash, Plausible, JSON-LD
├── components/                 # sections (Header…Footer) + ThemeToggle
├── components/ui/              # button, card, badge, input, label, textarea, select, accordion
├── pages/
│   ├── index.astro             # landing page
│   ├── api/contact.ts          # POST /api/contact (prerender=false) → Cloudflare Email Service
│   ├── mentions-legales.astro
│   └── confidentialite.astro
└── lib/
    ├── config.ts               # constantes site (email, Discord, URL)
    ├── validation.ts           # validation formulaire (serveur + miroir client)
    └── email.ts                # envoi Cloudflare Email Service (demande + confirmation)
```

## À faire avant mise en production (AGENTS.md §11.2 — non bloquant)

- [ ] **Lien Discord final** (invite du serveur) → `src/lib/config.ts` (`discordUrl`)
- [ ] **Cloudflare Email Service** : domaine `emenella.fr` on-boarded (Email Sending), plan
  **Workers Paid** actif, `CLOUDFLARE_EMAIL_TOKEN` (secret, permission « Email Sending Write »)
  + `CLOUDFLARE_ACCOUNT_ID` configurés sur le worker
- [ ] **SIRET** → compléter `src/pages/mentions-legales.astro` après immatriculation
- [ ] **Enregistrements DNS** chez Cloudflare : CNAME → worker `landingpage-emenella` (apex + www), MX O2Switch, TXT SPF/DKIM/DMARC ; custom domain `emenella.fr` sur le worker
- [ ] **CI** : secret `CLOUDFLARE_API_TOKEN` dans le dépôt GitHub
- [ ] **CI (staging/PR)** : variable `CLOUDFLARE_ACCOUNT_ID` + secret `CLOUDFLARE_EMAIL_TOKEN`
      dans le dépôt GitHub (Settings → Variables / Secrets)
- [ ] Lighthouse ≥ 90 (Perf / A11y / Best / SEO) mobile + desktop sur le domaine final

## Déploiement

GitHub Actions (`.github/workflows/deploy.yml`) : `lint (astro check) → build → deploy`
via `wrangler` (config générée dans `dist/server/wrangler.json`).

| Déclencheur | Cible | Résultat |
|---|---|---|
| push `main` | **production** (`wrangler deploy`) | `emenella.fr` (worker `landingpage-emenella`) |
| push `staging` | **Worker Preview** `staging` | URL stable `staging-landingpage-emenella.<compte>.workers.dev`, `noindex` automatique, mise à jour à chaque push |
| pull request | **Worker Preview** `pr-<n°>` | URL commentée dans la PR à l'ouverture/à chaque commit ; preview supprimée à la fermeture de la PR |

Les **Worker Previews** (Cloudflare, open beta, wrangler ≥ 4.136.3) sont des environnements
isolés sous le même worker que la prod : ils n'en héritent ni des variables, ni des secrets.
Le CI (re)les fournit donc à chaque déploiement de preview :

- **variable GitHub** `CLOUDFLARE_ACCOUNT_ID` (Settings → Variables) ;
- **secret GitHub** `CLOUDFLARE_EMAIL_TOKEN` (Settings → Secrets) — même token dédié
  « Email Sending Write » que la prod ;
- `EMAIL_FROM` est passé en flag CLI (défaut durci dans `src/lib/email.ts`).

Le routage **workers.dev** du worker doit rester activé dans le dashboard Cloudflare
(Settings → Domains & Routes), sinon les preview URLs renverraient une erreur 1042.
