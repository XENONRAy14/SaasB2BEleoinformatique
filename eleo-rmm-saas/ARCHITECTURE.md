# Architecture Technique - Eleo RMM SaaS

## 🏗️ Vue d'Ensemble

Le système est conçu comme un SaaS B2B multi-tenant avec séparation stricte des données par entreprise via Row Level Security (RLS).

## 📐 Diagramme d'Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT BROWSER                        │
│                     (Next.js Frontend)                       │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                    NEXT.JS APP ROUTER                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Pages      │  │  API Routes  │  │  Middleware  │     │
│  │  (SSR/SSG)   │  │  (Backend)   │  │    (Auth)    │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└────────┬────────────────┬────────────────┬─────────────────┘
         │                │                │
         ▼                ▼                ▼
┌────────────────┐ ┌────────────────┐ ┌────────────────┐
│   SUPABASE     │ │     STRIPE     │ │    ACTION1     │
│  (PostgreSQL)  │ │   (Billing)    │ │     (RMM)      │
│   + Auth       │ │                │ │                │
└────────────────┘ └────────────────┘ └────────────────┘
```

## 🔄 Flux de Données Principaux

### 1. Onboarding Client

```
User Registration
       │
       ▼
Supabase Auth (Create User)
       │
       ▼
Create Company Record
       │
       ▼
Stripe Checkout Session
       │
       ▼
Payment Successful (Webhook)
       │
       ├─► Create Action1 Organization
       │
       ├─► Initialize Monthly Credits
       │
       └─► Update Subscription Status
```

### 2. Session de Support

```
Support Session Start (Action1 or Manual)
       │
       ▼
Record Session (actual_duration)
       │
       ▼
Apply 15-min Rule (billed_duration)
       │
       ▼
Update Monthly Credits (Trigger)
       │
       ├─► Calculate Used Minutes
       │
       ├─► Calculate Remaining Minutes
       │
       └─► Calculate Overage (if any)
```

### 3. Reset Mensuel

```
Cron Job (1st of month, 00:00)
       │
       ▼
Close Previous Period
       │
       ▼
For Each Active Subscription
       │
       ├─► Get Workstation Count
       │
       ├─► Calculate Allocated Minutes
       │
       └─► Create New Period Record
```

## 🗄️ Modèle de Données

### Relations Principales

```
companies (1) ──────── (N) users
    │
    ├── (1) ──────── (N) subscriptions
    │
    ├── (1) ──────── (N) monthly_credits
    │
    ├── (1) ──────── (N) support_sessions
    │
    ├── (1) ──────── (N) onsite_visits
    │
    ├── (1) ──────── (N) invoices
    │
    └── (1) ──────── (N) workstations
```

### Cascade et Contraintes

- **ON DELETE CASCADE** : users, subscriptions, sessions
- **UNIQUE** : email, stripe_subscription_id, action1_org_id
- **CHECK** : workstations_count > 0, zone IN (1,2,3)

## 🔐 Sécurité Multi-Tenant

### Row Level Security (RLS)

Chaque table utilise des policies basées sur `company_id` :

```sql
-- Exemple : Users ne voient que leur entreprise
CREATE POLICY "Users can view their own company"
    ON companies FOR SELECT
    USING (id IN (
        SELECT company_id FROM users WHERE id = auth.uid()
    ));
```

### Isolation des Données

1. **Niveau Application** : Vérification `company_id` dans les services
2. **Niveau Base de Données** : RLS policies automatiques
3. **Niveau API** : Middleware d'authentification

## ⚡ Performance

### Indexation

Tous les champs fréquemment requêtés sont indexés :
- `company_id` sur toutes les tables
- `email` sur users et companies
- `stripe_subscription_id`, `action1_org_id`
- `billing_period` sur sessions et credits

### Optimisations

1. **Triggers SQL** : Mise à jour automatique des crédits
2. **Fonctions SQL** : Calculs côté base de données
3. **Caching** : Next.js ISR pour pages statiques
4. **Edge Functions** : Déploiement proche des utilisateurs

## 🔄 Intégrations Externes

### Stripe

**Webhooks entrants** :
- `checkout.session.completed` → Active subscription
- `customer.subscription.updated` → Update status
- `invoice.paid` → Record payment
- `invoice.payment_failed` → Mark past_due

**API sortantes** :
- Create Customer
- Create Subscription
- Create Invoice Items (overage)
- Cancel Subscription

### Action1

**API sortantes** :
- Create Organization
- Get Agent Download URL
- List Devices
- List Sessions

**Webhooks entrants** (à implémenter) :
- Session Started
- Session Ended
- Device Connected

### Supabase

**Auth** :
- Email/Password
- JWT Tokens
- Session Management

**Database** :
- PostgreSQL avec RLS
- Real-time subscriptions
- Triggers et Functions

## 📊 Règles Métier Implémentées

### 1. Use it or Lose it

```typescript
// Cron mensuel
async function resetMonthlyCredits() {
  // Fermer période précédente
  await closeMonthlyPeriod(lastMonth)
  
  // Créer nouvelles périodes
  for (subscription of activeSubscriptions) {
    await initializeMonthlyCredits(
      subscription.company_id,
      currentPeriod,
      subscription.workstations_count
    )
  }
}
```

### 2. Règle des 15 Minutes

```typescript
function calculateBilledDuration(actualMinutes: number): number {
  return Math.ceil(actualMinutes / 15) * 15
}

// Exemples :
// 3 min → 15 min
// 17 min → 30 min
// 45 min → 45 min
```

### 3. Mutualisation

```sql
-- Allocation : workstations_count * 60 minutes
total_minutes_allocated = workstations_count * 60

-- Exemple : 10 postes = 600 minutes (10 heures)
-- Utilisables par n'importe quel poste de l'entreprise
```

### 4. Hors-Forfait

```typescript
// Calcul automatique via trigger
const overageMinutes = Math.max(0, minutesUsed - minutesAllocated)
const overageAmount = Math.round((overageMinutes / 60) * 6500) // 65€/h

// Facturé sur prochaine invoice Stripe
```

## 🔧 Services et Responsabilités

### Credits Service

- `getMonthlyCredits()` : Récupère crédits période
- `initializeMonthlyCredits()` : Initialise nouvelle période
- `updateMonthlyCreditsUsage()` : Recalcule après session
- `resetMonthlyCredits()` : Reset mensuel
- `closeMonthlyPeriod()` : Ferme période

### Sessions Service

- `createSupportSession()` : Enregistre session
- `getSupportSession()` : Récupère session
- `getCompanySessions()` : Liste sessions entreprise
- `updateSupportSession()` : Modifie session
- `deleteSupportSession()` : Supprime session

### Action1 Client

- `createOrganization()` : Crée org Action1
- `getAgentDownloadUrl()` : URL téléchargement
- `listDevices()` : Liste appareils
- `listSessions()` : Liste sessions support

### Stripe Client

- `createCustomer()` : Crée client Stripe
- `createSubscription()` : Crée abonnement
- `createInvoiceItem()` : Ajoute ligne facture
- `cancelSubscription()` : Annule abonnement

## 🚦 Gestion des Erreurs

### Stratégie

1. **Validation** : Zod schemas pour inputs
2. **Try-Catch** : Tous les appels externes
3. **Logging** : Console + Audit logs
4. **Rollback** : Transactions SQL si nécessaire

### Codes d'Erreur

- `400` : Bad Request (validation)
- `401` : Unauthorized (auth)
- `403` : Forbidden (RLS)
- `404` : Not Found
- `500` : Internal Server Error

## 📈 Scalabilité

### Horizontal

- Next.js déployé sur Vercel Edge
- Supabase auto-scaling
- Stripe gère la charge

### Vertical

- Indexes optimisés
- Queries efficaces
- Caching agressif

### Limites Actuelles

- **Supabase Free** : 500 MB, 2 GB bandwidth
- **Stripe** : Pas de limite pratique
- **Action1** : Selon plan souscrit

## 🔮 Évolutions Futures

### Phase 2

- [ ] Authentification SSO (SAML)
- [ ] API publique pour intégrations
- [ ] Mobile app (React Native)
- [ ] Webhooks Action1 temps réel

### Phase 3

- [ ] Multi-langue (i18n)
- [ ] Rapports avancés (analytics)
- [ ] Alertes automatiques (email/SMS)
- [ ] Intégration ticketing (Zendesk, etc.)

---

**Architecture validée et prête pour production**
