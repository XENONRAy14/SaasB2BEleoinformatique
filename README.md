# Eleo Informatique — SaaS RMM B2B

> Plateforme SaaS de gestion RMM (Remote Monitoring & Management) pour automatiser l'onboarding, la supervision et la facturation au forfait de l'activité B2B d'**Eleo Informatique**.

---

## 🎯 Objectif du SaaS

Créer une **surcouche SaaS** autour de l'agent RMM **Action1**, qui transforme l'infogérance d'Eleo en un véritable produit "Productized Service" :

- Le client B2B s'inscrit en ligne, choisit une formule, paie, et obtient automatiquement :
  - Une **organisation Action1** dédiée
  - Un **lien de téléchargement** unique de l'agent (.msi/.exe) pour ses postes
  - Un **dashboard** où il suit ses heures de support consommées
- Eleo Informatique encaisse mensuellement/annuellement via **Stripe**, et facture automatiquement les **dépassements hors-forfait**.

### Modèle commercial

| Formule | Tarif | Engagement | Paiement |
|---|---|---|---|
| **Avec engagement 24 mois** | 100 € HT / poste / mois | 24 mois | 12 mois payés à la souscription, puis 12 mois 1 an plus tard |
| **Sans engagement** | 120 € HT / poste / mois | aucun | Prélèvement mensuel |
| **Hors-forfait** | 65 € HT / heure entamée | — | Sur la prochaine facture Stripe |
| **Déplacement Zone 1** (centre Marseille) | 50 € | — | À la demande |
| **Déplacement Zone 2** | 75 € | — | À la demande |
| **Déplacement Zone 3** (périphérie) | 95 € | — | À la demande |

### Règles métier (verrous anti-abus)

- **🔒 Use it or Lose it** — Les heures de forfait non consommées **ne sont pas reportées**. Remise à zéro le 1er du mois à 00:00.
- **⏱ Granularité 15 min** — Toute session de support décompte un **minimum de 15 minutes** du forfait, même si la session réelle a duré moins. Une session de 17 min décompte 30 min, une session de 3 min décompte 15 min.
- **🤝 Mutualisation** — 1 heure incluse / poste / mois, calculée à l'échelle **globale de l'entreprise** (10 postes = 10 h pour la boîte, utilisables comme bon lui semble).

---

## 🏗 Stack Technique

| Brique | Techno |
|---|---|
| Frontend & Backend | **Next.js 15** (App Router) + TypeScript |
| Base de données & Auth | **Supabase** (PostgreSQL + RLS) |
| Moteur RMM | **Action1** (API REST) |
| Paiement & facturation | **Stripe Billing** |
| Styling | **Tailwind CSS** + shadcn/ui |
| Hébergement cible | **Vercel** + Vercel Cron |

---

## ✅ Ce qui est déjà fait

- [x] Projet Next.js 15 + TypeScript + Tailwind initialisé
- [x] Schéma SQL complet (`supabase/schema.sql`) — 9 tables avec contraintes
- [x] **Row Level Security (RLS)** activé et policies de base écrites
- [x] Triggers SQL pour mise à jour automatique des compteurs
- [x] Fonctions SQL pour la règle des 15 min et le reset mensuel
- [x] Types TypeScript de la DB générés (`lib/types/database.types.ts`)
- [x] Client **Action1** (`lib/integrations/action1.ts`) — création d'org, devices, sessions
- [x] Client **Stripe** (`lib/integrations/stripe.ts`) — customers, subscriptions, invoices, webhooks
- [x] Service **crédits mensuels** (`lib/services/credits.service.ts`)
- [x] Service **sessions de support** (`lib/services/sessions.service.ts`)
- [x] Webhook Stripe (`app/api/webhooks/stripe/route.ts`) — 6 événements gérés
- [x] Cron de reset mensuel (`app/api/cron/reset-credits/route.ts`)
- [x] **Landing page** complète (hero, features, pricing, CTA, footer)
- [x] **Dashboard** client v1 (stats, jauge d'utilisation, historique sessions)
- [x] Composants UI réutilisables (Button, Card, Input, Badge)
- [x] Documentation : `README.md`, `DEPLOYMENT.md`, `ARCHITECTURE.md`
- [x] `.env.example` avec toutes les variables nécessaires

---

## 🚧 Ce qui reste à faire

### 🔴 Priorité 1 — Indispensable pour MVP

- [ ] **Pages d'authentification** — `/login` et `/signup` (Supabase Auth, email + password)
- [ ] **Tunnel d'inscription complet** :
  - Étape 1 : Infos entreprise (nom, SIRET, adresse, code postal)
  - Étape 2 : Choix formule + nombre de postes
  - Étape 3 : Stripe Checkout
  - Étape 4 : Confirmation + redirection dashboard
- [ ] **Création automatique de l'org Action1** dans le webhook `checkout.session.completed`
- [ ] **Récupération du lien de téléchargement** Action1 et affichage sur le dashboard
- [ ] **Middleware d'authentification** Next.js (`middleware.ts`) pour protéger `/dashboard/*`
- [ ] **Régénérer les types Supabase** une fois la DB déployée (`supabase gen types`) — règle les ~30 erreurs TS actuelles dans les services
- [ ] **Page de déconnexion / gestion de session**
- [ ] Tests manuels end-to-end : inscription → paiement → org Action1 créée → dashboard

### 🟠 Priorité 2 — Important post-MVP

- [ ] **Webhook Action1** entrant (`/api/webhooks/action1`) — pour recevoir les fins de session en temps réel et créer automatiquement les `support_sessions`
- [ ] **Page admin Eleo** (`/admin`) — vue d'ensemble de tous les clients, sessions, dépassements
- [ ] **Création manuelle de session** côté admin (technicien qui saisit son intervention)
- [ ] **Gestion multi-utilisateurs** par entreprise (inviter un collègue, rôles admin/user)
- [ ] **Page facturation client** — historique des factures, téléchargement PDF
- [ ] **Page déplacements** — déclaration et suivi des `onsite_visits`
- [ ] **Emails transactionnels** (bienvenue, facture, alerte forfait à 90 %)
- [ ] **Génération PDF de facture** (react-pdf ou équivalent)
- [ ] **Configuration Vercel Cron** (`vercel.json`) pour le reset mensuel automatique
- [ ] **Validation Zod** sur tous les endpoints API

### 🟢 Priorité 3 — Nice-to-have

- [ ] Tests unitaires (Vitest) sur les fonctions métier critiques (règle 15 min, mutualisation)
- [ ] Tests E2E (Playwright) sur le tunnel d'inscription
- [ ] **Rate limiting** (Upstash) sur les endpoints publics
- [ ] **Monitoring** (Sentry) pour les erreurs runtime
- [ ] **Analytics** (Vercel Analytics ou Plausible)
- [ ] Mode sombre
- [ ] **i18n** (français / anglais)
- [ ] Page de statut public (status.eleo-informatique.fr)
- [ ] App mobile (React Native / Expo)
- [ ] **SSO entreprise** (SAML / Google Workspace)

### ⚙️ Configuration externe à effectuer (one-shot)

- [ ] Créer le **projet Supabase** et exécuter `supabase/schema.sql`
- [ ] Créer les **2 produits Stripe** (avec / sans engagement) et récupérer les `price_id`
- [ ] Configurer le **webhook Stripe** sur `/api/webhooks/stripe`
- [ ] Créer la **clé API Action1** et tester la création d'organisation
- [ ] Configurer le **domaine** sur Vercel (ex: `app.eleo-informatique.fr`)
- [ ] Configurer **Vercel Cron** pour le reset mensuel (1er du mois à 00:00 UTC)
- [ ] Ajouter toutes les **variables d'environnement** dans Vercel

---

## 📁 Structure du projet

```
SaasB2BEleoInformatique/
├── README.md                       ← Ce fichier
├── roadmap_saas_eleo.pdf           ← Cahier des charges original
└── eleo-rmm-saas/                  ← Application Next.js
    ├── app/
    │   ├── page.tsx                ← Landing page
    │   ├── dashboard/page.tsx      ← Dashboard client
    │   └── api/
    │       ├── webhooks/stripe/    ← Webhook Stripe
    │       ├── cron/reset-credits/ ← Cron reset mensuel
    │       └── sessions/           ← API sessions support
    ├── components/ui/              ← Button, Card, Input, Badge
    ├── lib/
    │   ├── constants.ts            ← Tarifs, règles métier
    │   ├── utils.ts
    │   ├── integrations/
    │   │   ├── action1.ts          ← Client API Action1
    │   │   └── stripe.ts           ← Client Stripe
    │   ├── services/
    │   │   ├── credits.service.ts  ← Logique crédits mensuels
    │   │   └── sessions.service.ts ← Logique sessions + règle 15 min
    │   ├── supabase/
    │   │   ├── client.ts           ← Client browser
    │   │   └── server.ts           ← Client admin (service role)
    │   └── types/
    │       ├── database.types.ts   ← Types DB Supabase
    │       └── index.ts            ← Types métier
    ├── supabase/
    │   └── schema.sql              ← Schéma complet (9 tables + RLS + triggers)
    ├── .env.example                ← Template variables d'env
    ├── README.md                   ← Doc technique détaillée
    ├── DEPLOYMENT.md               ← Guide de déploiement Vercel
    └── ARCHITECTURE.md             ← Diagrammes & flux de données
```

---

## 🚀 Démarrage rapide (dev local)

```bash
# 1. Cloner le repo
git clone https://github.com/XENONRAy14/SaasB2BEleoinformatique.git
cd SaasB2BEleoinformatique/eleo-rmm-saas

# 2. Installer les dépendances
npm install

# 3. Configurer les variables d'environnement
cp .env.example .env.local
# → remplir les clés Supabase / Stripe / Action1

# 4. Initialiser la DB Supabase
# → coller le contenu de supabase/schema.sql dans le SQL Editor Supabase

# 5. Lancer le serveur de dev
npm run dev
# → http://localhost:3000
```

---

## 🔐 Variables d'environnement

Voir [`eleo-rmm-saas/.env.example`](./eleo-rmm-saas/.env.example) pour la liste complète. En résumé :

- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `STRIPE_PRICE_ID_WITH_COMMITMENT`, `STRIPE_PRICE_ID_WITHOUT_COMMITMENT`
- `ACTION1_API_KEY`, `ACTION1_API_URL`, `ACTION1_ORG_ID`
- `CRON_SECRET` (pour protéger l'endpoint de reset mensuel)
- `NEXT_PUBLIC_APP_URL`

---

## 📚 Documentation

- 📖 [`eleo-rmm-saas/README.md`](./eleo-rmm-saas/README.md) — Doc technique détaillée
- 🚀 [`eleo-rmm-saas/DEPLOYMENT.md`](./eleo-rmm-saas/DEPLOYMENT.md) — Guide de déploiement Vercel + Supabase + Stripe + Action1
- 🏛 [`eleo-rmm-saas/ARCHITECTURE.md`](./eleo-rmm-saas/ARCHITECTURE.md) — Diagrammes, flux de données, modèle relationnel

---

## 📝 Licence

Projet propriétaire — **Eleo Informatique** © 2026

---

**Maintenu par** : équipe Eleo Informatique
**Repo** : [github.com/XENONRAy14/SaasB2BEleoinformatique](https://github.com/XENONRAy14/SaasB2BEleoinformatique)
