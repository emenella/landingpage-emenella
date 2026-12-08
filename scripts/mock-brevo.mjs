/**
 * Mock Brevo local — test du flux formulaire (ne sert PAS en production).
 *
 * Usage :
 *   node scripts/mock-brevo.mjs            # écoute sur 127.0.0.1:4999
 *   BREVO_API_KEY=test BREVO_API_URL=http://127.0.0.1:4999/v3/smtp/email pnpm exec astro preview
 */
import http from 'node:http';

const server = http.createServer((req, res) => {
  let body = '';
  req.on('data', (chunk) => (body += chunk));
  req.on('end', () => {
    let parsed = {};
    try {
      parsed = JSON.parse(body);
    } catch {}
    console.log(
      '[mock-brevo] email reçu →',
      JSON.stringify({ to: parsed.to, subject: parsed.subject, sender: parsed.sender, replyTo: parsed.replyTo }, null, 2),
    );
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'OK' }));
  });
});

server.listen(4999, '127.0.0.1', () => console.log('[mock-brevo] prêt sur http://127.0.0.1:4999'));
