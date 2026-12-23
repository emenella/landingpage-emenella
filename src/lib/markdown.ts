import { marked } from 'marked';

/** Markdown → HTML de blocs (<p>, <ul>…). */
export function mdBlock(markdown: string): string {
  return (marked.parse(markdown, { async: false }) as string).replaceAll('&#39;', "'");
}

/** Markdown → fragment HTML inline (retire le <p> wrapper). */
export function mdInline(markdown: string): string {
  return mdBlock(markdown).replace(/^<p>([\s\S]*)<\/p>\s*$/, '$1');
}
