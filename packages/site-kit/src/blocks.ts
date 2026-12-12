import { z } from 'zod';
import { BlockBase, CtaSchema, IconNameSchema, ImageRefSchema, MarkdownSchema } from './common.ts';

/**
 * Blocs de contenu — partagés entre tous les sites Emenella.
 *
 * Un fichier de page = SEO + liste ordonnée de blocs (cf. page.ts).
 * Ajouter un nouveau type de bloc (site-kit) :
 *   1. ajouter son schéma ici (+ le documenter dans docs.ts) ;
 *   2. créer le composant d'affichage dans le site (src/components/blocks/) ;
 *   3. l'enregistrer dans le rendu du site (src/blocks/BlockRenderer.astro).
 * Un type sans composant dans un site doit casser le build de ce site.
 */

/** Bannière d'accueil : promesse + CTA immédiat (H1 + sous-titre + 2 CTA). */
export const HeroBlockSchema = z.object({
  type: z.literal('hero'),
  ...BlockBase,
  heading: z.object({
    line1: z.string().min(1).describe('Première ligne du H1.'),
    line2: z.string().min(1).describe('Seconde ligne, mise en valeur (accent).'),
  }),
  lead: MarkdownSchema.describe('Sous-titre principal sous le titre.'),
  ctas: z.tuple([CtaSchema, CtaSchema]).describe('CTA primaire puis CTA secondaire.'),
  proof: z
    .string()
    .min(1)
    .describe('Phrase de réassurance sous les CTA, ex. « Réponse sous 48 h · Devis sans engagement ».'),
}).describe('Bannière d\u2019accueil (H1 + sous-titre + CTA).');

export type HeroBlock = z.infer<typeof HeroBlockSchema>;

/** Bloc texte libre (Markdown), avec titre optionnel. */
export const TextBlockSchema = z.object({
  type: z.literal('text'),
  ...BlockBase,
  heading: z.string().min(1).optional().describe('Titre de section (H2), optionnel.'),
  body: MarkdownSchema.describe('Contenu en Markdown.'),
}).describe('Bloc texte libre (Markdown), titre optionnel.');

export type TextBlock = z.infer<typeof TextBlockSchema>;

/** Section de contenu : titre requis + texte Markdown. */
export const SectionBlockSchema = z.object({
  type: z.literal('section'),
  ...BlockBase,
  heading: z.string().min(1).describe('Titre de section (H2).'),
  text: MarkdownSchema.describe('Contenu de la section en Markdown.'),
}).describe('Section de contenu : titre + texte Markdown.');

export type SectionBlock = z.infer<typeof SectionBlockSchema>;

/** « Questions murales » — doléances, une question par carte. */
export const ProblemBlockSchema = z.object({
  type: z.literal('problem'),
  ...BlockBase,
  heading: z.string().min(1).describe('Titre de section (H2).'),
  intro: MarkdownSchema.describe('Phrase d\u2019introduction avant les cartes.'),
  questions: z
    .array(
      z.object({
        text: z.string().min(1).describe('Question, entre guillemets.'),
        icon: IconNameSchema,
      }),
    )
    .min(1)
    .max(6)
    .describe('Cartes question/icône en grille (3 recommandées).'),
  outro: MarkdownSchema.optional().describe('Conclusion après les cartes.'),
}).describe('Doléances : cartes question + icône en grille.');

export type ProblemBlock = z.infer<typeof ProblemBlockSchema>;

/** Étapes numérotées (processus, solution, méthode). */
export const StepsBlockSchema = z.object({
  type: z.literal('steps'),
  ...BlockBase,
  heading: z.string().min(1).describe('Titre de section (H2).'),
  layout: z
    .enum(['timeline', 'cards'])
    .default('timeline')
    .describe('timeline = nœuds reliés (processus) ; cards = cartes numérotées en grille (solution).'),
  lead: MarkdownSchema.optional().describe('Phrase d\u2019introduction avant les étapes.'),
  items: z
    .array(
      z.object({
        title: z.string().min(1).describe('Titre de l\u2019étape.'),
        text: MarkdownSchema.describe('Contenu de l\u2019étape.'),
        note: MarkdownSchema.optional().describe('Phrase d\u2019appui mise en valeur.'),
      }),
    )
    .min(2)
    .max(8),
  outro: MarkdownSchema.optional().describe('Conclusion sous les étapes.'),
}).describe('Étapes numérotées (processus, solution).');

export type StepsBlock = z.infer<typeof StepsBlockSchema>;

/** Une ligne du tableau des offres. */
export const OfferRowSchema = z.object({
  name: z.string().min(1).describe('Nom de l\u2019offre (emoji possible).'),
  detail: z.string().min(1).describe('Ce que le client obtient.'),
  price: z.string().min(1).describe('Prix affiché « à partir de », ex. « 150 € », « 40 €/mois ».'),
  need: z
    .string()
    .min(1)
    .describe('Valeur exacte du « besoin » du formulaire de devis — le lien de devis la pré-remplit.'),
  featured: z
    .boolean()
    .default(false)
    .describe('true = ligne mise en avant (badge « Point de départ »).'),
}).describe('Une offre avec son prix « à partir de ».');

export type OfferRow = z.infer<typeof OfferRowSchema>;

/** Tableau des offres et prix (cartes empilées sur mobile). */
export const OffersBlockSchema = z.object({
  type: z.literal('offers'),
  ...BlockBase,
  heading: z.string().min(1).describe('Titre de section (H2).'),
  lead: MarkdownSchema.describe('Sous-titre : règle de tarification (« à partir de » = plancher…).'),
  rows: z.array(OfferRowSchema).min(1).describe('Offres (la ligne mise en avant en tête recommandée).'),
  footnote: z
    .string()
    .min(1)
    .optional()
    .describe('Ligne sous le tableau, ex. « Devis définitif selon périmètre — réponse sous 48 h. »'),
  note: MarkdownSchema.optional().describe('Note technique (jargon expliqué en une phrase).'),
}).describe('Tableau des offres et prix.');

export type OffersBlock = z.infer<typeof OffersBlockSchema>;

/** Réalisations (anonymisées) + garanties. */
export const ProofBlockSchema = z.object({
  type: z.literal('proof'),
  ...BlockBase,
  heading: z.string().min(1).describe('Titre de section (H2).'),
  work: z
    .object({
      title: z.string().min(1).describe('Titre du bloc, ex. « Réalisations ».'),
      text: MarkdownSchema.describe('Description des réalisations (anonymisées).'),
      badges: z
        .array(z.string().min(1))
        .default([])
        .describe('Étiquettes répétées, ex. « Site WordPress livré ».'),
    })
    .describe('Réalisations (anonymisées).'),
  guarantees: z
    .array(
      z.object({
        title: z.string().min(1).describe('Titre de la garantie.'),
        text: z.string().min(1).describe('Phrase de la garantie.'),
        icon: IconNameSchema,
      }),
    )
    .min(1)
    .max(6)
    .describe('Garanties icône + phrase (4 recommandées).'),
  photo: ImageRefSchema.extend({
    caption: z.string().min(1).optional().describe('Légende sous la photo.'),
  }).optional().describe('Photo (portrait), optionnelle.'),
}).describe('Réalisations + garanties.');

export type ProofBlock = z.infer<typeof ProofBlockSchema>;

/** Questions fréquentes (accordéon) — génère aussi le JSON-LD FAQPage. */
export const FaqBlockSchema = z.object({
  type: z.literal('faq'),
  ...BlockBase,
  heading: z.string().min(1).describe('Titre de section (H2).'),
  intro: MarkdownSchema.optional().describe('Phrase d\u2019introduction, optionnelle.'),
  items: z
    .array(
      z.object({
        question: z.string().min(1).describe('Question.'),
        answer: MarkdownSchema.describe('Réponse (Markdown léger).'),
      }),
    )
    .min(1),
}).describe('Questions fréquentes (accordéon, un item ouvert à la fois).');

export type FaqBlock = z.infer<typeof FaqBlockSchema>;

/** Appel à l'action final. */
export const CtaBlockSchema = z.object({
  type: z.literal('cta'),
  ...BlockBase,
  heading: z.string().min(1).describe('Titre de section (H2).'),
  body: MarkdownSchema.describe('Texte incitatif.'),
  ctas: z.array(CtaSchema).min(1).max(2).describe('CTA d\u2019action puis alternative (ex. discussion).'),
}).describe('Appel à l\u2019action final.');

export type CtaBlock = z.infer<typeof CtaBlockSchema>;

/** Formulaire de contact (structure codée dans le site ; seul le texte est pilotable). */
export const ContactBlockSchema = z.object({
  type: z.literal('contact'),
  ...BlockBase,
  heading: z.string().min(1).describe('Titre de section (H2), ex. « Demander un devis ».'),
  lead: z
    .string()
    .min(1)
    .describe('Phrase sous le titre, ex. « Réponse écrite sous 48 h. Sans engagement. »'),
}).describe('Formulaire de contact (titre + sous-titre).');

export type ContactBlock = z.infer<typeof ContactBlockSchema>;

/** Bloc de contenu de page (union discriminée sur `type`). */
export const BlockSchema = z.discriminatedUnion('type', [
  HeroBlockSchema,
  TextBlockSchema,
  SectionBlockSchema,
  ProblemBlockSchema,
  StepsBlockSchema,
  OffersBlockSchema,
  ProofBlockSchema,
  FaqBlockSchema,
  CtaBlockSchema,
  ContactBlockSchema,
]);

export type Block = z.infer<typeof BlockSchema>;

export const BLOCK_TYPES = [
  'hero',
  'text',
  'section',
  'problem',
  'steps',
  'offers',
  'proof',
  'faq',
  'cta',
  'contact',
] as const;

export type BlockType = (typeof BLOCK_TYPES)[number];
