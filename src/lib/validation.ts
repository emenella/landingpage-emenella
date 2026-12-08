/**
 * Validation du formulaire de contact — AGENTS.md §5.10 / §7.3.
 *
 * Isomorphe : utilisé côté serveur (pages/api/contact.astro) et, à la main,
 * côté client (ContactForm.astro) pour un retour d'erreur immédiat.
 */

export interface ContactValues {
  nom: string;
  email: string;
  lien: string;
  besoin: string;
  detail: string;
  rgpd: boolean;
  /** Honeypot — doit rester vide ; s'il est rempli, c'est un bot. */
  website: string;
}

export type ContactErrors = Partial<Record<'nom' | 'email' | 'lien' | 'besoin' | 'rgpd', string>>;

export const NEEDS = [
  'Mise en ligne',
  'CI/CD + sauvegardes',
  'Sauvetage',
  'Maintenance',
  'Landing page',
  'WordPress',
  'Autre',
] as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX = { nom: 120, email: 254, lien: 2048, detail: 4000 } as const;

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * Valide un payload brut (JSON du formulaire).
 * Renvoie la valeur nettoyée + les messages d'erreur (clés = champs).
 */
export function validateContactPayload(input: unknown): {
  values: ContactValues;
  errors: ContactErrors;
} {
  const errors: ContactErrors = {};

  const nom = asString((input as Record<string, unknown>)?.nom).slice(0, MAX.nom);
  const email = asString((input as Record<string, unknown>)?.email).slice(0, MAX.email);
  const lien = asString((input as Record<string, unknown>)?.lien).slice(0, MAX.lien);
  const besoin = asString((input as Record<string, unknown>)?.besoin);
  const detail = asString((input as Record<string, unknown>)?.detail).slice(0, MAX.detail);
  const rgpd = (input as Record<string, unknown>)?.rgpd === true;
  // honeypot : on ne le jamais dans la valeur propre (il ne sert qu'au rejet)
  const website = asString((input as Record<string, unknown>)?.website);

  if (nom.length === 0) {
    errors.nom = 'Veuillez indiquer votre nom.';
  } else if (nom.length < 2) {
    errors.nom = 'Votre nom semble trop court.';
  }

  if (email.length === 0) {
    errors.email = "Veuillez indiquer votre adresse email (pour vous répondre sous 48 h).";
  } else if (!EMAIL_RE.test(email)) {
    errors.email = "Cette adresse email ne semble pas valide (ex. : nom@exemple.fr).";
  }

  if (lien.length > 0) {
    let parsed: URL;
    try {
      parsed = new URL(lien);
    } catch {
      parsed = undefined as unknown as URL;
    }
    if (!parsed || (parsed.protocol !== 'http:' && parsed.protocol !== 'https:')) {
      errors.lien = "Ce lien ne semble pas valide (il doit commencer par http:// ou https://).";
    }
  }

  if (besoin.length === 0) {
    errors.besoin = "Veuillez choisir le besoin qui correspond le mieux.";
  } else if (!NEEDS.includes(besoin as (typeof NEEDS)[number])) {
    errors.besoin = 'Ce besoin n\u2019est pas dans la liste ; choisissez « Autre » et précisez dans le champ libre.';
  }

  if (!rgpd) {
    errors.rgpd = "Merci d'accepter la politique de confidentialité pour envoyer votre demande.";
  }

  return { values: { nom, email, lien, besoin, detail, rgpd, website }, errors };
}
