/**
 * Endpoint de contact — POST /api/contact (AGENTS.md §7.3).
 *
 * Fichier .ts obligatoire : en Astro 7, les routes API sont des fichiers
 * .ts/.js (l'extension .astro définit une page, pas un endpoint).
 *
 * - validation serveur + honeypot (src/lib/validation.ts)
 * - envoi via API transactionnelle Brevo → contact@emenella.fr (src/lib/email.ts)
 * - réponse JSON : { ok: true } | { ok: false, errors | message }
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

export async function POST({ request }: APIContext) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return json({ ok: false, message: 'Corps de requête invalide (JSON attendu).' }, 400);
  }

  const { values, errors } = validateContactPayload(payload);

  // Honeypot rempli → bot : on log, on « accepte » sans envoyer (AGENTS.md §7.3, H15)
  if (values.website.length > 0) {
    console.warn(
      '[contact] honeypot déclenché — rejet silencieux',
      { ip: request.headers.get('x-forwarded-for') ?? '' },
    );
    return json({ ok: true });
  }

  if (Object.keys(errors).length > 0) {
    return json({ ok: false, errors: errors as ContactErrors }, 400);
  }

  try {
    await sendContactEmails(values);
  } catch (error) {
    console.error('[contact] échec d’envoi email', error);
    return json(
      { ok: false, message: "L'envoi a échoué. Réessayez dans un instant ou écrivez à contact@emenella.fr." },
      502,
    );
  }

  console.info(`[contact] demande de devis reçue : ${values.besoin} (${values.email})`);
  return json({ ok: true });
}

export function GET() {
  return json({ ok: false, message: 'Méthode non autorisée — utilisez POST.' }, 405);
}
