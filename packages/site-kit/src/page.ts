import { z } from 'zod';
import { BlockSchema } from './blocks.ts';

export const PageDataSchema = z.object({
  title: z.string().min(1).max(75),
  description: z.string().min(1).max(170),
  jsonLd: z.array(z.record(z.string(), z.unknown())).optional(),
  blocks: z.array(BlockSchema).min(1),
});
export type PageData = z.infer<typeof PageDataSchema>;
