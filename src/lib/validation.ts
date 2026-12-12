/**
 * Validation du formulaire de contact — AGENTS.md §5.10 / §7.3.
 *
 * Isomorphe : utilisé côté serveur (pages/api/contact.astro) et, à la main,
 * côté client (ContactForm.astro) pour un retour d'erreur immédiat.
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
  'Création landing page',
  'Création site WordPress',
  'Reprise de projet',
  'Mise en ligne',
  'Maintenance',
  'CI/CD + sauvegardes',
  'Autre',
] as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX = { email: 254, lien: 2048, description: 2000 } as const;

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

  const email = asString((input as Record<string, unknown>)?.email).slice(0, MAX.email);
  const lien = asString((input as Record<string, unknown>)?.lien).slice(0, MAX.lien);
  const besoin = asString((input as Record<string, unknown>)?.besoin);
  const description = asString((input as Record<string, unknown>)?.description).slice(0, MAX.description);
  const rgpd = (input as Record<string, unknown>)?.rgpd === true;
  // honeypot : on ne le jamais dans la valeur propre (il ne sert qu'au rejet)
  const website = asString((input as Record<string, unknown>)?.website);

  if (email.length === 0) {
    errors.email = 'Please provide your email address (so we can reply within 48 h).';
  } else if (!EMAIL_RE.test(email)) {
    errors.email = "This email address doesn't look valid (e.g. name@example.com).";
  }

  if (lien.length > 0) {
    let parsed: URL;
    try {
      parsed = new URL(lien);
    } catch {
      parsed = undefined as unknown as URL;
    }
    if (!parsed || (parsed.protocol !== 'http:' && parsed.protocol !== 'https:')) {
      errors.lien = 'This link doesn\'t look valid (it must start with http:// or https://).';
    }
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
