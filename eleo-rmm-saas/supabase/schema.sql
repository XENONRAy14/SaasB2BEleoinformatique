-- =====================================================
-- ELEO INFORMATIQUE - RMM SAAS DATABASE SCHEMA
-- =====================================================
-- Ce schéma implémente toutes les règles métier strictes :
-- 1. Use it or Lose it (pas de report mensuel)
-- 2. Granularité 15 minutes (règle anti-abus)
-- 3. Mutualisation des heures au niveau entreprise
-- 4. Row Level Security (RLS) activé sur toutes les tables
-- =====================================================

-- Extension pour UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- TABLE: companies
-- Stocke les informations des entreprises clientes
-- =====================================================
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(50),
    address TEXT,
    postal_code VARCHAR(10),
    city VARCHAR(100),
    siret VARCHAR(14),
    
    -- Intégration Action1
    action1_org_id VARCHAR(255) UNIQUE,
    action1_download_url TEXT,
    
    -- Métadonnées
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Index pour recherche rapide
    CONSTRAINT companies_email_check CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

CREATE INDEX idx_companies_email ON companies(email);
CREATE INDEX idx_companies_action1_org_id ON companies(action1_org_id);

-- =====================================================
-- TABLE: users
-- Utilisateurs liés aux entreprises (authentification)
-- =====================================================
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL UNIQUE,
    full_name VARCHAR(255),
    role VARCHAR(50) DEFAULT 'user' CHECK (role IN ('admin', 'user')),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_company_id ON users(company_id);
CREATE INDEX idx_users_email ON users(email);

-- =====================================================
-- TABLE: subscriptions
-- Gestion des abonnements Stripe
-- =====================================================
CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    
    -- Détails de l'abonnement
    subscription_type VARCHAR(50) NOT NULL CHECK (subscription_type IN ('with_commitment', 'without_commitment')),
    workstations_count INTEGER NOT NULL CHECK (workstations_count > 0),
    
    -- Prix (en centimes)
    monthly_price_per_workstation INTEGER NOT NULL,
    total_monthly_price INTEGER NOT NULL,
    
    -- Stripe
    stripe_subscription_id VARCHAR(255) UNIQUE,
    stripe_customer_id VARCHAR(255),
    stripe_price_id VARCHAR(255),
    
    -- Statut
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'canceled', 'past_due', 'unpaid', 'trialing')),
    
    -- Dates
    start_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    current_period_start TIMESTAMP WITH TIME ZONE,
    current_period_end TIMESTAMP WITH TIME ZONE,
    cancel_at TIMESTAMP WITH TIME ZONE,
    canceled_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_company_id ON subscriptions(company_id);
CREATE INDEX idx_subscriptions_stripe_subscription_id ON subscriptions(stripe_subscription_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);

-- =====================================================
-- TABLE: monthly_credits
-- Gestion des crédits mensuels (Use it or Lose it)
-- =====================================================
CREATE TABLE monthly_credits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    
    -- Période (année-mois, ex: 2026-06)
    period VARCHAR(7) NOT NULL,
    
    -- Crédits (en minutes)
    total_minutes_allocated INTEGER NOT NULL DEFAULT 0,
    total_minutes_used INTEGER NOT NULL DEFAULT 0,
    total_minutes_remaining INTEGER NOT NULL DEFAULT 0,
    
    -- Hors forfait (en minutes)
    overage_minutes INTEGER NOT NULL DEFAULT 0,
    overage_amount_cents INTEGER NOT NULL DEFAULT 0,
    
    -- Statut
    is_closed BOOLEAN DEFAULT FALSE,
    closed_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Contrainte unique : une seule ligne par entreprise par mois
    UNIQUE(company_id, period)
);

CREATE INDEX idx_monthly_credits_company_period ON monthly_credits(company_id, period);
CREATE INDEX idx_monthly_credits_period ON monthly_credits(period);

-- =====================================================
-- TABLE: support_sessions
-- Logs de toutes les sessions de support
-- =====================================================
CREATE TABLE support_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    
    -- Détails de la session
    workstation_name VARCHAR(255),
    action1_session_id VARCHAR(255),
    
    -- Temps (en minutes)
    actual_duration_minutes INTEGER NOT NULL,
    billed_duration_minutes INTEGER NOT NULL, -- Applique la règle des 15 min
    
    -- Description
    description TEXT,
    technician_name VARCHAR(255),
    
    -- Type
    session_type VARCHAR(50) DEFAULT 'remote' CHECK (session_type IN ('remote', 'onsite')),
    
    -- Période de facturation
    billing_period VARCHAR(7) NOT NULL,
    
    -- Statut
    is_billed BOOLEAN DEFAULT FALSE,
    
    -- Dates
    started_at TIMESTAMP WITH TIME ZONE NOT NULL,
    ended_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_support_sessions_company_id ON support_sessions(company_id);
CREATE INDEX idx_support_sessions_billing_period ON support_sessions(billing_period);
CREATE INDEX idx_support_sessions_action1_session_id ON support_sessions(action1_session_id);
CREATE INDEX idx_support_sessions_started_at ON support_sessions(started_at);

-- =====================================================
-- TABLE: onsite_visits
-- Gestion des déplacements physiques
-- =====================================================
CREATE TABLE onsite_visits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    
    -- Détails du déplacement
    zone INTEGER NOT NULL CHECK (zone IN (1, 2, 3)),
    zone_price_cents INTEGER NOT NULL,
    
    -- Description
    description TEXT,
    technician_name VARCHAR(255),
    
    -- Période de facturation
    billing_period VARCHAR(7) NOT NULL,
    
    -- Statut
    is_billed BOOLEAN DEFAULT FALSE,
    
    -- Dates
    visit_date TIMESTAMP WITH TIME ZONE NOT NULL,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_onsite_visits_company_id ON onsite_visits(company_id);
CREATE INDEX idx_onsite_visits_billing_period ON onsite_visits(billing_period);
CREATE INDEX idx_onsite_visits_visit_date ON onsite_visits(visit_date);

-- =====================================================
-- TABLE: invoices
-- Historique des factures
-- =====================================================
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    
    -- Numéro de facture
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    
    -- Montants (en centimes)
    subscription_amount_cents INTEGER NOT NULL DEFAULT 0,
    overage_amount_cents INTEGER NOT NULL DEFAULT 0,
    onsite_visits_amount_cents INTEGER NOT NULL DEFAULT 0,
    total_amount_cents INTEGER NOT NULL,
    
    -- Stripe
    stripe_invoice_id VARCHAR(255) UNIQUE,
    stripe_payment_intent_id VARCHAR(255),
    
    -- Période facturée
    billing_period VARCHAR(7) NOT NULL,
    
    -- Statut
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'open', 'paid', 'void', 'uncollectible')),
    
    -- Dates
    invoice_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    due_date TIMESTAMP WITH TIME ZONE,
    paid_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_invoices_company_id ON invoices(company_id);
CREATE INDEX idx_invoices_stripe_invoice_id ON invoices(stripe_invoice_id);
CREATE INDEX idx_invoices_billing_period ON invoices(billing_period);
CREATE INDEX idx_invoices_status ON invoices(status);

-- =====================================================
-- TABLE: workstations
-- Suivi des postes de travail
-- =====================================================
CREATE TABLE workstations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    
    -- Détails du poste
    name VARCHAR(255) NOT NULL,
    action1_device_id VARCHAR(255) UNIQUE,
    
    -- Informations système
    os_name VARCHAR(100),
    os_version VARCHAR(100),
    last_seen_at TIMESTAMP WITH TIME ZONE,
    
    -- Statut
    is_active BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_workstations_company_id ON workstations(company_id);
CREATE INDEX idx_workstations_action1_device_id ON workstations(action1_device_id);
CREATE INDEX idx_workstations_is_active ON workstations(is_active);

-- =====================================================
-- TABLE: audit_logs
-- Logs d'audit pour traçabilité
-- =====================================================
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    
    -- Action
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id UUID,
    
    -- Détails
    details JSONB,
    ip_address INET,
    user_agent TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_company_id ON audit_logs(company_id);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- =====================================================
-- FUNCTIONS
-- =====================================================

-- Fonction pour calculer la durée facturée (règle des 15 min)
CREATE OR REPLACE FUNCTION calculate_billed_duration(actual_minutes INTEGER)
RETURNS INTEGER AS $$
BEGIN
    -- Règle : arrondir au multiple de 15 supérieur
    RETURN CEIL(actual_minutes / 15.0) * 15;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Fonction pour obtenir la période actuelle (format YYYY-MM)
CREATE OR REPLACE FUNCTION get_current_period()
RETURNS VARCHAR(7) AS $$
BEGIN
    RETURN TO_CHAR(NOW(), 'YYYY-MM');
END;
$$ LANGUAGE plpgsql STABLE;

-- Fonction pour mettre à jour les crédits mensuels
CREATE OR REPLACE FUNCTION update_monthly_credits()
RETURNS TRIGGER AS $$
DECLARE
    v_period VARCHAR(7);
    v_company_id UUID;
BEGIN
    v_period := NEW.billing_period;
    v_company_id := NEW.company_id;
    
    -- Mettre à jour les minutes utilisées
    UPDATE monthly_credits
    SET 
        total_minutes_used = (
            SELECT COALESCE(SUM(billed_duration_minutes), 0)
            FROM support_sessions
            WHERE company_id = v_company_id
            AND billing_period = v_period
        ),
        updated_at = NOW()
    WHERE company_id = v_company_id
    AND period = v_period;
    
    -- Calculer les minutes restantes et le dépassement
    UPDATE monthly_credits
    SET 
        total_minutes_remaining = GREATEST(0, total_minutes_allocated - total_minutes_used),
        overage_minutes = GREATEST(0, total_minutes_used - total_minutes_allocated),
        updated_at = NOW()
    WHERE company_id = v_company_id
    AND period = v_period;
    
    -- Calculer le montant du dépassement (65€/heure = 6500 centimes/60 minutes)
    UPDATE monthly_credits
    SET 
        overage_amount_cents = ROUND((overage_minutes::DECIMAL / 60) * 6500),
        updated_at = NOW()
    WHERE company_id = v_company_id
    AND period = v_period;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger pour mettre à jour automatiquement les crédits
CREATE TRIGGER trigger_update_monthly_credits
AFTER INSERT OR UPDATE ON support_sessions
FOR EACH ROW
EXECUTE FUNCTION update_monthly_credits();

-- Fonction pour initialiser les crédits mensuels
CREATE OR REPLACE FUNCTION initialize_monthly_credits(
    p_company_id UUID,
    p_period VARCHAR(7),
    p_workstations_count INTEGER
)
RETURNS VOID AS $$
BEGIN
    INSERT INTO monthly_credits (
        company_id,
        period,
        total_minutes_allocated,
        total_minutes_used,
        total_minutes_remaining
    ) VALUES (
        p_company_id,
        p_period,
        p_workstations_count * 60, -- 1 heure par poste = 60 minutes
        0,
        p_workstations_count * 60
    )
    ON CONFLICT (company_id, period) DO UPDATE
    SET 
        total_minutes_allocated = p_workstations_count * 60,
        total_minutes_remaining = p_workstations_count * 60 - monthly_credits.total_minutes_used,
        updated_at = NOW();
END;
$$ LANGUAGE plpgsql;

-- Fonction pour réinitialiser les crédits mensuels (Use it or Lose it)
CREATE OR REPLACE FUNCTION reset_monthly_credits()
RETURNS VOID AS $$
DECLARE
    v_current_period VARCHAR(7);
    v_new_period VARCHAR(7);
    v_company RECORD;
BEGIN
    v_current_period := TO_CHAR(NOW() - INTERVAL '1 month', 'YYYY-MM');
    v_new_period := TO_CHAR(NOW(), 'YYYY-MM');
    
    -- Fermer la période précédente
    UPDATE monthly_credits
    SET 
        is_closed = TRUE,
        closed_at = NOW(),
        updated_at = NOW()
    WHERE period = v_current_period
    AND is_closed = FALSE;
    
    -- Créer les nouvelles périodes pour toutes les entreprises actives
    FOR v_company IN 
        SELECT c.id, s.workstations_count
        FROM companies c
        INNER JOIN subscriptions s ON c.id = s.company_id
        WHERE s.status = 'active'
    LOOP
        PERFORM initialize_monthly_credits(
            v_company.id,
            v_new_period,
            v_company.workstations_count
        );
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Fonction pour mettre à jour le timestamp updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Appliquer le trigger updated_at sur toutes les tables
CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON companies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_monthly_credits_updated_at BEFORE UPDATE ON monthly_credits
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_support_sessions_updated_at BEFORE UPDATE ON support_sessions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_onsite_visits_updated_at BEFORE UPDATE ON onsite_visits
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_invoices_updated_at BEFORE UPDATE ON invoices
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_workstations_updated_at BEFORE UPDATE ON workstations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Activer RLS sur toutes les tables
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE monthly_credits ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE onsite_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE workstations ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Policies pour companies
CREATE POLICY "Users can view their own company"
    ON companies FOR SELECT
    USING (id IN (
        SELECT company_id FROM users WHERE id = auth.uid()
    ));

CREATE POLICY "Users can update their own company"
    ON companies FOR UPDATE
    USING (id IN (
        SELECT company_id FROM users WHERE id = auth.uid() AND role = 'admin'
    ));

-- Policies pour users
CREATE POLICY "Users can view users from their company"
    ON users FOR SELECT
    USING (company_id IN (
        SELECT company_id FROM users WHERE id = auth.uid()
    ));

CREATE POLICY "Admins can manage users from their company"
    ON users FOR ALL
    USING (company_id IN (
        SELECT company_id FROM users WHERE id = auth.uid() AND role = 'admin'
    ));

-- Policies pour subscriptions
CREATE POLICY "Users can view their company subscriptions"
    ON subscriptions FOR SELECT
    USING (company_id IN (
        SELECT company_id FROM users WHERE id = auth.uid()
    ));

-- Policies pour monthly_credits
CREATE POLICY "Users can view their company credits"
    ON monthly_credits FOR SELECT
    USING (company_id IN (
        SELECT company_id FROM users WHERE id = auth.uid()
    ));

-- Policies pour support_sessions
CREATE POLICY "Users can view their company support sessions"
    ON support_sessions FOR SELECT
    USING (company_id IN (
        SELECT company_id FROM users WHERE id = auth.uid()
    ));

-- Policies pour onsite_visits
CREATE POLICY "Users can view their company onsite visits"
    ON onsite_visits FOR SELECT
    USING (company_id IN (
        SELECT company_id FROM users WHERE id = auth.uid()
    ));

-- Policies pour invoices
CREATE POLICY "Users can view their company invoices"
    ON invoices FOR SELECT
    USING (company_id IN (
        SELECT company_id FROM users WHERE id = auth.uid()
    ));

-- Policies pour workstations
CREATE POLICY "Users can view their company workstations"
    ON workstations FOR SELECT
    USING (company_id IN (
        SELECT company_id FROM users WHERE id = auth.uid()
    ));

-- Policies pour audit_logs
CREATE POLICY "Users can view their company audit logs"
    ON audit_logs FOR SELECT
    USING (company_id IN (
        SELECT company_id FROM users WHERE id = auth.uid()
    ));

-- =====================================================
-- DONNÉES DE TEST (OPTIONNEL - À SUPPRIMER EN PRODUCTION)
-- =====================================================

-- Fonction pour créer des données de test
CREATE OR REPLACE FUNCTION create_test_data()
RETURNS VOID AS $$
DECLARE
    v_company_id UUID;
    v_subscription_id UUID;
BEGIN
    -- Créer une entreprise de test
    INSERT INTO companies (name, email, phone, address, postal_code, city, siret)
    VALUES (
        'Entreprise Test SAS',
        'contact@entreprise-test.fr',
        '0491234567',
        '123 Avenue Test',
        '13001',
        'Marseille',
        '12345678901234'
    )
    RETURNING id INTO v_company_id;
    
    -- Créer un abonnement
    INSERT INTO subscriptions (
        company_id,
        subscription_type,
        workstations_count,
        monthly_price_per_workstation,
        total_monthly_price,
        status
    ) VALUES (
        v_company_id,
        'without_commitment',
        5,
        12000, -- 120€
        60000, -- 600€
        'active'
    )
    RETURNING id INTO v_subscription_id;
    
    -- Initialiser les crédits mensuels
    PERFORM initialize_monthly_credits(v_company_id, get_current_period(), 5);
    
    RAISE NOTICE 'Données de test créées avec succès. Company ID: %', v_company_id;
END;
$$ LANGUAGE plpgsql;

-- Décommenter pour créer les données de test
-- SELECT create_test_data();
