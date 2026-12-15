# Configuration des variables d'environnement

Ce document explique comment configurer les variables d'environnement pour l'envoi d'emails via Cloudflare Email Service.

---

## 1. Prérequis

Avant de configurer les variables, vous devez avoir :

1. ✅ Un compte Cloudflare avec le domaine `emenella.fr` configuré
2. ✅ Le service **Cloudflare Email Sending** activé pour votre domaine
3. ✅ Un plan **Workers Paid** actif (requis pour envoyer vers des adresses non vérifiées)

---

## 2. Récupérer l'Account ID Cloudflare

1. Connectez-vous au [dashboard Cloudflare](https://dash.cloudflare.com/)
2. Cliquez sur **Account settings** (en haut à droite, icône profil)
3. Dans la section **Account details**, copiez l'**Account ID** (32 caractères hexadécimaux)

Exemple : `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6`

---

## 3. Créer le token API Email Sending

1. Allez sur [My Profile → API Tokens](https://dash.cloudflare.com/profile/api-tokens)
2. Cliquez sur **Create token**
3. Choisissez **Create custom token**
4. Configuration :
   - **Name** : `emenella-email-sending`
   - **Permissions** :
     - `Account` → `Email Sending` → `Edit` (ou « Email Sending Write »)
   - **Account** : sélectionnez votre compte `emenella.fr`
   - **TTL** : `No expiration` (ou une durée limitée)
5. Cliquez sur **Continue to summary** puis **Create token**
6. **Copiez immédiatement le token** (il ne sera plus affiché ensuite)

Exemple de token : `VJh7X9kL2mN4pQ6rS8tU0vW1xY3zA5bC7dE9fG`

---

## 4. Configuration locale (développement)

### 4.1 Créer le fichier `.env`

À la racine du projet, copiez `.env.example` en `.env` :

```bash
cp .env.example .env
```

### 4.2 Remplir les valeurs

Éditez `.env` et ajoutez vos valeurs :

```bash
# Cloudflare Email Service
CLOUDFLARE_ACCOUNT_ID=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
CLOUDFLARE_EMAIL_TOKEN=VJh7X9kL2mN4pQ6rS8tU0vW1xY3zA5bC7dE9fG
EMAIL_FROM=contact@emenella.fr
CF_API_BASE_URL=https://api.cloudflare.com/client/v4
```

### 4.3 Tester en local

Lancez le serveur de développement :

```bash
pnpm dev
```

Remplissez le formulaire de contact. Les emails seront envoyés vers l'API réelle de Cloudflare.

---

## 5. Configuration production (Cloudflare Pages)

### 5.1 Variables d'environnement dans le dashboard

1. Allez sur [Cloudflare Pages](https://dash.cloudflare.com/?to=/:account/pages)
2. Sélectionnez votre projet `LandingPage-Emenella`
3. Cliquez sur **Settings** → **Environment variables**
4. Cliquez sur **Add environment variable**

Ajoutez les variables suivantes :

| Variable | Valeur | Environment |
|---|---|---|
| `CLOUDFLARE_ACCOUNT_ID` | Votre Account ID | `production` |
| `CLOUDFLARE_EMAIL_TOKEN` | Votre token API (secret) | `production` |
| `EMAIL_FROM` | `contact@emenella.fr` | `production` |
| `CF_API_BASE_URL` | `https://api.cloudflare.com/client/v4` | `production` |

### 5.2 Marquer le token comme secret

Pour `CLOUDFLARE_EMAIL_TOKEN` :

1. Cliquez sur la variable dans la liste
2. Activez l'option **Encrypt** (ou « Secret »)
3. Sauvegardez

### 5.3 Redéployer

Après avoir ajouté les variables, déclenchez un nouveau déploiement :

```bash
# Option 1 : push Git (automatique via CI/CD)
git add .
git commit -m "chore: update env vars"
git push

# Option 2 : déploiement manuel via dashboard
# Dashboard Cloudflare Pages → Deployments → Retry deployment
```

---

## 6. Vérification

### 6.1 Test en production

1. Ouvrez votre site en production (`https://emenella.fr`)
2. Remplissez le formulaire de contact avec une adresse email valide
3. Vérifiez :
   - ✅ L'email de notification arrive sur `contact@emenella.fr`
   - ✅ L'email de confirmation arrive sur l'adresse du client

### 6.2 Logs Cloudflare

En cas d'erreur, consultez les logs :

1. Dashboard Cloudflare → Workers & Pages → Votre projet
2. Onglet **Deployments** → cliquez sur le déploiement actif
3. Onglet **Logs** (ou **Functions logs**)

Recherchez les messages :
- `[contact] email send failed` — échec d'envoi
- `[email] admin email failed` — échec email admin
- `[email] client confirmation email failed` — échec email client

---

## 7. Dépannage

### Erreur : `CLOUDFLARE_ACCOUNT_ID / CLOUDFLARE_EMAIL_TOKEN missing`

**Cause** : Les variables ne sont pas définies.

**Solution** : Vérifiez que les variables sont bien configurées dans le dashboard Cloudflare Pages (section **Environment variables**).

---

### Erreur : `Cloudflare Email Service error 401`

**Cause** : Le token API est invalide ou expiré.

**Solution** :
1. Vérifiez que le token est correctement copié (pas d'espace en trop)
2. Vérifiez que le token a la permission `Email Sending Write`
3. Si besoin, régénérez un nouveau token

---

### Erreur : `Cloudflare Email Service error 403`

**Cause** : Le domaine n'est pas on-boarded dans Email Sending, ou le plan est insuffisant.

**Solution** :
1. Dashboard Cloudflare → Email → Email Sending
2. Vérifiez que `emenella.fr` est listé et vérifié
3. Vérifiez que le plan **Workers Paid** est actif

---

### Erreur : `Cloudflare Email Service error 429`

**Cause** : Rate limiting (trop d'emails envoyés en peu de temps).

**Solution** : Attendez quelques minutes et réessayez. Pour la production, contactez Cloudflare pour augmenter le quota si nécessaire.

---

### Erreur : `timeout after 10s`

**Cause** : L'API Cloudflare met trop de temps à répondre.

**Solution** :
1. Vérifiez votre connexion réseau
2. Si l'erreur persiste, Cloudflare peut avoir un incident
3. Augmentez le timeout dans `src/lib/email.ts` (ligne 26)

---

## 8. Sécurité

### Bonnes pratiques

- ✅ **Ne jamais committer** `.env` dans Git (il est dans `.gitignore`)
- ✅ Utiliser un token API **dédié** (pas le token de déploiement CI)
- ✅ Donner uniquement la permission `Email Sending Write` (pas d'accès complet)
- ✅ Régénérer le token tous les 6-12 mois
- ✅ En production, marquer `CLOUDFLARE_EMAIL_TOKEN` comme **secret chiffré**

### Ce qui est protégé

| Variable | Sensible | Exposition |
|---|---|---|
| `CLOUDFLARE_ACCOUNT_ID` | Non | Public (identifiant de compte) |
| `CLOUDFLARE_EMAIL_TOKEN` | **Oui** | Secret (ne pas exposer côté client) |
| `EMAIL_FROM` | Non | Public |
| `CF_API_BASE_URL` | Non | Public |

---

## 9. Référence

- [Cloudflare Email Service — Documentation](https://developers.cloudflare.com/email-service/)
- [API REST — Send emails](https://developers.cloudflare.com/api/operations/email-sending-send-email)
- [Gérer les tokens API](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/)
- [Variables d'environnement Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/environment-variables/)
