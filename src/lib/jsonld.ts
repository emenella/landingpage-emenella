import type { FaqBlock } from '@emenella/site-kit';

/**
 * JSON-LD « FAQPage » généré depuis le bloc « faq » d'une page
 * (AGENTS.md §7.5) — les réponses du schema sont du texte brut.
 */

/** Markdown → texte brut pour le JSON-LD (retire la syntaxe, garde les mots). */
function mdToPlainText(value: string): string {
  return value
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // [texte](url) → texte
    .replace(/[*_`#>]/g, '') // **gras**, *italique*, `code`, # titres
    .replace(/\s+/g, ' ')
    .trim();
}

export function faqJsonLd(block: FaqBlock) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: block.items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: mdToPlainText(item.answer),
      },
    })),
  };
}
