/**
 * Mock du Cloudflare Email Service local — test du flux formulaire
 * (ne sert PAS en production).
 *
 * Usage :
 *   node scripts/mock-cloudflare-email.mjs     # écoute sur 127.0.0.1:4999
 *   # .dev.vars : EMAIL_API_URL=http://127.0.0.1:4999
 *                CLOUDFLARE_ACCOUNT_ID=local  CLOUDFLARE_EMAIL_TOKEN=test
 *   pnpm dev
 *
 * Répond comme la vraie API :
 *   POST {EMAIL_API_URL}/accounts/:id/email/sending/send
 */
import http from 'node:http';

function recipients(parsed) {
  const to = parsed?.to;
  if (!to) return [];
  const list = Array.isArray(to) ? to : [to];
  return list.map((t) => (typeof t === 'string' ? t : t.address ?? ''));
}

const server = http.createServer((req, res) => {
  let body = '';
  req.on('data', (chunk) => (body += chunk));
  req.on('end', () => {
    let parsed = {};
    try {
      parsed = JSON.parse(body);
    } catch {}
    console.log(
      '[mock-cloudflare-email] email reçu →',
      JSON.stringify(
        { to: recipients(parsed), subject: parsed.subject, from: parsed.from, reply_to: parsed.reply_to },
        null,
        2,
      ),
    );
    // Envelope de succès identique à l'API réelle
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        success: true,
        errors: [],
        messages: [],
        result: {
          message_id: `<mock-${Date.now()}@emenella.fr>`,
          delivered: recipients(parsed),
          permanent_bounces: [],
          queued: [],
          suppressed_recipients: [],
        },
      }),
    );
  });
});

server.listen(4999, '127.0.0.1', () => console.log('[mock-cloudflare-email] prêt sur http://127.0.0.1:4999'));
