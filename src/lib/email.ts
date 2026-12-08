/**
 * Envoi des emails de demande de devis — AGENTS.md §7.3.
 *
 * Cloudflare Pages est serverless : pas de SMTP brut. L'envoi passe par
 * l'API transactionnelle **Brevo** (défaut, cf. §10.3 H16) vers
 * contact@emenella.fr (boîte O2Switch).
 *
 * Variables d'environnement (runtimes — `process.env`, définies sur
 * Cloudflare / `.dev.vars` en local ; cf. .env.example) :
 * - BREVO_API_KEY  : clé API Brevo (obligatoire pour l'envoi réel)
 * - BREVO_FROM     : adresse « from » (défaut : contact@emenella.fr)
 * - BREVO_API_URL  : (test local) URL de l'API pour pointer vers un mock
 */
import type { ContactValues } from './validation';

const BREVO_API_KEY = process.env.BREVO_API_KEY;
const BREVO_API_URL = process.env.BREVO_API_URL || 'https://api.brevo.com/v3/smtp/email';
const BREVO_FROM = process.env.BREVO_FROM || 'contact@emenella.fr';
const ADMIN_TO = 'contact@emenella.fr';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\n/g, '<br />');
}

async function brevoSend(params: {
  to: { email: string; name?: string }[];
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
}): Promise<void> {
  if (!BREVO_API_KEY) {
    throw new Error('BREVO_API_KEY manquante — l\u2019envoi email est désactivé (cf. .env.example).');
  }

  const response = await fetch(BREVO_API_URL, {
    method: 'POST',
    headers: {
      'api-key': BREVO_API_KEY,
      'content-type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { name: 'Emenella', email: BREVO_FROM },
      to: params.to,
      ...(params.replyTo ? { replyTo: { email: params.replyTo } } : {}),
      subject: params.subject,
      htmlContent: params.html,
      textContent: params.text,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Brevo ${response.status} : ${body.slice(0, 500)}`);
  }
}

/**
 * Envoie :
 * 1. la demande complète à contact@emenella.fr (Reply-To = email du client) ;
 * 2. la confirmation écrite au client (« réponse sous 48 h »).
 */
export async function sendContactEmails(v: ContactValues): Promise<void> {
  const subject = `Nouvelle demande de devis — ${v.besoin} — ${v.nom}`;

  const lines = [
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
    '<h2>Nouvelle demande de devis</h2>',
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
    '<p>Merci pour votre demande de devis. Elle est bien envoyée.</p>',
    '<p>Je reviens vers vous <strong>sous 48 h</strong> par écrit, avec un devis clair et sans engagement.</p>',
    '<p>— Erwan Menella (Emenella)</p>',
    '<p style="font-size:12px;color:#64748b">Cet email est la confirmation de votre demande envoyée sur emenella.fr. Aucune action n\u2019est requise.</p>',
  ].join('\n');

  await Promise.all([
    brevoSend({
      to: [{ email: ADMIN_TO, name: 'Erwan Menella' }],
      replyTo: v.email,
      subject,
      html: htmlRequest,
      text: lines.join('\n'),
    }),
    brevoSend({
      to: [{ email: v.email, name: v.nom }],
      subject: 'Votre demande de devis est bien envoyée — Emenella',
      html: htmlConfirm,
      text: `Bonjour ${v.nom},\n\nMerci pour votre demande de devis. Elle est bien envoyée.\nJe reviens vers vous sous 48 h par écrit, avec un devis clair et sans engagement.\n\n— Erwan Menella (Emenella)`,
    }),
  ]);
}
