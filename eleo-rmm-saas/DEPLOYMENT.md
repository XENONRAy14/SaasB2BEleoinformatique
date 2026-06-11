# Guide de Déploiement - Eleo RMM SaaS

Ce guide détaille les étapes complètes pour déployer le SaaS RMM en production.

## 📋 Checklist Pré-Déploiement

- [ ] Compte Supabase créé et projet configuré
- [ ] Compte Stripe en mode production
- [ ] Compte Action1 avec API key
- [ ] Domaine configuré (DNS)
- [ ] Variables d'environnement préparées
- [ ] Base de données initialisée

## 🗄️ Configuration Supabase

### 1. Créer le Projet

1. Allez sur [supabase.com](https://supabase.com)
2. Créez un nouveau projet
3. Choisissez une région proche de vos utilisateurs (EU West recommandé)
4. Notez les credentials :
   - Project URL
   - Anon Key
   - Service Role Key

### 2. Exécuter le Schéma SQL

1. Dans le dashboard Supabase, allez dans **SQL Editor**
2. Créez une nouvelle query
3. Copiez-collez le contenu de `supabase/schema.sql`
4. Exécutez le script
5. Vérifiez que toutes les tables sont créées

### 3. Vérifier RLS

1. Allez dans **Authentication** > **Policies**
2. Vérifiez que toutes les tables ont RLS activé
3. Testez les policies avec un utilisateur test

### 4. Configurer l'Authentification

1. **Authentication** > **Providers**
2. Activez Email/Password
3. Configurez les templates d'emails
4. Ajoutez votre domaine dans **URL Configuration**

## 💳 Configuration Stripe

### 1. Mode Production

1. Passez en mode **Production** dans Stripe Dashboard
2. Récupérez les clés API production

### 2. Créer les Produits

**Produit 1 : Formule avec Engagement**
- Prix : 100€ HT / mois
- Facturation : Récurrente mensuelle
- Metadata : `type=with_commitment`

**Produit 2 : Formule sans Engagement**
- Prix : 120€ HT / mois
- Facturation : Récurrente mensuelle
- Metadata : `type=without_commitment`

### 3. Configurer les Webhooks

1. **Developers** > **Webhooks**
2. Ajoutez un endpoint : `https://votre-domaine.com/api/webhooks/stripe`
3. Sélectionnez les événements :
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`
4. Copiez le **Webhook Secret**

### 4. Configurer les Emails

1. **Settings** > **Emails**
2. Personnalisez les templates d'emails
3. Configurez votre domaine pour les emails

## 🔧 Configuration Action1

### 1. Créer un Compte Organisation

1. Inscrivez-vous sur [action1.com](https://www.action1.com)
2. Créez votre organisation principale

### 2. Générer une API Key

1. **Settings** > **API Keys**
2. Créez une nouvelle clé avec permissions :
   - Create Organizations
   - Manage Devices
   - View Sessions
3. Notez la clé API

### 3. Tester l'API

```bash
curl -X GET https://api.action1.com/v1/organizations \
  -H "Authorization: Bearer YOUR_API_KEY"
```

## 🚀 Déploiement Vercel

### 1. Installation Vercel CLI

```bash
npm install -g vercel
```

### 2. Login

```bash
vercel login
```

### 3. Configuration du Projet

```bash
cd eleo-rmm-saas
vercel
```

Suivez les instructions :
- Link to existing project? **No**
- Project name: **eleo-rmm-saas**
- Directory: **./** (racine)
- Override settings? **No**

### 4. Variables d'Environnement

Dans Vercel Dashboard > Settings > Environment Variables, ajoutez :

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
SUPABASE_SERVICE_ROLE_KEY=eyJxxx...

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxx
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
STRIPE_PRICE_ID_WITH_COMMITMENT=price_xxx
STRIPE_PRICE_ID_WITHOUT_COMMITMENT=price_xxx

# Action1
ACTION1_API_KEY=xxx
ACTION1_API_URL=https://api.action1.com/v1
ACTION1_ORG_ID=xxx

# Application
NEXT_PUBLIC_APP_URL=https://votre-domaine.com
CRON_SECRET=xxx_secret_aleatoire_xxx
NODE_ENV=production

# Tarifs
HOURLY_RATE_OVERAGE=6500
ZONE_1_RATE=5000
ZONE_2_RATE=7500
ZONE_3_RATE=9500
```

### 5. Déployer en Production

```bash
vercel --prod
```

### 6. Configurer le Domaine

1. Dans Vercel Dashboard > **Domains**
2. Ajoutez votre domaine personnalisé
3. Configurez les DNS selon les instructions

## ⏰ Configuration Cron Jobs

### Option 1 : Vercel Cron (Recommandé)

Créez `vercel.json` :

```json
{
  "crons": [
    {
      "path": "/api/cron/reset-credits",
      "schedule": "0 0 1 * *"
    }
  ]
}
```

### Option 2 : GitHub Actions

Créez `.github/workflows/cron.yml` :

```yaml
name: Monthly Credit Reset
on:
  schedule:
    - cron: '0 0 1 * *'
  workflow_dispatch:

jobs:
  reset-credits:
    runs-on: ubuntu-latest
    steps:
      - name: Call Reset Endpoint
        run: |
          curl -X GET https://votre-domaine.com/api/cron/reset-credits \
            -H "Authorization: Bearer ${{ secrets.CRON_SECRET }}"
```

### Option 3 : Service Externe

Utilisez un service comme [cron-job.org](https://cron-job.org) :
- URL : `https://votre-domaine.com/api/cron/reset-credits`
- Header : `Authorization: Bearer YOUR_CRON_SECRET`
- Schedule : `0 0 1 * *` (1er de chaque mois à minuit)

## 🔍 Tests Post-Déploiement

### 1. Test Landing Page

```bash
curl https://votre-domaine.com
```

Vérifiez que la page s'affiche correctement.

### 2. Test Webhook Stripe

1. Dans Stripe Dashboard > **Webhooks**
2. Cliquez sur votre webhook
3. Envoyez un événement test
4. Vérifiez les logs dans Vercel

### 3. Test Authentification

1. Créez un compte test
2. Vérifiez l'email de confirmation
3. Connectez-vous au dashboard

### 4. Test Création Organisation Action1

Testez via l'API :

```bash
curl -X POST https://votre-domaine.com/api/organizations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "Test Company",
    "email": "test@example.com"
  }'
```

## 📊 Monitoring

### Vercel Analytics

Activez dans Vercel Dashboard > **Analytics**

### Supabase Monitoring

1. **Database** > **Logs** : Surveillez les requêtes
2. **Auth** > **Users** : Suivez les inscriptions
3. **API** > **Logs** : Vérifiez les appels API

### Stripe Dashboard

1. **Payments** : Suivez les paiements
2. **Subscriptions** : Gérez les abonnements
3. **Webhooks** : Vérifiez les événements

## 🔒 Sécurité Production

### 1. Secrets

- Utilisez des secrets forts (32+ caractères)
- Ne commitez JAMAIS les secrets
- Rotez les clés API régulièrement

### 2. HTTPS

- Forcez HTTPS (automatique avec Vercel)
- Configurez HSTS headers

### 3. Rate Limiting

Ajoutez dans `middleware.ts` :

```typescript
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '10 s'),
})
```

### 4. CORS

Configurez les origines autorisées dans `next.config.js`

## 🆘 Troubleshooting

### Erreur : "Webhook signature verification failed"

- Vérifiez que `STRIPE_WEBHOOK_SECRET` est correct
- Assurez-vous d'utiliser le secret du webhook production

### Erreur : "Supabase connection failed"

- Vérifiez les URLs et clés API
- Testez la connexion depuis Supabase Dashboard

### Erreur : "Action1 API unauthorized"

- Vérifiez la clé API
- Assurez-vous que les permissions sont correctes

### Sessions non trackées

- Vérifiez les webhooks Action1
- Consultez les logs dans Vercel

## 📝 Checklist Post-Déploiement

- [ ] Landing page accessible
- [ ] Inscription fonctionnelle
- [ ] Paiement Stripe opérationnel
- [ ] Webhooks Stripe configurés et testés
- [ ] Création organisation Action1 fonctionnelle
- [ ] Dashboard accessible
- [ ] Cron job configuré
- [ ] Monitoring activé
- [ ] Backup base de données configuré
- [ ] Documentation à jour

## 🔄 Mises à Jour

Pour déployer une mise à jour :

```bash
git push origin main
```

Vercel déploiera automatiquement.

Pour un rollback :

```bash
vercel rollback
```

## 📞 Support

En cas de problème :
1. Consultez les logs Vercel
2. Vérifiez les logs Supabase
3. Contactez le support si nécessaire

---

**Déploiement réussi ! 🎉**
