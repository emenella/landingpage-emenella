/**
 * Validation du formulaire de contact — AGENTS.md §5.10 / §7.3.
 *
 * Isomorphe : utilisé côté serveur (endpoint API) et côté client (ContactForm)
 * pour un retour d'erreur immédiat.
 */

export interface ContactValues {
  email: string;
  lien: string;
  besoin: string;
  description: string;
  rgpd: boolean;
  /** Honeypot — doit rester vide ; s'il est rempli, c'est un bot. */
  website: string;
}

export type ContactErrors = Partial<Record<'email' | 'lien' | 'besoin' | 'rgpd', string>>;

export const NEEDS = [
  'sauvetage',
  'mise-en-ligne',
  'ci-cd-sauvegardes',
  'maintenance',
  'landing-page',
  'wordpress',
  'autre',
] as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX = { email: 254, lien: 2048, description: 2000 } as const;

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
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

  const obj = input as Record<string, unknown>;
  const email = asString(obj.email).slice(0, MAX.email);
  const lien = asString(obj.lien).slice(0, MAX.lien);
  const besoin = asString(obj.besoin);
  const description = asString(obj.description).slice(0, MAX.description);
  const rgpd = obj.rgpd === true;
  const website = asString(obj.website); // honeypot : jamais inclus dans la valeur propre

  if (email.length === 0) {
    errors.email = 'Please provide your email address (so we can reply within 48 h).';
  } else if (!EMAIL_RE.test(email)) {
    errors.email = "This email address doesn't look valid (e.g. name@example.com).";
  }

  if (lien.length > 0 && !isValidUrl(lien)) {
    errors.lien = 'This link doesn\'t look valid (it must start with http:// or https://).';
  }

  if (besoin.length === 0) {
    errors.besoin = 'Please select the need that fits best.';
  } else if (!NEEDS.includes(besoin as (typeof NEEDS)[number])) {
    errors.besoin = 'This need is not in the list — select "Other".';
  }

  if (!rgpd) {
    errors.rgpd = 'Please accept the privacy policy to submit your request.';
  }

  return { values: { email, lien, besoin, description, rgpd, website }, errors };
}
