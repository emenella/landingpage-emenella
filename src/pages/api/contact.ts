/**
 * Endpoint de contact — POST /api/contact (AGENTS.md §7.3).
 *
 * Fichier .ts obligatoire : en Astro 7, les routes API sont des fichiers
 * .ts/.js (l'extension .astro définit une page, pas un endpoint).
 *
 * - validation serveur + honeypot (src/lib/validation.ts)
 * - anti-spam : Cloudflare Turnstile + honeypot
 * - envoi via les bindings send_email du Cloudflare Email Service
 *   (NOTIFY_ME → contact@emenella.fr, EMAIL → confirmation client)
 * - réponse JSON : { ok: true, reference } | { ok: false, errors | message }
 */
export const prerender = false;

import type { APIContext } from 'astro';
import { env } from 'cloudflare:workers';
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

/**
 * Vérifie le token Turnstile auprès de l'API Cloudflare.
 */
async function verifyTurnstile(token: string): Promise<{ success: boolean; error?: string }> {
  const secretKey = env.TURNSTILE_SECRET_KEY;
  if (!secretKey) {
    console.warn('[contact] TURNSTILE_SECRET_KEY not set — skipping verification');
    return { success: true };
  }

  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        secret: secretKey,
        response: token,
      }),
    });

    const result = (await response.json()) as { success: boolean; 'error-codes'?: string[] };

    if (!result.success) {
      const errors = result['error-codes']?.join(', ') ?? 'unknown';
      return { success: false, error: errors };
    }

    return { success: true };
  } catch (error) {
    console.error('[contact] Turnstile verification failed', error);
    return { success: false, error: 'network_error' };
  }
}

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

  // Vérification Turnstile (anti-spam)
  // Le champ cf-turnstile-response est ajouté automatiquement par le widget Turnstile
  // Fallback sur "turnstile" si le champ automatique n'est pas présent
  const turnstileToken = (payload as Record<string, unknown>)?.['cf-turnstile-response'] as string | undefined
    ?? (payload as Record<string, unknown>)?.turnstile as string | undefined;
  if (!turnstileToken || turnstileToken.trim() === '') {
    return json({ ok: false, message: 'Spam detection failed. Please complete the security check and try again.' }, 400);
  }

  const turnstileResult = await verifyTurnstile(turnstileToken);
  if (!turnstileResult.success) {
    console.warn('[contact] Turnstile verification failed', turnstileResult.error);
    return json({ ok: false, message: 'Spam detection failed. Please try again.' }, 403);
  }

  if (Object.keys(errors).length > 0) {
    return json({ ok: false, errors: errors as ContactErrors }, 400);
  }

  const reference = makeReference();

  try {
    // Passage explicite de env à la fonction (bindings send_email)
    // Cast requis car Env n'a pas d'index signature mais contient bien NOTIFY_ME et EMAIL
    await sendContactEmails(values, reference, env as unknown as Record<string, { send: (message: unknown) => Promise<unknown> }>);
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
