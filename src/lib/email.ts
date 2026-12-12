/**
 * Envoi des emails de demande de devis — AGENTS.md §7.3.
 *
 * Le site est serverless (Workers) : pas de SMTP brut. L'envoi passe par
 * l'**API REST du Cloudflare Email Service** vers contact@emenella.fr
 * (boîte O2Switch) + confirmation écrite au client.
 *
 * Setup dashboard (cf. README « À faire avant mise en production ») :
 * - domaine `emenella.fr` « on-boarded » dans Email Sending (le dashboard crée
 *   les enregistrements DNS `cf-bounce.*` automatiquement) ;
 * - plan **Workers Paid** requis pour envoyer vers les adresses clients
 *   (le plan free ne permet que des destinations « vérifiées »).
 *
 * Variables d'environnement (runtimes — `process.env`, définies sur
 * Cloudflare / `.dev.vars` en local ; cf. .env.example) :
 * - CLOUDFLARE_ACCOUNT_ID : identifiant du compte Cloudflare (obligatoire)
 * - CLOUDFLARE_EMAIL_TOKEN : token API, permission « Email Sending Write »
 *                            (secret, obligatoire pour l'envoi réel)
 * - EMAIL_FROM            : adresse « from » (défaut : contact@emenella.fr)
 * - EMAIL_API_URL         : (test local) URL de base de l'API, pour pointer vers un mock
 */
import type { ContactValues } from './validation';

const CF_ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID;
const CF_EMAIL_TOKEN = process.env.CLOUDFLARE_EMAIL_TOKEN;
const CF_API_URL = process.env.EMAIL_API_URL || 'https://api.cloudflare.com/client/v4';
const EMAIL_FROM = process.env.EMAIL_FROM || 'contact@emenella.fr';
const ADMIN_TO = 'contact@emenella.fr';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\n/g, '<br />');
}

async function cfSend(params: {
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
}): Promise<void> {
  if (!CF_ACCOUNT_ID || !CF_EMAIL_TOKEN) {
    throw new Error(
      'CLOUDFLARE_ACCOUNT_ID / CLOUDFLARE_EMAIL_TOKEN missing — email sending is disabled (see .env.example).',
    );
  }

  const response = await fetch(`${CF_API_URL}/accounts/${CF_ACCOUNT_ID}/email/sending/send`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${CF_EMAIL_TOKEN}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      from: { address: EMAIL_FROM, name: 'Emenella' },
      to: params.to,
      ...(params.replyTo ? { reply_to: params.replyTo } : {}),
      subject: params.subject,
      html: params.html,
      text: params.text,
    }),
  });

  if (!response.ok) {
    // Format d'erreur API : { success: false, errors: [{ code, message }] }
    let detail = (await response.text()).slice(0, 500);
    try {
      const parsed = JSON.parse(detail) as { errors?: { code?: number; message?: string }[] };
      if (parsed.errors?.length) {
        detail = parsed.errors.map((e) => `${e.code ?? ''} ${e.message ?? ''}`.trim()).join('; ');
      }
    } catch {
      /* corps non JSON — on garde le texte brut */
    }
    throw new Error(`Cloudflare Email Service error ${response.status}: ${detail}`);
  }
}

/**
 * Envoie :
 * 1. la demande complète à contact@emenella.fr (Reply-To = email du client) ;
 * 2. la confirmation écrite au client (« réponse sous 48 h »).
 *
 * `reference` (ex. « DEV-2026-482 ») identifie la demande : sujet du mail interne
 * + corps du mail de confirmation (le client peut la citer dans ses réponses).
 */
export async function sendContactEmails(v: ContactValues, reference: string): Promise<void> {
  const subject = `[${reference}] Nouvelle demande de devis — ${v.besoin} — ${v.nom}`;

  const lines = [
    `Référence : ${reference}`,
    `Nom : ${v.nom}`,
    `Email : ${v.email}`,
    `Lien du projet : ${v.lien || '(aucun)'}`,
    `Besoin : ${v.besoin}`,
    ``,
    `Détail :`,
    v.detail || '(aucun)',
    ``,
    `Consentement RGPD : oui (conservation 6 mois, cf. politique de confidentialité)`,
  ];

  const htmlRequest = [
    `<h2>Nouvelle demande de devis <small>(${escapeHtml(reference)})</small></h2>`,
    `<p><strong>${escapeHtml(v.nom)}</strong> &lt;${escapeHtml(v.email)}&gt;</p>`,
    `<p><strong>Lien du projet :</strong> ${
      v.lien ? `<a href="${escapeHtml(v.lien)}">${escapeHtml(v.lien)}</a>` : '(aucun)'
    }</p>`,
    `<p><strong>Besoin :</strong> ${escapeHtml(v.besoin)}</p>`,
    '<hr /><p>' + escapeHtml(v.detail || '(aucun détail)') + '</p>',
    '<p>Consentement RGPD donné — conservation des données : 6 mois.</p>',
  ].join('\n');

  const htmlConfirm = [
    `<p>Bonjour ${escapeHtml(v.nom)},</p>`,
    `<p>Merci pour votre demande de devis. Elle est bien envoyée sous la référence <strong>${escapeHtml(reference)}</strong> — citez-la dans vos réponses.</p>`,
    '<p>Je reviens vers vous <strong>sous 48 h</strong> par écrit, avec un devis clair et sans engagement.</p>',
    '<p>— Erwan Menella (Emenella)</p>',
    '<p style="font-size:12px;color:#64748b">Cet email est la confirmation de votre demande envoyée sur emenella.fr. Aucune action n\u2019est requise.</p>',
  ].join('\n');

  await Promise.all([
    cfSend({
      to: ADMIN_TO,
      replyTo: v.email,
      subject,
      html: htmlRequest,
      text: lines.join('\n'),
    }),
    cfSend({
      to: v.email,
      subject: `Votre demande de devis ${reference} est bien envoyée — Emenella`,
      html: htmlConfirm,
      text: `Bonjour ${v.nom},\n\nMerci pour votre demande de devis. Elle est bien envoyée sous la référence ${reference} — citez-la dans vos réponses.\nJe reviens vers vous sous 48 h par écrit, avec un devis clair et sans engagement.\n\n— Erwan Menella (Emenella)`,
    }),
  ]);
}
