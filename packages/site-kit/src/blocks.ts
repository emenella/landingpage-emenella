import { z } from 'zod';
import { BlockBase, CtaSchema, IconNameSchema, ImageRefSchema, MarkdownSchema } from './common.ts';

export const HeroBlockSchema = z.object({
  type: z.literal('hero'),
  ...BlockBase,
  heading: z.object({
    line1: z.string().min(1),
    line2: z.string().min(1),
  }),
  lead: MarkdownSchema,
  ctas: z.tuple([CtaSchema, CtaSchema]),
  proof: z.string().min(1),
});
export type HeroBlock = z.infer<typeof HeroBlockSchema>;

export const TextBlockSchema = z.object({
  type: z.literal('text'),
  ...BlockBase,
  heading: z.string().min(1).optional(),
  body: MarkdownSchema,
});
export type TextBlock = z.infer<typeof TextBlockSchema>;

export const SectionBlockSchema = z.object({
  type: z.literal('section'),
  ...BlockBase,
  heading: z.string().min(1),
  text: MarkdownSchema,
});
export type SectionBlock = z.infer<typeof SectionBlockSchema>;

export const ProblemBlockSchema = z.object({
  type: z.literal('problem'),
  ...BlockBase,
  heading: z.string().min(1),
  intro: MarkdownSchema,
  questions: z.array(z.object({ text: z.string().min(1), icon: IconNameSchema })).min(1).max(6),
  outro: MarkdownSchema.optional(),
});
export type ProblemBlock = z.infer<typeof ProblemBlockSchema>;

export const StepsBlockSchema = z.object({
  type: z.literal('steps'),
  ...BlockBase,
  heading: z.string().min(1),
  layout: z.enum(['timeline', 'cards']).default('timeline'),
  lead: MarkdownSchema.optional(),
  items: z.array(z.object({
    title: z.string().min(1),
    text: MarkdownSchema,
    note: MarkdownSchema.optional(),
  })).min(2).max(8),
  outro: MarkdownSchema.optional(),
});
export type StepsBlock = z.infer<typeof StepsBlockSchema>;

export const OfferRowSchema = z.object({
  name: z.string().min(1),
  detail: z.string().min(1),
  price: z.string().min(1),
  need: z.string().min(1),
  featured: z.boolean().default(false),
});
export type OfferRow = z.infer<typeof OfferRowSchema>;

export const OffersBlockSchema = z.object({
  type: z.literal('offers'),
  ...BlockBase,
  heading: z.string().min(1),
  lead: MarkdownSchema,
  rows: z.array(OfferRowSchema).min(1),
  footnote: z.string().min(1).optional(),
  note: MarkdownSchema.optional(),
});
export type OffersBlock = z.infer<typeof OffersBlockSchema>;

export const ProofBlockSchema = z.object({
  type: z.literal('proof'),
  ...BlockBase,
  heading: z.string().min(1),
  work: z.object({
    title: z.string().min(1),
    text: MarkdownSchema,
    badges: z.array(z.string().min(1)).default([]),
  }),
  guarantees: z.array(z.object({
    title: z.string().min(1),
    text: z.string().min(1),
    icon: IconNameSchema,
  })).min(1).max(6),
  photo: ImageRefSchema.extend({ caption: z.string().min(1).optional() }).optional(),
});
export type ProofBlock = z.infer<typeof ProofBlockSchema>;

export const FaqBlockSchema = z.object({
  type: z.literal('faq'),
  ...BlockBase,
  heading: z.string().min(1),
  intro: MarkdownSchema.optional(),
  items: z.array(z.object({
    question: z.string().min(1),
    answer: MarkdownSchema,
  })).min(1),
});
export type FaqBlock = z.infer<typeof FaqBlockSchema>;

export const CtaBlockSchema = z.object({
  type: z.literal('cta'),
  ...BlockBase,
  heading: z.string().min(1),
  body: MarkdownSchema,
  ctas: z.array(CtaSchema).min(1).max(2),
});
export type CtaBlock = z.infer<typeof CtaBlockSchema>;

export const ContactBlockSchema = z.object({
  type: z.literal('contact'),
  ...BlockBase,
  heading: z.string().min(1),
  lead: z.string().min(1),
});
export type ContactBlock = z.infer<typeof ContactBlockSchema>;

export const TaglineBlockSchema = z.object({
  type: z.literal('tagline'),
  ...BlockBase,
  /** Bénéfice central, 2 lignes minimum (skill landing-page-design B11). */
  lines: z.array(z.string().min(1)).min(2).max(3),
});
export type TaglineBlock = z.infer<typeof TaglineBlockSchema>;

export const BlockSchema = z.discriminatedUnion('type', [
  HeroBlockSchema,
  TextBlockSchema,
  SectionBlockSchema,
  ProblemBlockSchema,
  StepsBlockSchema,
  TaglineBlockSchema,
  OffersBlockSchema,
  ProofBlockSchema,
  FaqBlockSchema,
  CtaBlockSchema,
  ContactBlockSchema,
]);
export type Block = z.infer<typeof BlockSchema>;

export const BLOCK_TYPES = ['hero', 'text', 'section', 'problem', 'steps', 'tagline', 'offers', 'proof', 'faq', 'cta', 'contact'] as const;
export type BlockType = (typeof BLOCK_TYPES)[number];
