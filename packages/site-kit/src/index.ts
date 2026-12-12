/**
 * @emenella/site-kit — schémas partagés des sites Emenella.
 *
 * Un fichier de page JSON = SEO (titre, description, JSON-LD) + liste ordonnée
 * de blocs de contenu, validés par Zod (erreurs lisibles au build).
 * Le rendu (composants) reste propre à chaque site ; seul le modèle de
 * données (et sa documentation) est partagé.
 */
export * from './common.ts';
export * from './blocks.ts';
export * from './page.ts';
export * from './site.ts';
export * from './docs.ts';
