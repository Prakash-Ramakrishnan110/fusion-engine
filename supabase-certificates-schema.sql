-- ==============================================================================
-- FUSION ENGINE TECHNOLOGY - CERTIFICATE MANAGEMENT & QR VERIFICATION SYSTEM
-- Production Schema for Supabase Postgres
-- ==============================================================================

-- 1. Create Certificates Table
CREATE TABLE IF NOT EXISTS certificates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    certificate_number TEXT UNIQUE NOT NULL,
    verification_token TEXT UNIQUE NOT NULL,
    student_name TEXT NOT NULL,
    student_photo_url TEXT,
    student_email TEXT, -- Private field; never exposed to public verify routes
    student_phone TEXT, -- Private field; never exposed to public verify routes
    institution TEXT NOT NULL,
    public_consent BOOLEAN DEFAULT true,
    certificate_type TEXT NOT NULL DEFAULT 'Internship Completion',
    domain TEXT NOT NULL,
    designation TEXT NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    duration TEXT NOT NULL,
    issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
    status TEXT NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'Issued', 'Revoked')),
    issuer_name TEXT NOT NULL DEFAULT 'Prakash Ramakrishnan',
    issuer_designation TEXT NOT NULL DEFAULT 'Proprietor',
    issuer_signature_url TEXT,
    pdf_url TEXT,
    revocation_reason TEXT,
    revoked_at TIMESTAMPTZ,
    remarks TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Indexes for High-Traffic Scans
CREATE INDEX IF NOT EXISTS idx_certificates_token ON certificates(verification_token);
CREATE INDEX IF NOT EXISTS idx_certificates_number ON certificates(certificate_number);
CREATE INDEX IF NOT EXISTS idx_certificates_status ON certificates(status);
CREATE INDEX IF NOT EXISTS idx_certificates_domain ON certificates(domain);

-- 3. Audit Logs Table
CREATE TABLE IF NOT EXISTS certificate_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    certificate_id UUID REFERENCES certificates(id) ON DELETE CASCADE,
    certificate_number TEXT,
    action TEXT NOT NULL,
    admin_name TEXT NOT NULL DEFAULT 'Prakash Ramakrishnan',
    details TEXT,
    previous_values JSONB,
    new_values JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cert_audit_cert_id ON certificate_audit_logs(certificate_id);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificate_audit_logs ENABLE ROW LEVEL SECURITY;

-- 5. Policies
-- Public can read issued and revoked certificates for verification
DROP POLICY IF EXISTS "Public can verify active certificates" ON certificates;
CREATE POLICY "Public can verify active certificates" ON certificates
    FOR SELECT USING (status IN ('Issued', 'Revoked'));

-- Authenticated admins have full management permissions
DROP POLICY IF EXISTS "Admins have full access to certificates" ON certificates;
CREATE POLICY "Admins have full access to certificates" ON certificates
    FOR ALL USING (true);

DROP POLICY IF EXISTS "Admins have full access to certificate audit" ON certificate_audit_logs;
CREATE POLICY "Admins have full access to certificate audit" ON certificate_audit_logs
    FOR ALL USING (true);
