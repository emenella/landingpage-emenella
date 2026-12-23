/**
 * Endpoint de contact — POST /api/contact.
 * - validation serveur + honeypot
 * - anti-spam : Cloudflare Turnstile
 * - envoi via Cloudflare Email Service bindings
 */
export const prerender = false;

import type { APIContext } from 'astro';
import { env } from 'cloudflare:workers';
import { validateContactPayload, type ContactErrors } from '@/lib/validation';
import { sendContactEmails } from '@/lib/email';

const json = (body: object, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });

/** Génère une référence unique (ex. DEV-2026-482). */
const makeReference = (): string => {
  const value = new Uint32Array(1);
  crypto.getRandomValues(value);
  return `DEV-${new Date().getFullYear()}-${100 + (value[0] % 900)}`;
};

async function verifyTurnstile(token: string): Promise<{ success: boolean; error?: string }> {
  const secretKey = env.TURNSTILE_SECRET_KEY;
  if (!secretKey) {
    console.warn('[contact] TURNSTILE_SECRET_KEY not set');
    return { success: true };
  }

  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ secret: secretKey, response: token }),
    });

    const result = await response.json() as { success: boolean; 'error-codes'?: string[] };

    if (!result.success) {
      return { success: false, error: result['error-codes']?.join(', ') ?? 'unknown' };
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
    return json({ ok: false, message: 'Invalid request body.' }, 400);
  }

  const { values, errors } = validateContactPayload(payload);

  if (values.website.length > 0) {
    console.warn('[contact] honeypot triggered', { ip: request.headers.get('x-forwarded-for') });
    return json({ ok: true }); // silent rejection
  }

  const turnstileToken = (payload as Record<string, unknown>)?.['cf-turnstile-response'] as string | undefined
    ?? (payload as Record<string, unknown>)?.turnstile as string | undefined;

  if (!turnstileToken || turnstileToken.trim() === '') {
    return json({ ok: false, message: 'Complete the security check, then submit your request again.' }, 400);
  }

  const turnstileResult = await verifyTurnstile(turnstileToken);
  if (!turnstileResult.success) {
    console.warn('[contact] Turnstile failed', turnstileResult.error);
    return json({ ok: false, message: 'Security check failed.' }, 403);
  }

  if (Object.keys(errors).length > 0) {
    return json({ ok: false, errors: errors as ContactErrors }, 400);
  }

  const reference = makeReference();

  try {
    await sendContactEmails(values, reference, env as unknown as { NOTIFY_ME: EmailBinding; EMAIL: EmailBinding });
  } catch (error) {
    console.error('[contact] email send failed', error);
    return json({ ok: false, message: 'Sending failed. Try again or write to contact@emenella.fr.' }, 502);
  }

  console.info(`[contact] ${reference} — ${values.besoin} (${values.email})`);
  return json({ ok: true, reference });
}

interface EmailBinding {
  send: (message: unknown) => Promise<void>;
}

export function GET() {
  return json({ ok: false, message: 'Method not allowed — use POST.' }, 405);
}
