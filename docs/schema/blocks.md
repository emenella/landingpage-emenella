# Cookbook des blocs

> Généré automatiquement (`pnpm schema`) — **ne pas éditer** : régénérer.

Un fichier de page est un objet JSON :

```json
{
  "title": "Titre (≤ 75 caractères)",
  "description": "Meta description (≤ 170 caractères)",
  "jsonLd": [ /* optionnel : blocs schema.org */ ],
  "blocks": [ /* liste ordonnée de blocs */ ]
}
```

Chaque bloc a un `type` et des champs propres. Le Markdown léger est accepté.

## `hero` — Bannière d'accueil : H1 deux lignes, sous-titre, 2 CTA, phrase de réassurance.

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

## `text` — Bloc texte libre Markdown avec titre optionnel.

```json
{
  "type": "text",
  "heading": "À propos",
  "body": "Développeur freelance diplômé de l'**École 42**."
}
```

## `section` — Section : titre requis + texte Markdown.

```json
{
  "type": "section",
  "id": "proposition",
  "heading": "Ce que je propose",
  "text": "**Création de sites web**.\n\n✓ Tarifs fixes"
}
```

## `problem` — Grille de cartes icône + question, introduction et conclusion.

```json
{
  "type": "problem",
  "heading": "Votre prototype fonctionne chez vous. Le reste, c'est un mur.",
  "intro": "Un problème après l'autre apparaît :",
  "questions": [
    {
      "text": "« Comment je le fais accessible ? »",
      "icon": "wall"
    },
    {
      "text": "« Qui s'occupe de la sécurité ? »",
      "icon": "shield-check"
    },
    {
      "text": "« Et si ça tombe en panne à 23 h ? »",
      "icon": "server"
    }
  ],
  "outro": "C'est là que les projets restent bloqués."
}
```

## `steps` — Étapes numérotées : timeline (processus) ou cards (grille).

```json
{
  "type": "steps",
  "id": "processus",
  "heading": "Comment ça se passe",
  "layout": "timeline",
  "items": [
    {
      "title": "Vous me décrivez votre besoin",
      "text": "Formulaire (2 min) ou Discord."
    },
    {
      "title": "Je vous réponds sous 48 h",
      "text": "Devis clair et calendrier."
    },
    {
      "title": "Je réalise le travail",
      "text": "Suivi par écrit."
    },
    {
      "title": "Vous récupérez votre projet",
      "text": "Code 100 % à vous."
    }
  ]
}
```

## `tagline` — Grand tagline typographique (B11 de la skill landing-page-design) : 2–3 lignes, mots révélés un à un au scroll.

```json
{
  "type": "tagline",
  "lines": [
    "Mise en ligne, sauvegardes, maintenance.",
    "Vous gardez 100 % du code."
  ]
}
```

## `offers` — Tableau des offres et prix (cartes sur mobile). Ligne `featured` mise en avant.

```json
{
  "type": "offers",
  "id": "offres",
  "heading": "Des prix clairs.",
  "lead": "« À partir de » est le plancher. Devis clair avant de commencer.",
  "rows": [
    {
      "name": "Sauvetage",
      "detail": "Audit + correctifs + déploiement",
      "price": "100 €",
      "need": "sauvetage",
      "featured": true
    },
    {
      "name": "Mise en ligne",
      "detail": "Déploiement, domaine, HTTPS",
      "price": "150 €",
      "need": "mise-en-ligne"
    }
  ],
  "footnote": "Devis définitif selon périmètre — réponse sous 48 h.",
  "note": "CI/CD : déploiement automatique à chaque modification."
}
```

## `proof` — Réalisations anonymisées + garanties icône + phrase.

```json
{
  "type": "proof",
  "id": "preuves",
  "heading": "Ce que je m'engage à faire",
  "work": {
    "title": "Réalisations",
    "text": "2 sites WordPress livrés.",
    "badges": [
      "Site WordPress livré"
    ]
  },
  "guarantees": [
    {
      "title": "Réponse sous 48 h",
      "text": "Réponse écrite sous 48 h ouvrées.",
      "icon": "clock"
    },
    {
      "title": "Code 100 % à vous",
      "text": "Aucun verrouillage.",
      "icon": "shield"
    }
  ],
  "photo": {
    "src": "/images/erwan.webp",
    "alt": "Portrait d'Erwan",
    "width": 900,
    "height": 1352,
    "caption": "Erwan Menella."
  }
}
```

## `faq` — Questions fréquentes en accordéon. JSON-LD FAQPage auto-généré.

```json
{
  "type": "faq",
  "id": "faq",
  "heading": "Questions fréquentes",
  "items": [
    {
      "question": "À qui appartient le code ?",
      "answer": "À vous, **100 %**."
    },
    {
      "question": "Travaillez-vous sans téléphone ?",
      "answer": "Oui, 100 % par écrit."
    }
  ]
}
```

## `cta` — Appel à l'action final : titre, texte, 1–2 CTA.

```json
{
  "type": "cta",
  "heading": "Votre projet mérite d'être en ligne.",
  "body": "Décrivez-moi votre besoin en 2 minutes.",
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
      "external": true
    }
  ]
}
```

## `contact` — Formulaire : titre + sous-titre pilotés par les données.

```json
{
  "type": "contact",
  "id": "devis",
  "heading": "Demander un devis",
  "lead": "Réponse sous 48 h."
}
```

