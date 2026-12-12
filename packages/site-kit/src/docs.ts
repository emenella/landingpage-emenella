import { BlockSchema } from './blocks.ts';

/**
 * Documentation des blocs — source de vérité du « cookbook » généré
 * (docs/schema/blocks.md) pour le travail avec une IA (cf. docs/AI-EDITING.md).
 *
 * Chaque exemple est une instance complète et valide : le script
 * `pnpm check:data` les re-valide contre BlockSchema à chaque exécution
 * (si un exemple devient invalide, le build IA casse, pas le site).
 */
export interface BlockDoc {
  /** Type du bloc (identique au champ `type`). */
  type: string;
  /** Ce que le bloc affiche (1–2 phrases, ton factuel). */
  summary: string;
  /** Instance valide et complète du bloc. */
  example: unknown;
}

export const BLOCK_DOCS: BlockDoc[] = [
  {
    type: 'hero',
    summary:
      'Bannière d\u2019accueil : titre H1 sur deux lignes (la seconde est mise en accent), sous-titre, deux CTA (primaire + secondaire) et une phrase de réassurance. Un visuel décoratif est ajouté par le composant du site.',
    example: {
      type: 'hero',
      heading: { line1: 'Votre projet est prêt.', line2: 'Sa mise en ligne, non.' },
      lead: 'Je mets en ligne, sécurise et entretiens vos projets — 100 % à distance, 100 % par écrit.',
      ctas: [
        { label: 'Demander un devis', href: '#devis', track: 'cta_devis', trackSource: 'hero' },
        {
          label: 'Me contacter sur Discord',
          href: 'https://discord.gg/emenella',
          variant: 'ghost-dark',
          external: true,
          track: 'cta_discord',
          trackSource: 'hero',
        },
      ],
      proof: 'Réponse sous 48 h · Devis sans engagement',
    },
  },
  {
    type: 'text',
    summary: 'Bloc texte libre en Markdown, avec un titre de section (H2) optionnel.',
    example: {
      type: 'text',
      heading: 'À propos',
      body: 'Développeur freelance diplômé de l\u2019**École 42**, spécialisé en mise en ligne et DevOps.',
    },
  },
  {
    type: 'section',
    summary:
      'Section de contenu : un titre (H2) requis suivi d\u2019un texte libre en Markdown. Plus simple que « text » quand le titre est obligatoire.',
    example: {
      type: 'section',
      id: 'proposition',
      heading: 'Ce que je propose',
      text: '**Création de sites web** pour TPE, entrepreneurs et freelances.\n\n✓ Tarifs fixes, pas de surprises\n✓ Devis sous 48 h',
    },
  },
  {
    type: 'problem',
    summary:
      '« Questions murales » : une grille de cartes icône + question, encadrée par une introduction et une conclusion. Sert à nommer la douleur du lecteur.',
    example: {
      type: 'problem',
      heading: 'Votre prototype fonctionne chez vous. Le reste, c\u2019est un mur.',
      intro: 'Mais le jour où vous voulez le mettre en ligne, un problème après l\u2019autre apparaît :',
      questions: [
        { text: '« Comment je le fais accessible à mes utilisateurs ? »', icon: 'wall' },
        { text: '« Qui s\u2019occupe de la sécurité ? »', icon: 'shield-check' },
        { text: '« Et si ça tombe en panne à 23 h, qui est appelé ? »', icon: 'server' },
      ],
      outro: 'C\u2019est là que les projets restent bloqués.',
    },
  },
  {
    type: 'steps',
    summary:
      'Étapes numérotées, deux mises en page : « timeline » (processus, nœuds reliés) ou « cards » (cartes numérotées en grille, ex. solution). Chaque étape peut porter une phrase d\u2019appui (`note`).',
    example: {
      type: 'steps',
      id: 'processus',
      heading: 'Comment ça se passe',
      layout: 'timeline',
      items: [
        { title: 'Vous me décrivez votre besoin', text: 'Formulaire (2 min) ou message Discord.' },
        { title: 'Je vous réponds sous 48 h', text: 'Avec un devis clair et un calendrier. Sans engagement.' },
        { title: 'Je réalise le travail', text: 'Vous suivez tout par écrit (mail, Discord ou Slack).' },
        { title: 'Vous récupérez votre projet', text: 'Le code est 100 % à vous.' },
      ],
    },
  },
  {
    type: 'offers',
    summary:
      'Tableau des offres et prix « à partir de » (cartes empilées sur mobile). La ligne `featured` est mise en avant. Le champ `need` pré-remplit le formulaire de devis via le lien « Demander un devis » — c\u2019est une valeur exacte du formulaire, vérifiée au build.',
    example: {
      type: 'offers',
      id: 'offres',
      heading: 'Des prix clairs, des formules simples.',
      lead: '« À partir de » est le vrai plancher. Le devis est clair avant de commencer — rien à négocier.',
      rows: [
        {
          name: '🚑 Sauvetage de projet',
          detail: 'Audit + correctifs pour rendre le projet déployable + 1ᵉʳ déploiement',
          price: '100 €',
          need: 'Sauvetage',
          featured: true,
        },
        {
          name: 'Mise en ligne',
          detail: 'Déploiement, domaine, HTTPS, configuration de base',
          price: '150 €',
          need: 'Mise en ligne',
        },
      ],
      footnote: 'Devis définitif selon périmètre — réponse sous 48 h.',
      note: 'CI/CD : chaque fois que le code est modifié, le projet se met à jour en ligne automatiquement.',
    },
  },
  {
    type: 'proof',
    summary:
      'Réalisations (anonymisées) avec badges, photo optionnelle, et grille de garanties icône + phrase. Rôle : rassurer avec des engagements concrets.',
    example: {
      type: 'proof',
      id: 'preuves',
      heading: 'Ce que je m\u2019engage à faire',
      work: {
        title: 'Réalisations',
        text: '2 sites WordPress livrés : mise en ligne, sécurité et 1 h de formation.',
        badges: ['Site WordPress livré', 'Site WordPress livré'],
      },
      guarantees: [
        { title: 'Réponse sous 48 h', text: 'Toute demande de devis reçoit une réponse écrite sous 48 h ouvrées.', icon: 'clock' },
        { title: 'Le code est 100 % à vous', text: 'Aucun verrouillage, aucune dépendance.', icon: 'shield' },
      ],
      photo: {
        src: '/images/erwan.webp',
        alt: 'Portrait d\u2019Erwan Menella, développeur freelance',
        width: 900,
        height: 1352,
        caption: 'Erwan Menella — développeur freelance, diplômé de l\u2019École 42.',
      },
    },
  },
  {
    type: 'faq',
    summary:
      'Questions fréquentes en accordéon (un item ouvert à la fois, accessible clavier). Le site génère automatiquement le JSON-LD « FAQPage » depuis ce bloc.',
    example: {
      type: 'faq',
      id: 'faq',
      heading: 'Questions fréquentes',
      items: [
        {
          question: 'À qui appartient le code ?',
          answer: 'À vous, **100 %**. Vous partez avec le code, les accès et la documentation.',
        },
        {
          question: 'Travaillez-vous vraiment sans téléphone ?',
          answer: 'Oui, 100 %. Tout se passe par écrit (mail, Discord ou Slack).',
        },
      ],
    },
  },
  {
    type: 'cta',
    summary: 'Appel à l\u2019action final : titre, texte incitatif et 1–2 CTA (action principale + alternative).',
    example: {
      type: 'cta',
      heading: 'Votre projet mérite d\u2019être en ligne.',
      body: 'Décrivez-moi votre besoin en 2 minutes. Je vous réponds sous 48 h avec un devis clair.',
      ctas: [
        { label: 'Demander mon devis', href: '#devis', track: 'cta_devis', trackSource: 'final' },
        {
          label: 'Ou discuter sur Discord',
          href: 'https://discord.gg/emenella',
          variant: 'ghost-dark',
          external: true,
          track: 'cta_discord',
          trackSource: 'final',
        },
      ],
    },
  },
  {
    type: 'contact',
    summary:
      'Formulaire de contact : seul le titre et le sous-titre sont pilotés par les données, la structure et la logique du formulaire (validation, anti-spam, envoi) sont codées dans le site.',
    example: {
      type: 'contact',
      id: 'devis',
      heading: 'Demander un devis',
      lead: 'Réponse écrite sous 48 h. Sans engagement.',
    },
  },
];

/** Contrôle d'intégrité : un doc par type connu, rien de plus. */
export const BLOCK_DOCS_TYPES = BLOCK_DOCS.map((doc) => doc.type);

/**
 * Re-valide tous les exemples du cookbook (fixtures).
 * Utilisé par `pnpm check:data` côté site.
 */
export function validateBlockExamples(): string[] {
  const errors: string[] = [];
  BLOCK_DOCS.forEach((doc, index) => {
    const result = BlockSchema.safeParse(doc.example);
    if (!result.success) {
      errors.push(
        `example(${index}) [${doc.type}] : ${result.error.issues
          .map((issue) => `${issue.path.join('.')} — ${issue.message}`)
          .join(' ; ')}`,
      );
    }
  });
  return errors;
}
