import { z } from 'zod';

export const MarkdownSchema = z.string().min(1).describe('Markdown léger : **gras**, [lien](url), `code`, listes.');
export type Markdown = z.infer<typeof MarkdownSchema>;

export const IconNameSchema = z.enum(['wall', 'shield-check', 'shield', 'server', 'clock', 'message', 'database']);
export type IconName = z.infer<typeof IconNameSchema>;

export const ImageRefSchema = z.object({
  src: z.string().startsWith('/').describe('Chemin dans public/, ex. /images/hero.webp'),
  alt: z.string().min(1).describe('Texte alternatif'),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
});
export type ImageRef = z.infer<typeof ImageRefSchema>;

export const CtaSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
  variant: z.enum(['primary', 'secondary', 'outline', 'ghost', 'ghost-dark']).default('primary'),
  external: z.boolean().default(false),
  track: z.string().optional(),
  trackSource: z.string().optional(),
});
export type Cta = z.infer<typeof CtaSchema>;

export const SectionIdSchema = z.string().regex(/^[a-z0-9][a-z0-9-]*$/).optional();
export const BlockBase = { id: SectionIdSchema };
