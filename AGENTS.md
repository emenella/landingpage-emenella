## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

Package manager : **pnpm** (scripts `dev`, `build`, `preview`, `astro`, `check:data`, `schema`).

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Conventions

- **Messages d'erreur en anglais.** Tous les messages d'erreur — côté serveur (`throw new Error`, `console.error/warn/info`, réponses API) et côté utilisateur (validation du formulaire) — sont rédigés en anglais. Le reste du contenu (texte du site, emails, messages de succès) reste en français.

## Architecture — pages pilotées par des données

Les pages sont assemblées depuis des **fichiers de données JSON** validés au build par le schéma partagé **`packages/site-kit`** (`@emenella/site-kit`). Modifier une page = modifier son JSON — jamais les composants.

```
src/content/pages/{lang}/{slug}.json  →  SEO + liste ordonnée de blocs   (1 page = 1 fichier)
src/content/site/{lang}.json          →  habillage partagé (marque, nav, CTA header, contact, footer)
```

| Fichier de données | URL générée |
|---|---|
| `pages/fr/home.json` | `/` (`src/pages/index.astro`) |
| `pages/fr/{slug}.json` | `/{slug}` (`src/pages/[slug].astro` — français = langue par défaut, sans préfixe) |
| `pages/{lang}/{slug}.json` | `/{lang}/{slug}` (`src/pages/[lang]/[...slug].astro` — toute autre langue) |

Un fichier JSON suffit pour créer une page : les routes découvrent les collections au build (`src/content.config.ts`, `glob` loader, schéma `PageDataSchema`). Les routes statiques (`.astro`) restent prioritaires : pages légales (`/mentions-legales`, `/confidentialite`), `/api/contact`, `/404`.

**Scripts de validation** (à lancer après toute modification de données ou de schéma) :

- `pnpm check:data` — valide les JSON contre le schéma + les références (valeurs `need` du formulaire, images dans `public/`). Erreurs lisibles avec le chemin exact du champ.
- `pnpm schema` — régénère `docs/schema/` (`page.schema.json`, `site.schema.json`, `blocks.md`), la référence donnée aux IA.
- `pnpm build` — assemble le site ; casse si un bloc inconnu ou un champ invalide.

Guide complet (prompt standard, boucle de vérification, ajout d'une langue) : **`docs/AI-EDITING.md`**.

### Ajouter un type de bloc

Trois endroits, dans cet ordre :

1. **Schéma + documentation** dans `packages/site-kit/src/` :
   - `blocks.ts` — `export const XxxBlockSchema = z.object({ type: z.literal('xxx'), ... })` ; l'ajouter à l'union `BlockSchema` (discriminée sur `type`) à la fin du fichier.
   - `docs.ts` — ajouter une entrée à `BLOCK_DOCS` (`type`, `summary`, `example` : un exemple JSON valide minimal).
2. **Composant d'affichage** dans `src/components/blocks/` : `xxx.astro`, props `{ data: XxxBlock }` — composants « purs » : aucun accès aux données globales, style cohérent avec les blocs existants.
3. **Rendu** dans `src/blocks/BlockRenderer.astro` : ajouter le `case 'xxx':` du `switch` (exhaustif — le `never` vérifie que tout le monde a été couvert).

Puis : `pnpm check:data && pnpm schema && pnpm build` et, si le contenu existant est impacté, un diff HTML (`scripts/diff-html.mjs <snapshot>/`).

Le cas `contact` est particulier : `ContactForm.astro` porte la logique du formulaire (validation, honeypot, endpoint) — le JSON ne pilote que le titre, le sous-titre et l'`id`.

---

# Projet — Landing page « Emenella » (cahier des charges)

> Document révisé (v1.1). **Source de vérité pour le développement** : construire la page sans poser de question, en appliquant les hypothèses §10 telles quelles. Les hypothèses non confirmées sont signalées dans « À confirmer avant mise en production ».

## 0. État actuel du dépôt

- Starter **Astro + Tailwind v4** (plugin `@tailwindcss/vite` dans `astro.config.mjs`), package manager **pnpm**.
- `src/` contient uniquement les fichiers du starter (`assets/`, `components/`, `layouts/`, `pages/`, `styles/`). La page doit être construite à partir de zéro selon ce document.
- Aucun serveur de production, pas encore de CI/CD, pas encore de pages légales.

**Infrastructure confirmée (v1.2)** : site sur **Cloudflare Pages** · enregistrement du domaine + boîte mail **O2Switch** (`contact@emenella.fr`) · **DNS** géré par **Cloudflare** (redirection DNS) · envoi du formulaire via **Cloudflare Email Service** (API REST).

## 1. Contexte

| Élément | Valeur |
|---|---|
| Porteur | **Erwan Menella**, développeur freelance (diplômé de l'École 42) |
| Offre principale | **Mise en ligne, DevOps** (CI/CD, sauvegardes, maintenance) et **sauvetage de projets créés avec des outils d'IA** (Lovable, Bolt, Cursor…) par des non-développeurs |
| Offres secondaires | Sites **WordPress** et **landing pages** clé en main |
| Mode de travail | **100 % à distance et 100 % écrit** (messagerie, mail, Discord/Slack) |
| Contact devis | **Email** `contact@emenella.fr` + **Discord** (serveur de suivi clients, handle `emenella`) — pas de téléphone |
| Infrastructure | Site : **Cloudflare Pages** · Domaine + mail : **O2Switch** · DNS : **Cloudflare** |
| Nom de marque | **« Emenella »** — Erwan « emenella » Menella |
| Contrainte dure | **AUCUN téléphone.** Ni numéro, ni prise de rendez-vous téléphonique affichée |

## 2. Objectif de la page

**Objectif unique : obtenir une demande de devis** via (a) le formulaire et (b) un message Discord.

### KPI
- **3 demandes de devis qualifiées / mois** dès le **3ᵉ mois**, puis **5–8 / mois** à **12 mois**.
- Une demande est **« qualifiée »** si le formulaire contient un **lien de projet fonctionnel** ET un **besoin clair** (mise en ligne, CI/CD, sauvegarde ou maintenance).

### Sous-indicateurs (Plausible)
| Indicateur | Cible |
|---|---|
| Taux de conversion visiteur → formulaire soumis | ≥ **1,5–2 %** |
| Délai de réponse à toute demande | ≤ **48 h** (garantie affichée) |

## 3. Cible

Fondateurs non techniques, indie hackers, TPE/PME ayant un projet généré par IA et ne sachant pas le déployer, le sécuriser ou le maintenir.

### Persona 1 — « Thomas, le fondateur bloqué »
- **Profil** : ~30 ans, fondateur solo / indie hacker, prototype SaaS/e-commerce construit avec Lovable / Cursor.
- **Besoin** : le prototype tourne sur sa machine ; il veut le **mettre en ligne** (domaine propre) pour ses premiers utilisateurs bêta.
- **Peur** : avoir « perdu son investissement » (mois + abonnements IA) pour un projet « qui ne veut pas partir ».
- **Objection** : « Est-ce que c'est vraiment déployable, sécurisé, et qui est appelé si ça casse à 23 h ? »

### Persona 2 — « Claire, la dirigeante qui externalise »
- **Profil** : ~45 ans, dirigeante TPE/PME (5–20 pers.), site/app fait par un freelance ou un outil IA.
- **Besoin** : **maintenir, sécuriser, sauvegarder** son produit en continu, sans embaucher.
- **Peur** : dépendre d'un seul développeur (verrouillage) et perdre l'accès si cette personne disparaît.
- **Objection** : « Et si le dev part ? Est-ce que le code m'appartient vraiment ? Serai-je prise en otage ? »

## 4. Offres et prix

Règles d'affichage :
- Le **« sauvetage »** est l'**offre d'appât** (bas risque, rapide) → **en tête du tableau**.
- Une ligne **« Devis définitif selon périmètre — réponse sous 48 h »** accompagne le tableau.

| Offre | Ce que le client obtient | Fourchette réelle | Affiché « à partir de » | Majoration |
|---|---|---|---|---|
| **🚑 Sauvetage de projet** | Audit + correctifs pour rendre le projet déployable + **1ᵉʳ déploiement** | 100–300 € | **100 €** | Majoré au-delà |
| **Mise en ligne** | Déploiement Cloudflare, domaine, HTTPS, configuration de base | 150–400 € | **150 €** | Multi-environnements / services tiers |
| **CI/CD + sauvegardes** | Pipeline GitHub Actions + sauvegardes quotidiennes + test de restauration | 300–700 € | **300 €** | Monitoring / alerting |
| **Maintenance mensuelle** | **2 formules fixes** : **40 €/mois (4 h)** et **90 €/mois (8 h)** | 40–150 € | **40 €/mois** | — |
| **Landing page** | 1–2 pages, responsive, formulaire, SEO de base | 300–800 € | **300 €** | Design sur mesure / multilingue |
| **Site WordPress** | 4–5 pages, thème standard + customisation légère, sécurité, 1 h de formation | 400–600 € | **400 €** | Dev sur mesure |

## 5. Structure de la page (contenu section par section)

> Texte final à intégrer (H8 : chaque terme technique est expliqué en une phrase pour un public non technique). Pour chaque section : objectif, texte exact (titres, sous-titres, boutons), éléments visuels.

### 5.1 Header (navigation)
- **Objectif** : marque + accès rapide au devis.
- Logo (gauche) : **wordmark typographique « Emenella »**.
- Nav (droite) : `Offres · Comment ça marche · FAQ` (ancres) **+ bouton « Demander un devis »** (CTA jaune).
- **Bascule de thème** (soleil/lune) à droite.
- **Visuel** : sticky, fond semi-transparent, mince.

### 5.2 Hero
- **Objectif** : promesse + CTA immédiat.
- **H1** : `Votre projet est prêt. Sa mise en ligne, non.`
- **Sous-titre** : `Je mets en ligne, sécurise et entretiens les projets créés avec des outils d'IA (Lovable, Bolt, Cursor…) par des non-développeurs. Vous gardez 100 % du code, je m'occupe de la technique — 100 % à distance, 100 % par écrit.`
- **CTA primaire** (bouton jaune) : `Demander un devis`
- **CTA secondaire** (ghost) : `Me contacter sur Discord` → lien vers le serveur de suivi clients (handle `emenella` ; **lien final à brancher**, cf. §11).
- **Preuve** (sous les CTA) : `Réponse sous 48 h · Devis sans engagement`
- **Visuel** : section pleine largeur, **fond sombre plat** (dégradation supprimée — skill landing-page-design B4 : pas de dégradé de fond, décision 2026-12-23) ; optionnel : mockup stylisé « projet qui déploie » (aucune photo).

### 5.3 Problème
- **Objectif** : nommer la douleur, faire dire « c'est moi ».
- **H2** : `Votre prototype fonctionne chez vous. Le reste, c'est un mur.`
- **Texte** :
  `Vous avez construit quelque chose de prometteur avec Lovable, Bolt ou Cursor. Sur votre machine, ça tourne. Mais le jour où vous voulez le mettre en ligne, un problème après l'autre apparaît :`
  - `« Comment je le fais accessible à mes utilisateurs ? »`
  - `« Qui s'occupe de la sécurité ? »`
  - `« Et si ça tombe en panne à 23 h, qui est appelé ? »`
  `Le code généré par l'IA est souvent brillant sur le produit, fragile sur l'infrastructure : déploiement, sauvegardes, maintenance. C'est là que les projets restent bloqués.`
- **Visuel** : 3 cartes « questions murales » (icône + question) en grille.

### 5.4 Solution
- **Objectif** : présenter l'offre comme la réponse.
- **H2** : `Je prends la partie technique. Vous gardez le produit.`
- **Texte** :
  `Je m'occupe de tout ce qui fait qu'un projet est réellement en ligne et fiable :`
  - `Mise en ligne sur une infrastructure fiable (Cloudflare), avec un domaine propre et une connexion sécurisée (**HTTPS** : le cadenas qui garantit que votre site est le vrai et que les échanges sont chiffrés).`
  - `**Sauvegardes automatiques** : une copie de votre travail est créée chaque jour ; vous ne perdez jamais votre travail.`
  - `Maintenance régulière pour que le projet tienne dans le temps.`
  `Et je « sauve » les projets IA qui ne déploient pas : j'identifie les blocages, je corrige, et je mets en ligne. Vous gardez 100 % du code — aucune dépendance à moi.`
- **Visuel** : 3 blocs numérotés (1/2/3) ou icônes (déployer, sauvegarder, entretenir).

### 5.5 Offres / Tarifs
- **Objectif** : présenter les offres et prix ; « sauvetage » en tête.
- **H2** : `Des prix clairs, des formules simples.`
- **Sous-titre** : `« À partir de » est le vrai plancher. Le montant final dépend du périmètre : plus d'environnements, de services tiers ou de monitoring. Le devis est clair avant de commencer — rien à négocier.`
- **Tableau** (colonnes : **Offre · Ce que vous obtenez · À partir de · Devis** — la 4ᵉ colonne est un lien « Demander un devis » par ligne qui pré-règle le besoin correspondant dans le formulaire, cf. `#devis?besoin=…`). Le « sauvetage » est la 1ʳᵉ ligne, mise en avant (badge `Point de départ`).
- **Ligne sous le tableau** : `Devis définitif selon périmètre — réponse sous 48 h.`
- **Note technique** : `CI/CD (Intégration & Déploiement Continus) : chaque fois que le code est modifié, le projet se met à jour en ligne automatiquement, de façon contrôlée et testée.`
- **Visuel** : tableau responsive (cartes empilées sur mobile), ligne « sauvetage » surlignée.

### 5.6 Processus (4 étapes)
- **Objectif** : rassurer sur le déroulement (tout est écrit).
- **H2** : `Comment ça se passe`
- **Étapes** :
  1. `Vous me décrivez votre besoin` — `Formulaire (2 min) ou message Discord. Vous me donnez un lien vers votre projet et ce que vous voulez.`
  2. `Je vous réponds sous 48 h` — `Avec un devis clair et un calendrier. Sans engagement.`
  3. `Je réalise le travail` — `Vous suivez tout par écrit (mail, Discord ou Slack). Rien à installer, rien à configurer.`
  4. `Vous récupérez votre projet` — `Vous tenez les clés (accès, domaine, sauvegardes). Le code est 100 % à vous.`
- **Visuel** : timeline horizontale desktop / verticale mobile, 4 nœuds numérotés.

### 5.7 Preuves (réalisations + garanties — H6 confirmé)
- **Objectif** : convaincre avec 2 réalisations **anonymisées** + des garanties claires.
- **H2** : `Ce que je m'engage à faire`
- **Réalisations (anonymisées)** :
  - `**2 sites WordPress livrés** : mise en ligne, sécurité et 1 h de formation, clés 100 % remises au client.`
- **Garanties (cartes)** :
  - `**Réponse sous 48 h.** Toute demande de devis reçoit une réponse écrite sous 48 h ouvrées.`
  - `**Le code est 100 % à vous.** Aucun verrouillage, aucune dépendance. Vous confiez votre projet à qui vous voulez, à tout moment.`
  - `**100 % par écrit, zéro téléphone.** Tout se passe par mail, messagerie ou Discord/Slack. Pas de numéro, pas de rendez-vous téléphonique.`
  - `**Des sauvegardes testées.** Je vérifie que vos sauvegardes se restaurent, pas seulement qu'elles existent.`
- **Visuel** : 1 bloc « réalisations » (2 badges « Site WordPress livré ») + grille de 4 cartes icône + titre + phrase.

### 5.8 FAQ
- **Objectif** : lever les objections (sécurité, clés API, délais, propriété, dépendance).
- **H2** : `Questions fréquentes`
- **Items (accordéon)** :
  1. `Mes données et mon code sont-ils en sécurité ?` → `Oui. Vos accès restent chez vous, je n'en copie que le strict nécessaire au travail, et tout est supprimé à la fin. Vos sauvegardes sont chiffrées.`
  2. `Faut-il me connecter avec mes clés API ?` → `Les **clés API** (codes secrets qui donnent à une application le droit d'utiliser un service, comme un paiement ou une base de données) ne m'ont jamais été données en clair. Je vous guide pour les configurer en toute sécurité, et elles restent stockées chez vous, jamais en dur dans le code.`
  3. `Combien de temps cela prend ?` → `Le « sauvetage » va de quelques jours à une semaine. La mise en ligne est le plus souvent rapide (souvent < 1 semaine). Le devis précise le délai avant de commencer.`
  4. `À qui appartient le code ?` → `À vous, 100 %. Aucun verrouillage. Vous partez avec le code, les accès et la documentation.`
  5. `Que se passe-t-il si je ne veux plus être accompagné ?` → `Vous repartez avec tout (code, accès, sauvegardes, notes). Aucune dépendance à moi — c'est un engagement affiché.`
  6. `Travaillez-vous vraiment sans téléphone ?` → `Oui, 100 %. Tout se passe par écrit (mail, Discord ou Slack). C'est plus lent au premier contact, mais vous gardez une trace de tout.`
  7. `Et si mon projet est « trop cassé » ?` → `L'audit du « sauvetage » le dit clairement, avec un devis avant de commencer. Si c'est hors périmètre, je vous le signale honnêtement.`
  8. `Comment se passe le paiement ?` → `Paiement après devis validé, par virement ou carte (CB). Facture fournie. (Modalités exactes confirmées au devis.)`
- **Visuel** : accordéon (un item ouvert à la fois), accessible au clavier.

### 5.9 CTA final
- **Objectif** : pousser à l'action.
- **H2** : `Votre projet mérite d'être en ligne.`
- **Texte** : `Décrivez-moi votre besoin en 2 minutes. Je vous réponds sous 48 h avec un devis clair, sans engagement.`
- **CTA primaire** : `Demander mon devis` (scroll vers le formulaire)
- **CTA secondaire** : `Ou discuter sur Discord`
- **Visuel** : section pleine largeur, accent primaire.

### 5.10 Formulaire de contact
- **Objectif** : capter la demande de devis (KPI).
- **H2** : `Demander un devis`
- **Sous-titre** : `Réponse écrite sous 48 h. Sans engagement.`
- **Champs minimum** : `Email`, **`Besoin`** (liste), + case RGPD obligatoire.
- `Besoin` = `select` (`Mise en ligne` / `CI/CD + sauvegardes` / `Sauvetage` / `Maintenance` / `Landing page` / `WordPress` / `Autre`).
- **Champ conditionnel au besoin** : `Lien du projet` (input) pour `CI/CD + sauvegardes` / `Sauvetage` / `Maintenance` ; `Description du projet` (textarea libre) pour `Mise en ligne` / `Landing page` / `WordPress` / `Autre`.
- **Bouton** : `Envoyer ma demande`
- **Anti-spam** : honeypot (champ caché) + validation serveur + **Cloudflare Turnstile** (décision 2026-12-23, cf. §7.3).
- **Confirmation** : message affiché immédiatement (`Merci ! Votre demande est bien envoyée. Je reviens vers vous sous 48 h.`) + email de confirmation au client (envoi via **Cloudflare Email Service**, cf. §7.3).
- **Visuel** : carte centrée.

### 5.11 Footer
- **Objectif** : repères légaux + rappel du positionnement.
- Wordmark `Emenella`
- Liens : `Mentions légales` · `Politique de confidentialité`
- Ligne : `Erwan Menella — Développeur freelance, 100 % à distance, 100 % par écrit. (École 42)`
- `© 2026 Emenella`
- **Visuel** : fond sombre, mince, centré.

## 6. Ton et design

| Aspect | Règle |
|---|---|
| **Ton** | Professionnel et factuel (H8). Chaque terme technique (CI/CD, Lovable, sauvegarde, HTTPS, clés API) est expliqué en **une phrase** pour un public non technique. Zéro jargon non expliqué. |
| **Thème** | **Sombre par défaut + bascule vers le clair** (H12). Si l'utilisateur n'a pas choisi, on respecte `prefers-color-scheme` ; le choix est persisté (`localStorage`). |
| **Couleurs** | `#2954d7` = **primaire** (liens, sections, accents) · `#eade46` = **CTA / accent** (boutons d'action) · `#d01313` = **erreurs & validation de formulaire uniquement** (H13). |
| **Fonds du thème sombre** | Bleus « nuit marine » : `#0a111f` (base) · `#101a2d` (sections) · `#182338` (cartes) · `#263650` (bordures) — remplace la palette grise neutre de la skill B4 (décision Erwan, 2026-12-23). |
| **Typographie** | Google Fonts : **Space Grotesk** (titres) + **Inter** (texte), en `font-display: swap` (H11). |
| **Responsive** | **Mobile first.** Tableaux → cartes empilées ; timeline horizontale → verticale. |
| **Accessibilité** | Contraste WCAG AA, `alt` sur images, navigation 100 % clavier (focus visibles), sémantique HTML (landmarks, hiérarchie de titres, labels sur champs). |

## 7. Spécifications techniques

### 7.1 Stack
- **Astro** (site statique) + **Tailwind** + **Shadcn** (composants accessibles : button, card, accordion, input, label…).
- **Astreint** : pas de dépendance inutile ; chaque ajout doit justifier son poids.

### 7.2 Performance
- **Lighthouse ≥ 90** sur Performance, Accessibilité, Bonnes pratiques, SEO — vérifié **mobile ET desktop** avant mise en ligne (H18).
- Images optimisées (aucune photo : uniquement SVG/favicon), pas de JS non nécessaire, pas de font bloquante (`font-display: swap`).

### 7.3 Formulaire de contact
- **Champs minimum** : `email`, `besoin` (liste), `lien du projet` ou `description` (selon le besoin, cf. §5.10).
- **RGPD** : case de consentement **obligatoire** (H19) :
  > `J'accepte que mes données soient utilisées uniquement pour traiter ma demande de devis (cf. politique de confidentialité). Durée de conservation : 6 mois.`
- **Anti-spam** : **honeypot** (champ caché) + validation serveur + **Cloudflare Turnstile** ; **pas de reCAPTCHA** (H15). Turnstile = même fournisseur que l'hébergeur, **aucun cookie posé**, aucune donnée personnelle transmise — mention RGPD ajoutée dans la politique de confidentialité (« Partage à des tiers »).
- **Envoi** : endpoint Astro (`POST /api/contact`, `prerender=false`) → **API REST du Cloudflare Email Service** → destinataire **`contact@emenella.fr`** (boîte O2Switch) ; **confirmation écrite** : message affiché immédiatement + email au client.
- **Note d'infrastructure** : le site est serverless → **pas de SMTP brut**. L'envoi passe par l'API REST du Cloudflare Email Service (token dédié, permission « Email Sending Write »). Le domaine `emenella.fr` doit être on-boarded dans Email Sending — le dashboard Cloudflare crée alors automatiquement les enregistrements DNS d'envoi sur le sous-domaine `cf-bounce.*` (aucun conflit avec le MX/SPF racine d'O2Switch). L'adresse « from » : `contact@emenella.fr`. **Plan Workers Paid requis** (le plan free n'accepte que des destinataires « vérifiés » ; l'email de confirmation part vers l'adresse du visiteur).
- **Validation** : messages d'erreur en `#d01313` ; succès en vert/primaire.

### 7.4 Hébergement & déploiement
- **Site** : **Cloudflare Pages** (H17), **HTTPS** forcé, domaine **`emenella.fr`**.
- **Domaine + mail** : enregistrement du domaine + boîte mail (`contact@emenella.fr`) via **O2Switch** ; **DNS** géré par **Cloudflare** (redirection DNS).
- **Enregistrements DNS (chez Cloudflare)** :
  - `CNAME`/`A` → site Cloudflare Pages (apex `emenella.fr` + `www`)
  - `MX` → serveurs mail **O2Switch**
  - `TXT` (SPF/DKIM/DMARC) → mail O2Switch
  - `TXT`/`MX` sur `cf-bounce.*` → **auto-crées par Cloudflare** à l'onboarding Email Sending (envoi des emails du formulaire)
- **CI/CD** : **GitHub Actions** → `lint → build → deploy` (déploiement Cloudflare Pages).

### 7.5 SEO
- Balises `title` / `meta description` par page ; **Open Graph** ; **sitemap.xml** ; `robots.txt`.
- **Mots-clés cibles** : `déployer un projet Lovable`, `mise en ligne projet vibe coding`, `sauvetage projet généré par IA`, `CI/CD freelance`, `maintenance site web TPE`.
- Données structurées (`schema.org/Person` / `ProfessionalService`) le cas échéant.

### 7.6 Analytics & cookies
- **Plausible** (respectueux de la vie privée), **pas de bandeau cookies** (H14). Un bandeau n'apparaît que si un service à cookies est ajouté plus tard.

### 7.7 RGPD
- Pages : **Mentions légales** (H20) + **Politique de confidentialité** (H21).
- **Minimisation** : aucun tracking de session, aucun cookie de personnalisation, aucune donnée envoyée à un tiers hors service email (H22).

## 8. Livrables attendus

### 8.1 Arborescence du projet (cible)
```
landingpage-emenella/
├── astro.config.mjs
├── package.json
├── tsconfig.json
├── tailwind.config.mjs
├── .env.example                 # Cloudflare email (REST) / Plausible / Discord
├── public/
│   ├── favicon.svg
│   └── robots.txt
├── src/
│   ├── layouts/
│   │   └── BaseLayout.astro     # head, SEO, OG, script thème
│   ├── components/
│   │   ├── Header.astro
│   │   ├── Hero.astro
│   │   ├── Problem.astro
│   │   ├── Solution.astro
│   │   ├── Offers.astro
│   │   ├── Process.astro
│   │   ├── Proof.astro
│   │   ├── Faq.astro
│   │   ├── ContactForm.astro
│   │   ├── FinalCta.astro
│   │   ├── Footer.astro
│   │   ├── ThemeToggle.tsx
│   │   └── ui/                  # button, card, accordion, input, label (shadcn)
│   ├── pages/
│   │   ├── index.astro
│   │   ├── api/
│   │   │   └── contact.astro    # POST /api/contact (prerender=false)
│   │   ├── mentions-legales.astro
│   │   └── confidentialite.astro
│   ├── lib/
│   │   ├── email.ts             # envoi via Cloudflare Email Service (REST)
│   │   └── validation.ts        # règles + honeypot
│   └── styles/
│       └── global.css
└── .github/
    └── workflows/
        └── deploy.yml           # lint → build → deploy
```

### 8.2 Contenu final de chaque section
→ Fourni en **§5** (textes exacts prêts à intégrer).

### 8.3 Liste des assets à créer
| Asset | Type | Notes |
|---|---|---|
| `favicon.svg` | SVG | Simple, marque « E » ou wordmark |
| wordmark « Emenella » | Typographie | Erwan « emenella » Menella |
| `og-image.png` | 1200×630 | Générée (texte + dégradé primaire) pour le partage social |
| Icônes (SVG) | SVG | Déployer, sauvegarder, entretenir, 4 garanties, étapes |
| **Photo d'Erwan** | JPG/PNG optimisé | Portrait (fond neutre) — **fichier à fournir** (H10) |
| (option) mockup « déploiement » | SVG/CSS | Visuel hero (aucune photo ici) |

### 8.4 Plan de développement par étapes
1. **Socle** : init Astro + Tailwind + Shadcn, layout de base, SEO, favicon.
2. **Design system** : couleurs, typographies, thème sombre/clair + bascule, composants `ui`.
3. **Sections** (ordre) : Header → Hero → Problème → Solution → Offres → Processus → Preuves → FAQ → CTA final → Footer.
4. **Formulaire** : champs, honeypot, validation, endpoint `/api/contact`, email, confirmation.
5. **Pages légales** : mentions légales + politique de confidentialité.
6. **Intégrations** : Plausible, OG image, sitemap, robots.txt.
7. **CI/CD** : workflow GitHub Actions (lint → build → deploy).
8. **QA** : Lighthouse (≥ 90 mobile + desktop), accessibilité clavier, test formulaire réel.

### 8.5 Checklist de mise en ligne
- [ ] Domaine `emenella.fr` (O2Switch) + DNS Cloudflare (CNAME Pages, MX O2Switch, SPF/DKIM) + **HTTPS** actif
- [ ] Boîte mail `contact@emenella.fr` (O2Switch) opérationnelle ; **Cloudflare Email Service** on-boarded (domaine), plan Workers Paid, token « Email Sending Write » + compte ID configurés
- [ ] CI/CD GitHub Actions déployant sans erreur
- [ ] Formulaire testé en réel (email bien reçu + confirmation affichée)
- [ ] Honeypot testé (un bot « passe » → rejeté)
- [ ] Lighthouse ≥ 90 (Perf/A11y/Best/SEO) **mobile + desktop**
- [ ] Plausible installé et comptant les pages
- [ ] Sitemap + robots + OG vérifiés
- [ ] Pages légales présentes et cohérentes (RGPD)
- [ ] Aucun numéro de téléphone nulle part
- [ ] Tous les CTA mènent au formulaire / Discord
- [ ] Thème sombre par défaut + bascule fonctionnelle
- [ ] Navigation clavier + contrastes OK

## 9. Critères d'acceptation (listes vérifiables)

**Fonctionnel**
- [ ] Page responsive (mobile, tablette, desktop) sans rupture
- [ ] Formulaire fonctionnel : validation, honeypot, envoi email, confirmation écrite
- [ ] Case de consentement RGPD obligatoire (envoi bloqué si non cochée)
- [ ] Tous les CTA mènent au formulaire (scroll/anchor) ou au Discord
- [ ] Bascule thème sombre/clair fonctionnelle, respectant `prefers-color-scheme`, persistée

**Qualité / performance**
- [ ] Lighthouse ≥ 90 sur Perf, A11y, Best practices, SEO — **mobile + desktop**
- [ ] Navigation 100 % clavier, focus visibles, labels sur tous les champs
- [ ] `alt` sur images, contraste WCAG AA

**Contenu / conformité**
- [ ] **Aucun numéro de téléphone** sur la page
- [ ] Chaque terme technique expliqué en une phrase
- [ ] « Sauvetage » en tête du tableau de prix ; ligne « Devis définitif — réponse sous 48 h » présente
- [ ] Mentions légales + politique de confidentialité publiées et cohérentes
- [ ] SEO : title/meta/OG/sitemap présents ; mots-clés cibles ciblés
- [ ] Plausible actif, **pas de bandeau cookies**

## 10. Hypothèses appliquées (référence)

> Règle : si une information manque, ne pas bloquer — faire une hypothèse raisonnable, l'appliquer, et la noter. Statut : **✅** = décision définitive (réfléchie dans §2/§4) ; sans marque = valeur par défaut appliquée, à confirmer avant production.

### 10.1 Business & tarifaires
| # | Hypothèse | Statut |
|---|---|---|
| H1 | KPI : 3 demandes qualifiées/mois dès le 3ᵉ mois ; 5–8/mois à 12 mois | ✅ Confirmé (§2) |
| H2 | Prix « à partir de » : 100/150/300/300/400 € + 40 €/mois | ✅ Confirmé (§4) |
| H3 | Maintenance : 2 formules fixes 40 €/4 h et 90 €/8 h | ✅ Confirmé (§4) |
| H4 | « Sauvetage » = offre d'entrée (audit + correctifs + 1ᵉʳ déploiement) | ✅ Confirmé (§4) |
| H5 | Ligne « Devis définitif selon périmètre — réponse sous 48 h » | ✅ Confirmé (§4) |

### 10.2 Éditoriales
| # | Hypothèse | Statut |
|---|---|---|
| H6 | Section « preuves » = **2 réalisations WordPress anonymisées** + garanties (48 h, code 100 % à vous, 100 % écrit) | ✅ Confirmé (2 WP anonymisés + garanties) |
| H7 | 2 personas : fondateur non technique / TPE-PME qui externalise la maintenance | Valeur par défaut |
| H8 | Ton pro, factuel, zéro jargon non expliqué | Valeur par défaut |
| H9 | 1 page + 2 pages légales | Valeur par défaut |
| H10 | **Photo d'Erwan** + wordmark « Emenella » + favicon simple | ✅ Confirmé — photo d'Erwan (fichier à fournir) |

### 10.3 Techniques
| # | Hypothèse | Statut |
|---|---|---|
| H11 | Space Grotesk (titres) + Inter (texte), `font-display: swap` | Valeur par défaut |
| H12 | Les 2 thèmes + **détection auto** par défaut (`prefers-color-scheme`) + bascule | ✅ Confirmé |
| H13 | #2954d7 primaire · #eade46 CTA · #d01313 validation | Valeur par défaut |
| H14 | Plausible, pas de bandeau cookies | Valeur par défaut |
| H15 | Honeypot + validation serveur + Turnstile, pas de reCAPTCHA | ✅ Confirmé (2026-12-23) — Turnstile sans cookie, même fournisseur que l'hébergeur |
| H16 | Endpoint Astro → **Cloudflare Email Service (REST)** → `contact@emenella.fr` ; confirmation affichée + email | ✅ Confirmé (décision Erwan, déc. 2026) |
| H17 | **Cloudflare Pages (site) + O2Switch (domaine + mail) + Cloudflare (DNS)** ; GH Actions | ✅ Confirmé |
| H18 | Lighthouse ≥ 90 (4 canaux), mobile + desktop | Valeur par défaut |

### 10.4 Légales (RGPD)
| # | Hypothèse | Statut |
|---|---|---|
| H19 | Case de consentement obligatoire, conservation 6 mois | Valeur par défaut — durée à confirmer |
| H20 | Mentions légales : **micro-entreprise (en cours de création)** ; SIRET à compléter | ✅ Confirmé (partiel) — SIRET à compléter après immatriculation |
| H21 | Politique de confidentialité : données, finalité, droits via email | Valeur par défaut |
| H22 | Pas de tracking de session, pas de cookie perso, pas de tiers hors email (Turnstile excepté : fournisseur de l'hébergeur, sans cookie, mention RGPD) | ✅ Confirmé (2026-12-23) |

## 11. Décisions confirmées & points restants

### 11.1 Confirmé (v1.2 — réponses d'Erwan)
| Sujet | Décision |
|---|---|
| Contact | Email `contact@emenella.fr` + **Discord** (serveur de suivi clients, handle `emenella`) — pas de téléphone |
| Hébergement | Site sur **Cloudflare Pages** ; domaine + boîte mail via **O2Switch** ; **DNS** via **Cloudflare** (redirection DNS) |
| Envoi formulaire | Endpoint Astro → **Cloudflare Email Service (API REST)** → `contact@emenella.fr` (Workers Paid requis) |
| Preuves | **2 sites WordPress livrés (anonymisés)** + les 4 garanties |
| Statut juridique | **Micro-entreprise (en cours de création)** — SIRET à compléter |
| Maintenance | 2 formules confirmées : **40 €/4 h + 90 €/8 h** |
| Délai de réponse | « **sous 48 h** » tenable (garantie conservée) |
| Visuel | **Photo d'Erwan** (fichier à fournir) + wordmark « Emenella » |
| Thème | Les 2 (sombre par défaut + clair) avec **détection auto** `prefers-color-scheme` + bascule |
| Marque | « Emenella » — Erwan « emenella » Menella |
| Anti-spam formulaire | Honeypot + validation serveur + **Turnstile** (Cloudflare, sans cookie) ; mention RGPD dans la politique de confidentialité |
| Hero | **Fond sombre plat** — le dégradé sombre→primaire du §5.2 est abandonné (skill landing-page-design B4 : pas de dégradé de fond) |
| Tableau des offres | **4 colonnes** (4ᵉ = CTA « Devis » par ligne avec pré-réglage du besoin) au lieu de 3 |

Hypothèses passant à ✅ : **H6, H10, H12, H15, H16, H17, H20, H22**.

### 11.2 À fournir / valider avant mise en production (non bloquant — valeurs par défaut appliquées)
1. **Lien Discord final** (invite serveur ou DM) pour les CTA — à brancher une fois le serveur créé.
2. **Fichier photo** d'Erwan (portrait, fond neutre) — à fournir, puis optimisé.
3. **Cloudflare Email Service** — onboarding du domaine `emenella.fr` (Email Sending), plan **Workers Paid** actif, token API « Email Sending Write » + compte ID à configurer sur le worker (secret `CLOUDFLARE_EMAIL_TOKEN` + var `CLOUDFLARE_ACCOUNT_ID`) — à fournir.
4. **SIRET** — à coller dans les mentions légales une fois la micro-entreprise immatriculée (H20).
5. **Durée de conservation RGPD** (défaut 6 mois, H19) — à valider.
6. **Enregistrements DNS** — à créer chez Cloudflare (CNAME Pages, MX O2Switch, SPF/DKIM/DMARC).

Hypothèses restées en valeur par défaut (appliquées, confirmées sauf mention) : **H7, H8, H9, H11, H13, H14, H18, H19, H21**.
