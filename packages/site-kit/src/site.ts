import { z } from 'zod';
import { CtaSchema } from './common.ts';

export const SiteConfigSchema = z.object({
  brand: z.object({
    name: z.string().min(1),
    owner: z.string().min(1),
  }),
  urls: z.object({
    site: z.url(),
    ogImage: z.string().startsWith('/'),
    plausibleDomain: z.string().min(1),
  }),
  contact: z.object({
    email: z.email(),
    discordUrl: z.url().optional(),
    discordHandle: z.string().optional(),
  }),
  nav: z.array(z.object({ href: z.string().min(1), label: z.string().min(1) })).min(0).max(6),
  headerCta: CtaSchema,
  footer: z.object({
    tagline: z.string().min(1),
    links: z.array(z.object({ href: z.string().min(1), label: z.string().min(1) })).min(0).max(8),
  }),
});
export type SiteConfig = z.infer<typeof SiteConfigSchema>;
