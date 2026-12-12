import { marked } from 'marked';

/**
 * Markdown léger pour les champs de données des blocs (site-kit).
 *
 * Le contenu est de confiance (fichiers de données — auteur + IA), jamais de
 * l'entrée utilisateur : rendu serveur sans sanitisation.
 * (Règle documentée dans docs/AI-EDITING.md — n'ajouter jamais un champ
 * piloté par l'utilisateur dans un bloc.)
 */

/** Markdown → HTML de blocs (<p>, <ul>…). Pour un conteneur dédié. */
export function mdBlock(markdown: string): string {
  // marked encode l'apostrophe en « &#39; » : on la rend lisible dans le HTML
  // statique (le contenu est de confiance, cf. en-tête de ce fichier).
  return (marked.parse(markdown, { async: false }) as string).replaceAll('&#39;', "'");
}

/**
 * Markdown → fragment HTML pour usage en ligne (à l'intérieur d'une balise
 * existante, ex. <p> ou <strong>). Retire le <p> unique ajouté par marked
 * pour un paragraphe d'une ligne.
 */
export function mdInline(markdown: string): string {
  const html = mdBlock(markdown);
  return html.replace(/^<p>([\s\S]*)<\/p>\s*$/, '$1');
}
