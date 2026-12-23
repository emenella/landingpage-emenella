/**
 * Envoi des emails via Cloudflare Email Service (bindings send_email).
 *
 * Bindings requis (wrangler.jsonc) :
 * - NOTIFY_ME → contact@emenella.fr (notification admin)
 * - EMAIL → noreply@emenella.fr (confirmation client)
 */
import type { ContactValues } from './validation';

const ADMIN_TO = 'contact@emenella.fr';
const EMAIL_FROM = 'noreply@emenella.fr';

interface EmailBinding {
  send: (message: {
    to: string;
    from: string;
    subject: string;
    replyTo?: string;
    html: string;
    text: string;
  }) => Promise<void>;
}

/**
 * Envoie la demande à l'admin + confirmation au client.
 * `reference` identifie la demande (sujet + confirmation).
 */
export async function sendContactEmails(
  v: ContactValues,
  reference: string,
  env: { NOTIFY_ME: EmailBinding; EMAIL: EmailBinding }
): Promise<void> {
  const subject = `[${reference}] Nouvelle demande de devis — ${v.besoin} — ${v.email}`;

  const linesRequest = [
    `Référence : ${reference}`,
    `Email : ${v.email}`,
    `Lien du projet : ${v.lien || '(aucun)'}`,
    `Besoin : ${v.besoin}`,
    ...(v.description ? [``, `Description :`, v.description] : []),
    ``,
    `Consentement RGPD : oui (conservation 6 mois, cf. politique de confidentialité)`,
  ];

  const htmlRequest = [
    `<h2>Nouvelle demande de devis <small>(${escapeHtml(reference)})</small></h2>`,
    `<p><strong>${escapeHtml(v.email)}</strong></p>`,
    `<p><strong>Lien du projet :</strong> ${
      v.lien ? `<a href="${escapeHtml(v.lien)}">${escapeHtml(v.lien)}</a>` : '(aucun)'
    }</p>`,
    `<p><strong>Besoin :</strong> ${escapeHtml(v.besoin)}</p>`,
    ...(v.description ? ['<hr /><p>' + escapeHtml(v.description) + '</p>'] : []),
    '<p>Consentement RGPD donné — conservation des données : 6 mois.</p>',
  ].join('\n');

  const htmlConfirm = [
    `<p>Bonjour,</p>`,
    `<p>Merci pour votre demande de devis. Elle est bien envoyée sous la référence <strong>${escapeHtml(reference)}</strong> — citez-la dans vos réponses.</p>`,
    '<p>Je reviens vers vous <strong>sous 48 h</strong> par écrit, avec un devis clair et sans engagement.</p>',
    '<p>— Erwan Menella (Emenella)</p>',
    '<p style="font-size:12px;color:#64748b">Cet email est la confirmation de votre demande envoyée sur emenella.fr. Aucune action n\u2019est requise.</p>',
  ].join('\n');

  const results = await Promise.allSettled([
    env.NOTIFY_ME.send({ to: ADMIN_TO, from: EMAIL_FROM, subject, replyTo: v.email, html: htmlRequest, text: linesRequest.join('\n') }),
    env.EMAIL.send({ to: v.email, from: EMAIL_FROM, subject: `Votre demande de devis ${reference} — Emenella`, html: htmlConfirm, text: confirmText(reference) }),
  ]);

  const adminFailed = results[0].status === 'rejected';
  const clientFailed = results[1].status === 'rejected';

  if (adminFailed && clientFailed) {
    console.error('[email] both emails failed', {
      admin: (results[0] as PromiseRejectedResult).reason,
      client: (results[1] as PromiseRejectedResult).reason,
    });
    throw new Error('Failed to send emails. Please try again.');
  }
  if (adminFailed) console.error('[email] admin email failed', (results[0] as PromiseRejectedResult).reason);
  if (clientFailed) console.error('[email] client email failed', (results[1] as PromiseRejectedResult).reason);
}

function confirmText(reference: string): string {
  return `Bonjour,\n\nMerci pour votre demande de devis. Elle est bien envoyée sous la référence ${reference} — citez-la dans vos réponses.\nJe reviens vers vous sous 48 h par écrit, avec un devis clair et sans engagement.\n\n— Erwan Menella (Emenella)`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/\n/g, '<br />');
}
