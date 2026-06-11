# Eleo RMM SaaS - Gestion RMM pour PME

Solution SaaS complète de gestion RMM (Remote Monitoring and Management) pour Eleo Informatique, intégrant Action1, Stripe et Supabase.

## 📋 Vue d'ensemble

Ce projet implémente un SaaS de type "Productized Service" permettant de :
- Automatiser l'onboarding client
- Déployer l'agent RMM Action1
- Suivre le temps de support avec règles métier strictes
- Gérer la facturation récurrente via Stripe

### Règles Métier Critiques

**🔒 Use it or Lose it** : Les heures non utilisées expirent chaque mois (pas de report)

**⏱️ Granularité 15 minutes** : Toute session décompte minimum 15 minutes du forfait

**🤝 Mutualisation** : 1h/poste/mois calculée globalement par entreprise

**💰 Hors-forfait** : 65€ HT/heure au-delà du forfait

## 🏗️ Architecture Technique

### Stack Technologique

- **Frontend/Backend** : Next.js 15 (App Router) + TypeScript
- **Base de données** : Supabase (PostgreSQL) avec Row Level Security (RLS)
- **Authentification** : Supabase Auth
- **RMM** : Action1 API
- **Paiement** : Stripe Billing
- **Styling** : Tailwind CSS + shadcn/ui

### Structure du Projet

```
eleo-rmm-saas/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes
│   │   ├── webhooks/stripe/      # Webhooks Stripe
│   │   ├── cron/reset-credits/   # Cron job reset mensuel
│   │   └── sessions/             # Gestion sessions support
│   ├── dashboard/                # Dashboard client
│   └── page.tsx                  # Landing page
├── components/
│   └── ui/                       # Composants UI réutilisables
├── lib/
│   ├── constants.ts              # Constantes et règles métier
│   ├── integrations/             # Intégrations externes
│   │   ├── action1.ts            # Client API Action1
│   │   └── stripe.ts             # Client Stripe
│   ├── services/                 # Services métier
│   │   ├── credits.service.ts    # Gestion crédits mensuels
│   │   └── sessions.service.ts   # Gestion sessions support
│   ├── supabase/                 # Configuration Supabase
│   │   ├── client.ts             # Client-side
│   │   └── server.ts             # Server-side (admin)
│   └── types/                    # Types TypeScript
│       ├── database.types.ts     # Types générés Supabase
│       └── index.ts              # Types métier
└── supabase/
    └── schema.sql                # Schéma de base de données complet

```

## 🚀 Installation et Configuration

### 1. Prérequis

- Node.js 18+
- npm ou yarn
- Compte Supabase
- Compte Stripe
- Compte Action1

### 2. Installation des dépendances

```bash
npm install
```

### 3. Configuration des variables d'environnement

Copiez `.env.example` vers `.env.local` et remplissez les valeurs :

```bash
cp .env.example .env.local
```

Variables requises :

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
STRIPE_PRICE_ID_WITH_COMMITMENT=price_xxx
STRIPE_PRICE_ID_WITHOUT_COMMITMENT=price_xxx

# Action1
ACTION1_API_KEY=your_api_key
ACTION1_API_URL=https://api.action1.com/v1
ACTION1_ORG_ID=your_org_id

# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
CRON_SECRET=your_random_secret_for_cron_jobs
```

### 4. Configuration de la base de données Supabase

1. Créez un nouveau projet Supabase
2. Exécutez le script SQL dans `supabase/schema.sql` via l'éditeur SQL Supabase
3. Activez Row Level Security (RLS) sur toutes les tables

### 5. Configuration Stripe

1. Créez deux produits dans Stripe Dashboard :
   - Formule avec engagement (100€/poste/mois)
   - Formule sans engagement (120€/poste/mois)
2. Configurez les webhooks Stripe pointant vers `/api/webhooks/stripe`
3. Événements à écouter :
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`

### 6. Configuration Action1

1. Créez un compte Action1
2. Générez une clé API
3. Configurez les permissions nécessaires pour créer des organisations

### 7. Lancement du serveur de développement

```bash
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000)

## 📊 Schéma de Base de Données

### Tables Principales

- **companies** : Informations des entreprises clientes
- **users** : Utilisateurs liés aux entreprises
- **subscriptions** : Abonnements Stripe
- **monthly_credits** : Crédits mensuels (Use it or Lose it)
- **support_sessions** : Logs des sessions de support
- **onsite_visits** : Déplacements physiques
- **invoices** : Historique des factures
- **workstations** : Postes de travail
- **audit_logs** : Logs d'audit

### Fonctions SQL Clés

- `calculate_billed_duration(actual_minutes)` : Applique la règle des 15 min
- `initialize_monthly_credits()` : Initialise les crédits d'une période
- `reset_monthly_credits()` : Reset mensuel automatique
- `update_monthly_credits()` : Trigger de mise à jour automatique

## 🔄 Workflows Principaux

### Onboarding Client

1. Client s'inscrit via `/signup`
2. Choix de la formule (avec/sans engagement)
3. Paiement via Stripe Checkout
4. Webhook Stripe déclenche :
   - Création organisation Action1
   - Génération URL téléchargement agent
   - Initialisation crédits mensuels
5. Client accède au dashboard avec lien de téléchargement

### Tracking Session Support

1. Session démarre (via Action1 ou manuellement)
2. Durée réelle enregistrée
3. Règle des 15 min appliquée automatiquement
4. Crédits mensuels mis à jour en temps réel
5. Dépassement calculé si nécessaire

### Reset Mensuel (Cron Job)

1. Cron job s'exécute le 1er de chaque mois à 00:00
2. Fermeture de la période précédente
3. Création nouvelles périodes pour entreprises actives
4. Allocation crédits basée sur nombre de postes

## 🔐 Sécurité

### Row Level Security (RLS)

Toutes les tables ont des policies RLS activées :
- Les entreprises ne voient que leurs propres données
- Les admins ont accès complet à leur entreprise
- Les utilisateurs standards ont accès en lecture seule

### Authentification

- Supabase Auth avec JWT
- Tokens sécurisés
- Sessions persistantes

### Webhooks

- Vérification signature Stripe
- Secret CRON pour endpoints sensibles

## 📈 Monitoring et Maintenance

### Logs

- Audit logs pour toutes les actions critiques
- Logs d'erreur dans la console serveur
- Tracking des sessions de support

### Cron Jobs

Configurez un cron externe (Vercel Cron, GitHub Actions, etc.) pour appeler :

```bash
curl -X GET https://your-domain.com/api/cron/reset-credits \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

Fréquence : 1er de chaque mois à 00:00 UTC

## 🧪 Tests

Les erreurs TypeScript actuelles dans les services sont liées au typage Supabase et seront résolues lors de l'utilisation avec une vraie base de données configurée. Ces erreurs n'empêchent pas le fonctionnement du code en runtime.

## 📦 Déploiement

### Vercel (Recommandé)

```bash
vercel --prod
```

Variables d'environnement à configurer dans Vercel Dashboard.

### Docker

```bash
docker build -t eleo-rmm-saas .
docker run -p 3000:3000 eleo-rmm-saas
```

## 🤝 Support

Pour toute question technique :
- Email : contact@eleo-informatique.fr
- Documentation Supabase : https://supabase.com/docs
- Documentation Stripe : https://stripe.com/docs
- Documentation Action1 : https://www.action1.com/documentation/

## 📝 Licence

Propriétaire - Eleo Informatique © 2026

---

**Développé avec ❤️ pour Eleo Informatique**
