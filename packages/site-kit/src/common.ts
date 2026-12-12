import { z } from 'zod';

/**
 * Schémas communs aux sites Emenella — @emenella/site-kit.
 *
 * Modèle de données : un fichier de page JSON = informations de référencement
 * (titre, description) + une liste ordonnée de blocs de contenu. Chaque bloc a
 * un `type` (discriminant) et des champs propres à ce type ; chaque type de
 * bloc correspond à un composant d'affichage réutilisable dans chaque site.
 *
 * Règles :
 * - le contenu des blocs est de confiance (auteur + IA) ; il est rendu par le
 *   site en Markdown léger, sans sanitisation ;
 * - les images sont servies depuis public/ (chemin absolu + texte alternatif) ;
 * - un site peut ne pas implémenter tous les types : les types sans composant
 *   doivent être refusés au build par le site (rendu exhaustif).
 */

/**
 * Markdown léger : paragraphes, listes, **gras**, [liens](url), `code`.
 * Un texte simple sans syntaxe est tout à fait valide.
 */
export const MarkdownSchema = z
  .string()
  .min(1)
  .describe(
    'Markdown léger : **gras**, [lien](https://…), `code`, listes. Le texte simple sans syntaxe est accepté.',
  );

export type Markdown = z.infer<typeof MarkdownSchema>;

/**
 * Nom d'icône rendu par le composant Icon du site (path SVG).
 * Le jeu d'icônes est volontairement restreint (cohérence visuelle).
 */
export const IconNameSchema = z
  .enum(['wall', 'shield-check', 'shield', 'server', 'clock', 'message', 'database'])
  .describe('Nom de l\u2019icône SVG (rendue par le site).');

export type IconName = z.infer<typeof IconNameSchema>;

/**
 * Référence vers une image statique servie depuis public/ (le chemin commence
 * par « / »). L'existence du fichier est vérifiée par le site au build.
 */
export const ImageRefSchema = z
  .object({
    src: z
      .string()
      .startsWith('/')
      .describe('Chemin depuis la racine du site, ex. /images/hero.webp — le fichier doit exister dans public/.'),
    alt: z.string().min(1).describe('Texte alternatif (obligatoire, accessibilité).'),
    width: z.number().int().positive().optional().describe('Largeur en px (attribut HTML, évite le reflow).'),
    height: z.number().int().positive().optional().describe('Hauteur en px (attribut HTML, évite le reflow).'),
  })
  .describe('Image statique dans public/ (optimisée : webp/avif, width + height recommandés).');

export type ImageRef = z.infer<typeof ImageRefSchema>;

/** Bouton d'action (CTA). */
export const CtaSchema = z
  .object({
    label: z.string().min(1).describe('Texte du bouton.'),
    href: z
      .string()
      .min(1)
      .describe('Lien : URL absolue, ancre interne (#devis) ou mailto:…'),
    variant: z
      .enum(['primary', 'secondary', 'outline', 'ghost', 'ghost-dark'])
      .default('primary')
      .describe('Variante visuelle (primary = accent CTA).'),
    external: z
      .boolean()
      .default(false)
      .describe('true = ouvre dans un nouvel onglet (target="_blank" + rel="noopener").'),
    track: z.string().optional().describe('Nom d\u2019événement analytics, ex. « cta_devis ».'),
    trackSource: z.string().optional().describe('Contexte de l\u2019événement, ex. « hero », « header », « final ».'),
  })
  .describe('Bouton d\u2019action.');

export type Cta = z.infer<typeof CtaSchema>;

/**
 * Ancre de section (attribut `id` du <section> rendu).
 * Utilisée par les liens de navigation (ex. « #offres »).
 */
export const SectionIdSchema = z
  .string()
  .regex(/^[a-z0-9][a-z0-9-]*$/)
  .optional()
  .describe('Ancre de section (id), ex. « offres » — ciblée par la navigation.');

/** Champs partagés par tous les blocs. */
export const BlockBase = {
  id: SectionIdSchema,
};
