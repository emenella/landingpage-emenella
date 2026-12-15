# Configuration de l'envoi d'emails — Cloudflare Email Service

## Vue d'ensemble

Le formulaire de contact utilise les **bindings `send_email`** du Cloudflare Email Service pour envoyer :
1. Une notification à `contact@emenella.fr` (avec Reply-To = email du visiteur)
2. Un email de confirmation au visiteur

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
# Anti-spam — Cloudflare Turnstile (clé secrète)
# Générer un site Turnstile dans le dashboard Cloudflare (mode « Managed »)
# Site key publique → dans src/components/ContactForm.astro
TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA
```

## Configuration production (Dashboard Cloudflare)

### Variables d'environnement (Secrets)
Dans le dashboard Cloudflare → Workers & Pages → `landingpage-emenella` → Settings → Variables :

| Variable | Type | Description |
|---|---|---|
| `TURNSTILE_SECRET_KEY` | Secret | Clé secrète Turnstile (anti-spam) |

### Bindings Email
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

## Cloudflare Turnstile (anti-spam)

### Configuration
1. Dashboard Cloudflare → Turnstile → Add site
2. Nom : `emenella.fr - Formulaire contact`
3. Domaines : `emenella.fr`, `www.emenella.fr`
4. Mode : **Managed** (recommandé — le moins intrusif)

### Clés
- **Site key** (publique) : `0x4AAAAAAAS3jGp8J9gKxVZP` → dans `src/components/ContactForm.astro`
- **Secret key** (privée) : à définir dans `.dev.vars` (local) et dashboard (prod)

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

- **Honeypot** : si le champ caché `website` est rempli → rejet silencieux (log + 200 OK)
- **Turnstile invalide** : erreur 403 avec message « Spam detection failed »
- **Échec d'envoi** : erreur 502 avec message invitant à contacter `contact@emenella.fr`
- **Un seul email échoue** : log d'erreur mais l'utilisateur reçoit un succès (l'autre email est envoyé)

## Fichiers modifiés

| Fichier | Description |
|---|---|
| `wrangler.jsonc` | Bindings `send_email` + variable `EMAIL_FROM` |
| `src/lib/email.ts` | Envoi via bindings (remplace l'API REST) |
| `src/pages/api/contact.ts` | Validation Turnstile + accès à `env` |
| `src/components/ContactForm.astro` | Widget Turnstile + callback |
| `.dev.vars` | `TURNSTILE_SECRET_KEY` (local) |
| `.env.example` | Documentation des variables |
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

- [ ] Domaine `emenella.fr` onboardé dans Email Service
- [ ] Adresse `noreply@emenella.fr` configurée comme sender autorisé
- [ ] Plan Workers Paid activé
- [ ] Site Turnstile créé (mode Managed)
- [ ] Secret `TURNSTILE_SECRET_KEY` défini dans le dashboard
- [ ] Bindings `NOTIFY_ME` et `EMAIL` configurés dans `wrangler.jsonc`
- [ ] Test d'envoi réel effectué (avec `--remote` ou en prod)
- [ ] Types régénérés (`wrangler types`)
- [ ] Build validé (`pnpm build`)
