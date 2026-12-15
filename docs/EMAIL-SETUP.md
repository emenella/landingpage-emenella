# Configuration de l'envoi d'emails — Cloudflare Email Service + Turnstile

## Vue d'ensemble

Le formulaire de contact utilise :
1. Les **bindings `send_email`** du Cloudflare Email Service pour l'envoi des emails
2. **Cloudflare Turnstile** pour la protection anti-spam
3. Un **honeypot** (champ caché `website`) comme protection supplémentaire

## Prérequis

### 1. Plan Cloudflare
- **Workers Paid** requis (le plan Free ne permet que l'envoi vers des adresses « vérifiées »)

### 2. Domaine onboardé
Le domaine `emenella.fr` doit être activé dans Cloudflare Email Service :
- Dashboard Cloudflare → Email → Email Sending
- Ajouter le domaine `emenella.fr`
- Les enregistrements DNS `cf-bounce.*` sont créés automatiquement

### 3. Adresse d'envoi autorisée
L'adresse `noreply@emenella.fr` doit être configurée comme adresse d'envoi autorisée.

## Configuration locale (`.dev.vars`)

```bash
# Anti-spam — Cloudflare Turnstile (clés de test)
# Docs : https://developers.cloudflare.com/turnstile/get-started/test-keys/
TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA
```

Le fichier `.dev.vars` est ignoré par git (voir `.gitignore`).

## Configuration production (Dashboard Cloudflare)

### 1. Créer un site Turnstile

1. Dashboard Cloudflare → **Turnstile** → **Add site**
2. Remplir :
   - **Name** : `emenella.fr - Formulaire contact`
   - **Domains** : `emenella.fr`, `www.emenella.fr`
   - **Mode** : **Managed** (recommandé — le moins intrusif)
3. Copier les clés :
   - **Site key** (publique) : `0x4AAAAAA...`
   - **Secret key** (privée) : `0x4AAAAAA...`

### 2. Définir les variables dans `wrangler.jsonc`

```jsonc
{
  "vars": {
    "EMAIL_FROM": "noreply@emenella.fr",
    "PUBLIC_TURNSTILE_SITE_KEY": "0x4AAAAAA..." // ← ta site key Turnstile
  }
}
```

### 3. Définir le secret Turnstile

```bash
wrangler secret put TURNSTILE_SECRET_KEY
# → entre la secret key Turnstile quand invité
```

### 4. Bindings Email
Définis dans `wrangler.jsonc` :

```jsonc
{
  "send_email": [
    {
      "name": "NOTIFY_ME",
      "destination_address": "contact@emenella.fr"
    },
    {
      "name": "EMAIL",
      "allowed_sender_addresses": ["noreply@emenella.fr"]
    }
  ]
}
```

- `NOTIFY_ME` : ne peut envoyer qu'à `contact@emenella.fr` (notification admin)
- `EMAIL` : ne peut envoyer qu'en tant que `noreply@emenella.fr` (confirmation client)

## Fonctionnement de Turnstile

### Côté formulaire (`src/components/ContactForm.astro`)

1. **Chargement du script** : `https://challenges.cloudflare.com/turnstile/v0/api.js`
2. **Widget** : `<div class="cf-turnstile" data-sitekey={PUBLIC_TURNSTILE_SITE_KEY}>`
3. **Champ automatique** : Turnstile ajoute `cf-turnstile-response` au formulaire

### Côté API (`src/pages/api/contact.ts`)

Ordre des vérifications :

1. **Honeypot** (`website`) : si rempli → 200 OK silencieux (rejet bot)
2. **Turnstile** (`cf-turnstile-response`) :
   - Si absent → 400 Bad Request
   - Si invalide → 403 Forbidden
3. **Validation payload** : email, besoin, RGPD
4. **Envoi emails** : uniquement si tout est valide

Vérification Turnstile :

```typescript
const response = await fetch(
  'https://challenges.cloudflare.com/turnstile/v0/siteverify',
  {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      secret: env.TURNSTILE_SECRET_KEY,
      response: turnstileToken,
      // optionnel : remoteip: request.headers.get('cf-connecting-ip')
    }),
  }
);
```

## Tests en local

### Avec bindings locaux (mock)
```bash
pnpm dev
```

### Avec bindings distants (envoi réel)
```bash
pnpm dev -- --remote
```
Nécessite `wrangler login` au préalable.

## Vérification des types

Après modification de `wrangler.jsonc`, régénérer les types TypeScript :

```bash
pnpm dlx wrangler types
```

Les types sont écrits dans `worker-configuration.d.ts`.

## Structure des emails

### Email admin (NOTIFY_ME)
- **To** : `contact@emenella.fr`
- **Reply-To** : email du visiteur
- **Subject** : `[DEV-2026-XXX] Nouvelle demande de devis — {besoin} — {email}`
- **Corps** : détails complets de la demande (email, lien, besoin, description, RGPD)

### Email confirmation (EMAIL)
- **To** : email du visiteur
- **From** : `noreply@emenella.fr`
- **Subject** : `Votre demande de devis DEV-2026-XXX est bien envoyée — Emenella`
- **Corps** : accusé de réception + référence + délai de réponse (48 h)

## Gestion des erreurs

| Cas | Code HTTP | Message | Action |
|---|---|---|---|
| Honeypot rempli | 200 OK | (aucun) | Rejet silencieux (log warning) |
| Turnstile absent | 400 | « Spam detection failed. Please complete the security check and try again. » | Aucun email envoyé |
| Turnstile invalide | 403 | « Spam detection failed. Please try again. » | Aucun email envoyé |
| Validation payload | 400 | Erreurs de champ | Aucun email envoyé |
| Échec d'envoi | 502 | « Sending failed. Please try again in a moment… » | Log erreur |
| Un seul email échoue | 200 OK | Succès | Log erreur, l'autre email est envoyé |

## Fichiers modifiés

| Fichier | Description |
|---|---|
| `wrangler.jsonc` | Bindings `send_email` + `PUBLIC_TURNSTILE_SITE_KEY` |
| `src/lib/email.ts` | Envoi via bindings (remplace l'API REST) |
| `src/pages/api/contact.ts` | Vérification Turnstile (`cf-turnstile-response`) + honeypot |
| `src/components/ContactForm.astro` | Widget Turnstile + script + lecture du champ auto |
| `.dev.vars` | `TURNSTILE_SECRET_KEY` (clé de test locale) |
| `.env.example` | Documentation des variables publiques et secrets |
| `worker-configuration.d.ts` | Types TypeScript (généré par `wrangler types`) |

## Migration depuis l'API REST

Avant :
- Utilisation de `CLOUDFLARE_ACCOUNT_ID` + `CLOUDFLARE_EMAIL_TOKEN`
- Appels HTTP vers `https://api.cloudflare.com/client/v4/accounts/{id}/email/sending/send`

Après :
- Bindings `send_email` natifs de Cloudflare Workers
- Pas de gestion de token, d'URL ou de timeout
- Meilleures performances (pas de requête HTTP externe)
- Types TypeScript générés automatiquement

## Checklist de mise en production

### Email Service
- [ ] Domaine `emenella.fr` onboardé dans Email Service
- [ ] Adresse `noreply@emenella.fr` configurée comme sender autorisé
- [ ] Plan Workers Paid activé
- [ ] Bindings `NOTIFY_ME` et `EMAIL` configurés dans `wrangler.jsonc`

### Turnstile
- [ ] Site Turnstile créé (mode « Managed »)
- [ ] Domaines `emenella.fr` et `www.emenella.fr` ajoutés
- [ ] Site key copiée dans `wrangler.jsonc` (`PUBLIC_TURNSTILE_SITE_KEY`)
- [ ] Secret key définie avec `wrangler secret put TURNSTILE_SECRET_KEY`

### Validation
- [ ] Types régénérés (`wrangler types`)
- [ ] Build validé (`pnpm build`)
- [ ] Test d'envoi réel effectué (avec `--remote` ou en prod)
- [ ] Test Turnstile : formulaire soumis sans compléter → erreur 400
- [ ] Test honeypot : champ `website` rempli → 200 OK silencieux

## Commandes utiles

```bash
# Définir le secret Turnstile en production
wrangler secret put TURNSTILE_SECRET_KEY

# Régénérer les types TypeScript
pnpm dlx wrangler types

# Test local avec bindings distants
pnpm dev -- --remote

# Build production
pnpm build

# Déploiement
git push  # → GitHub Actions deploy
```

## Ressources

- [Cloudflare Email Service — Workers API](https://developers.cloudflare.com/email-service/api/send-emails/workers-api/)
- [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/)
- [Turnstile — Test keys](https://developers.cloudflare.com/turnstile/get-started/test-keys/)
- [Turnstile — Siteverify API](https://developers.cloudflare.com/turnstile/troubleshooting/api/#siteverify-endpoint)
