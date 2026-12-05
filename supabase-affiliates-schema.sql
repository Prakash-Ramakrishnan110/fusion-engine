-- ==============================================================================
-- FUSION ENGINE TECHNOLOGY - AFFILIATE & PARTNER PROGRAM SCHEMA
-- Production Schema for Supabase Postgres
-- ==============================================================================

-- 1. Affiliates / Partners Table
CREATE TABLE IF NOT EXISTS public.affiliates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    referral_code TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL,
    upi_or_bank TEXT,
    channel TEXT NOT NULL DEFAULT 'Independent Partner',
    tier TEXT NOT NULL DEFAULT 'Starter' CHECK (tier IN ('Starter', 'Growth', 'Elite')),
    commission_rate NUMERIC(5,2) NOT NULL DEFAULT 10.00,
    saas_commission_rate NUMERIC(5,2) NOT NULL DEFAULT 15.00,
    status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Active', 'Paused', 'Rejected')),
    total_clicks INTEGER NOT NULL DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_affiliates_code ON public.affiliates(referral_code);
CREATE INDEX IF NOT EXISTS idx_affiliates_email ON public.affiliates(email);
CREATE INDEX IF NOT EXISTS idx_affiliates_status ON public.affiliates(status);

-- 2. Affiliate Referrals & Commissions Ledger
CREATE TABLE IF NOT EXISTS public.affiliate_referrals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    affiliate_id UUID REFERENCES public.affiliates(id) ON DELETE SET NULL,
    referral_code TEXT NOT NULL,
    client_name TEXT NOT NULL,
    client_email TEXT,
    client_phone TEXT,
    project_type TEXT DEFAULT 'Custom MVP / Web App',
    deal_value NUMERIC(12,2) NOT NULL DEFAULT 0,
    commission_rate NUMERIC(5,2) NOT NULL DEFAULT 10.00,
    commission_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Lead' CHECK (status IN ('Lead', 'Qualified', 'Client Paid', 'Approved', 'Paid', 'Rejected')),
    payout_txn_id TEXT,
    fraud_flag TEXT,
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_aff_ref_affiliate_id ON public.affiliate_referrals(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_aff_ref_code ON public.affiliate_referrals(referral_code);
CREATE INDEX IF NOT EXISTS idx_aff_ref_status ON public.affiliate_referrals(status);

-- 3. Promo / Discount Codes
CREATE TABLE IF NOT EXISTS public.affiliate_promo_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT UNIQUE NOT NULL,
    affiliate_id UUID REFERENCES public.affiliates(id) ON DELETE CASCADE,
    referral_code TEXT NOT NULL,
    discount_pct NUMERIC(5,2) NOT NULL DEFAULT 10.00,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Row Level Security (RLS)
ALTER TABLE public.affiliates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_promo_codes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow full access to affiliates" ON public.affiliates;
CREATE POLICY "Allow full access to affiliates" ON public.affiliates
    FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow full access to affiliate_referrals" ON public.affiliate_referrals;
CREATE POLICY "Allow full access to affiliate_referrals" ON public.affiliate_referrals
    FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow full access to affiliate_promo_codes" ON public.affiliate_promo_codes;
CREATE POLICY "Allow full access to affiliate_promo_codes" ON public.affiliate_promo_codes
    FOR ALL USING (true) WITH CHECK (true);
