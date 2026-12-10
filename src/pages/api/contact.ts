/**
 * Endpoint de contact — POST /api/contact (AGENTS.md §7.3).
 *
 * Fichier .ts obligatoire : en Astro 7, les routes API sont des fichiers
 * .ts/.js (l'extension .astro définit une page, pas un endpoint).
 *
 * - validation serveur + honeypot (src/lib/validation.ts)
 * - envoi via l'API REST du Cloudflare Email Service → contact@emenella.fr (src/lib/email.ts)
 * - réponse JSON : { ok: true, reference } | { ok: false, errors | message }
 */
export const prerender = false;

import type { APIContext } from 'astro';
import { validateContactPayload, type ContactErrors } from '@/lib/validation';
import { sendContactEmails } from '@/lib/email';

const json = (body: object, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });

/**
 * Référence de demande (ex. « DEV-2026-482 ») : sans persistance (serverless),
 * l'unicité est au mieux — la référence voyage dans les deux emails (sujet + corps)
 * et sert d'identifiant de suivi pour le client.
 */
const makeReference = (): string => {
  const value = new Uint32Array(1);
  crypto.getRandomValues(value);
  const sequence = String(100 + (value[0] % 900));
  return `DEV-${new Date().getFullYear()}-${sequence}`;
};

export async function POST({ request }: APIContext) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return json({ ok: false, message: 'Invalid request body (JSON expected).' }, 400);
  }

  const { values, errors } = validateContactPayload(payload);

  // Honeypot rempli → bot : on log, on « accepte » sans envoyer (AGENTS.md §7.3, H15)
  if (values.website.length > 0) {
    console.warn(
      '[contact] honeypot triggered — silent rejection',
      { ip: request.headers.get('x-forwarded-for') ?? '' },
    );
    return json({ ok: true });
  }

  if (Object.keys(errors).length > 0) {
    return json({ ok: false, errors: errors as ContactErrors }, 400);
  }

  const reference = makeReference();

  try {
    await sendContactEmails(values, reference);
  } catch (error) {
    console.error('[contact] email send failed', error);
    return json(
      { ok: false, message: 'Sending failed. Please try again in a moment, or write to contact@emenella.fr.' },
      502,
    );
  }

  console.info(`[contact] quote request received: ${reference} — ${values.besoin} (${values.email})`);
  return json({ ok: true, reference });
}

export function GET() {
  return json({ ok: false, message: 'Method not allowed — use POST.' }, 405);
}
