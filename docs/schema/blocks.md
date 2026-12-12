# Cookbook des blocs

> Généré automatiquement (`pnpm schema`) depuis le schéma partagé
> `packages/site-kit` — **ne pas éditer à la main** : régénérer plutôt.

Un fichier de page (`src/content/pages/{lang}/{slug}.json`) est un objet JSON :

```json
{
  "title": "Titre complet de la page (≤ 75 caractères)",
  "description": "Meta description (≤ 170 caractères)",
  "jsonLd": [ /* optionnel : blocs JSON-LD bruts (schema.org) */ ],
  "blocks": [ /* liste ordonnée de blocs — un par section de la page */ ]
}
```

Chaque bloc a un `type` (ci-dessous) et des champs propres à ce type.
Les champs marqués « Markdown » acceptent le Markdown léger
(**gras**, [lien](url), `code`, listes) ; le texte simple est accepté.

## `hero` — Bannière d’accueil : titre H1 sur deux lignes (la seconde est mise en accent), sous-titre, deux CTA (primaire + secondaire) et une phrase de réassurance. Un visuel décoratif est ajouté par le composant du site.

```json
{
  "type": "hero",
  "heading": {
    "line1": "Votre projet est prêt.",
    "line2": "Sa mise en ligne, non."
  },
  "lead": "Je mets en ligne, sécurise et entretiens vos projets — 100 % à distance, 100 % par écrit.",
  "ctas": [
    {
      "label": "Demander un devis",
      "href": "#devis",
      "track": "cta_devis",
      "trackSource": "hero"
    },
    {
      "label": "Me contacter sur Discord",
      "href": "https://discord.gg/emenella",
      "variant": "ghost-dark",
      "external": true,
      "track": "cta_discord",
      "trackSource": "hero"
    }
  ],
  "proof": "Réponse sous 48 h · Devis sans engagement"
}
```

## `text` — Bloc texte libre en Markdown, avec un titre de section (H2) optionnel.

```json
{
  "type": "text",
  "heading": "À propos",
  "body": "Développeur freelance diplômé de l’**École 42**, spécialisé en mise en ligne et DevOps."
}
```

## `section` — Section de contenu : un titre (H2) requis suivi d’un texte libre en Markdown. Plus simple que « text » quand le titre est obligatoire.

```json
{
  "type": "section",
  "id": "proposition",
  "heading": "Ce que je propose",
  "text": "**Création de sites web** pour TPE, entrepreneurs et freelances.\n\n✓ Tarifs fixes, pas de surprises\n✓ Devis sous 48 h"
}
```

## `problem` — « Questions murales » : une grille de cartes icône + question, encadrée par une introduction et une conclusion. Sert à nommer la douleur du lecteur.

```json
{
  "type": "problem",
  "heading": "Votre prototype fonctionne chez vous. Le reste, c’est un mur.",
  "intro": "Mais le jour où vous voulez le mettre en ligne, un problème après l’autre apparaît :",
  "questions": [
    {
      "text": "« Comment je le fais accessible à mes utilisateurs ? »",
      "icon": "wall"
    },
    {
      "text": "« Qui s’occupe de la sécurité ? »",
      "icon": "shield-check"
    },
    {
      "text": "« Et si ça tombe en panne à 23 h, qui est appelé ? »",
      "icon": "server"
    }
  ],
  "outro": "C’est là que les projets restent bloqués."
}
```

## `steps` — Étapes numérotées, deux mises en page : « timeline » (processus, nœuds reliés) ou « cards » (cartes numérotées en grille, ex. solution). Chaque étape peut porter une phrase d’appui (`note`).

```json
{
  "type": "steps",
  "id": "processus",
  "heading": "Comment ça se passe",
  "layout": "timeline",
  "items": [
    {
      "title": "Vous me décrivez votre besoin",
      "text": "Formulaire (2 min) ou message Discord."
    },
    {
      "title": "Je vous réponds sous 48 h",
      "text": "Avec un devis clair et un calendrier. Sans engagement."
    },
    {
      "title": "Je réalise le travail",
      "text": "Vous suivez tout par écrit (mail, Discord ou Slack)."
    },
    {
      "title": "Vous récupérez votre projet",
      "text": "Le code est 100 % à vous."
    }
  ]
}
```

## `offers` — Tableau des offres et prix « à partir de » (cartes empilées sur mobile). La ligne `featured` est mise en avant. Le champ `need` pré-remplit le formulaire de devis via le lien « Demander un devis » — c’est une valeur exacte du formulaire, vérifiée au build.

```json
{
  "type": "offers",
  "id": "offres",
  "heading": "Des prix clairs, des formules simples.",
  "lead": "« À partir de » est le vrai plancher. Le devis est clair avant de commencer — rien à négocier.",
  "rows": [
    {
      "name": "🚑 Sauvetage de projet",
      "detail": "Audit + correctifs pour rendre le projet déployable + 1ᵉʳ déploiement",
      "price": "100 €",
      "need": "Sauvetage",
      "featured": true
    },
    {
      "name": "Mise en ligne",
      "detail": "Déploiement, domaine, HTTPS, configuration de base",
      "price": "150 €",
      "need": "Mise en ligne"
    }
  ],
  "footnote": "Devis définitif selon périmètre — réponse sous 48 h.",
  "note": "CI/CD : chaque fois que le code est modifié, le projet se met à jour en ligne automatiquement."
}
```

## `proof` — Réalisations (anonymisées) avec badges, photo optionnelle, et grille de garanties icône + phrase. Rôle : rassurer avec des engagements concrets.

```json
{
  "type": "proof",
  "id": "preuves",
  "heading": "Ce que je m’engage à faire",
  "work": {
    "title": "Réalisations",
    "text": "2 sites WordPress livrés : mise en ligne, sécurité et 1 h de formation.",
    "badges": [
      "Site WordPress livré",
      "Site WordPress livré"
    ]
  },
  "guarantees": [
    {
      "title": "Réponse sous 48 h",
      "text": "Toute demande de devis reçoit une réponse écrite sous 48 h ouvrées.",
      "icon": "clock"
    },
    {
      "title": "Le code est 100 % à vous",
      "text": "Aucun verrouillage, aucune dépendance.",
      "icon": "shield"
    }
  ],
  "photo": {
    "src": "/images/erwan.webp",
    "alt": "Portrait d’Erwan Menella, développeur freelance",
    "width": 900,
    "height": 1352,
    "caption": "Erwan Menella — développeur freelance, diplômé de l’École 42."
  }
}
```

## `faq` — Questions fréquentes en accordéon (un item ouvert à la fois, accessible clavier). Le site génère automatiquement le JSON-LD « FAQPage » depuis ce bloc.

```json
{
  "type": "faq",
  "id": "faq",
  "heading": "Questions fréquentes",
  "items": [
    {
      "question": "À qui appartient le code ?",
      "answer": "À vous, **100 %**. Vous partez avec le code, les accès et la documentation."
    },
    {
      "question": "Travaillez-vous vraiment sans téléphone ?",
      "answer": "Oui, 100 %. Tout se passe par écrit (mail, Discord ou Slack)."
    }
  ]
}
```

## `cta` — Appel à l’action final : titre, texte incitatif et 1–2 CTA (action principale + alternative).

```json
{
  "type": "cta",
  "heading": "Votre projet mérite d’être en ligne.",
  "body": "Décrivez-moi votre besoin en 2 minutes. Je vous réponds sous 48 h avec un devis clair.",
  "ctas": [
    {
      "label": "Demander mon devis",
      "href": "#devis",
      "track": "cta_devis",
      "trackSource": "final"
    },
    {
      "label": "Ou discuter sur Discord",
      "href": "https://discord.gg/emenella",
      "variant": "ghost-dark",
      "external": true,
      "track": "cta_discord",
      "trackSource": "final"
    }
  ]
}
```

## `contact` — Formulaire de contact : seul le titre et le sous-titre sont pilotés par les données, la structure et la logique du formulaire (validation, anti-spam, envoi) sont codées dans le site.

```json
{
  "type": "contact",
  "id": "devis",
  "heading": "Demander un devis",
  "lead": "Réponse écrite sous 48 h. Sans engagement."
}
```

