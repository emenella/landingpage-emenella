/**
 * Envoi des emails de demande de devis — AGENTS.md §7.3.
 *
 * Le site est serverless (Workers) : pas de SMTP brut. L'envoi passe par
 * les **bindings send_email du Cloudflare Email Service** :
 * - NOTIFY_ME : ne peut envoyer qu'à contact@emenella.fr (notification admin)
 * - EMAIL : ne peut envoyer qu'en tant que noreply@emenella.fr (confirmation client)
 *
 * Setup dashboard (cf. README « À faire avant mise en production ») :
 * - domaine `emenella.fr` « on-boarded » dans Email Sending (le dashboard crée
 *   les enregistrements DNS `cf-bounce.*` automatiquement) ;
 * - plan **Workers Paid** requis pour envoyer vers les adresses clients
 *   (le plan free ne permet que des destinations « vérifiées »).
 *
 * Bindings requis (wrangler.jsonc) :
 * - NOTIFY_ME : { name: "NOTIFY_ME", destination_address: "contact@emenella.fr" }
 * - EMAIL : { name: "EMAIL", allowed_sender_addresses: ["noreply@emenella.fr"] }
 */
import type { ContactValues } from './validation';

const ADMIN_TO = 'contact@emenella.fr';
const EMAIL_FROM = 'noreply@emenella.fr';

/**
 * Envoie :
 * 1. la demande complète à contact@emenella.fr (Reply-To = email du client) ;
 * 2. la confirmation écrite au client (« réponse sous 48 h »).
 *
 * `reference` (ex. « DEV-2026-482 ») identifie la demande : sujet du mail interne
 * + corps du mail de confirmation (le client peut la citer dans ses réponses).
 */
export async function sendContactEmails(
  v: ContactValues,
  reference: string,
  env: Record<string, { send: (message: unknown) => Promise<unknown> }>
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

  // Envoi parallèle avec isolation des erreurs : on loggue chaque échec individuellement
  const results = await Promise.allSettled([
    env.NOTIFY_ME.send({
      to: ADMIN_TO,
      from: EMAIL_FROM,
      subject,
      replyTo: v.email,
      html: htmlRequest,
      text: linesRequest.join('\n'),
    }),
    env.EMAIL.send({
      to: v.email,
      from: EMAIL_FROM,
      subject: `Votre demande de devis ${reference} est bien envoyée — Emenella`,
      html: htmlConfirm,
      text: `Bonjour,\n\nMerci pour votre demande de devis. Elle est bien envoyée sous la référence ${reference} — citez-la dans vos réponses.\nJe reviens vers vous sous 48 h par écrit, avec un devis clair et sans engagement.\n\n— Erwan Menella (Emenella)`,
    }),
  ]);

  // Si les deux échouent, on lance une erreur
  if (results[0].status === 'rejected' && results[1].status === 'rejected') {
    console.error('[email] both emails failed', { admin: results[0].reason, client: results[1].reason });
    throw new Error('Failed to send confirmation emails. Please try again.');
  }

  // Si un seul échoue, on loggue pour débogage mais on ne bloque pas l'utilisateur
  if (results[0].status === 'rejected') {
    console.error('[email] admin email failed', results[0].reason);
  }
  if (results[1].status === 'rejected') {
    console.error('[email] client confirmation email failed', results[1].reason);
  }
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
