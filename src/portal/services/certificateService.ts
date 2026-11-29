import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import type { 
  Certificate, 
  CertificateAuditLog, 
  CertificateFormData, 
  CertificateType,
  CertificateStatus 
} from '../types/certificate';
import { DOMAIN_PREFIX_MAP } from '../types/certificate';

const STORAGE_KEYS = {
  CERTIFICATES: 'fet_portal_certificates_v1',
  CERTIFICATE_AUDITS: 'fet_portal_certificate_audits_v1',
};

// Initial draft student seed records (stored as Drafts until admin approves)
export const INITIAL_DRAFT_CERTIFICATES: Certificate[] = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    certificateNumber: 'FET/INT/AI-ML/2026/001',
    verificationToken: 'fet-vtok-aiml-2026-meikumar-001',
    studentName: 'Meikumar S',
    institution: 'Government College of Engineering, Salem',
    publicConsent: true,
    certificateType: 'Internship Completion',
    domain: 'AI & ML',
    designation: 'AI/ML Engineering Intern',
    description: 'Successfully completed high-intensity artificial intelligence and machine learning engineering internship, contributing to production model fine-tuning and intelligent agent deployment.',
    startDate: '2026-06-01',
    endDate: '2026-08-31',
    duration: '3 Months (12 Weeks)',
    issueDate: '2026-09-02',
    status: 'Draft',
    issuerName: 'Prakash Ramakrishnan',
    issuerDesignation: 'Proprietor',
    remarks: 'Pre-registered student record. Awaiting administrative review before final issuance.',
    createdAt: '2026-09-01T10:00:00.000Z',
    updatedAt: '2026-09-01T10:00:00.000Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    certificateNumber: 'FET/INT/AI-ML/2026/002',
    verificationToken: 'fet-vtok-aiml-2026-abinash-002',
    studentName: 'Abinash DP',
    institution: 'Government College of Engineering, Bargur',
    publicConsent: true,
    certificateType: 'Internship Completion',
    domain: 'AI & ML',
    designation: 'AI/ML Engineering Intern',
    description: 'Demonstrated exceptional performance in building neural network pipelines, data validation algorithms, and predictive analytics modules.',
    startDate: '2026-06-01',
    endDate: '2026-08-31',
    duration: '3 Months (12 Weeks)',
    issueDate: '2026-09-02',
    status: 'Draft',
    issuerName: 'Prakash Ramakrishnan',
    issuerDesignation: 'Proprietor',
    remarks: 'Pre-registered student record. Awaiting administrative review before final issuance.',
    createdAt: '2026-09-01T10:00:00.000Z',
    updatedAt: '2026-09-01T10:00:00.000Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    certificateNumber: 'FET/INT/AI-ML/2026/003',
    verificationToken: 'fet-vtok-aiml-2026-kowshik-003',
    studentName: 'Kowshik P',
    institution: 'Adhiyamaan College of Engineering, Hosur',
    publicConsent: true,
    certificateType: 'Internship Completion',
    domain: 'AI & ML',
    designation: 'AI/ML Engineering Intern',
    description: 'Contributed directly to cognitive vision models, LLM system prompts, and multi-agent workflow automations for enterprise clients.',
    startDate: '2026-06-01',
    endDate: '2026-08-31',
    duration: '3 Months (12 Weeks)',
    issueDate: '2026-09-02',
    status: 'Draft',
    issuerName: 'Prakash Ramakrishnan',
    issuerDesignation: 'Proprietor',
    remarks: 'Pre-registered student record. Awaiting administrative review before final issuance.',
    createdAt: '2026-09-01T10:00:00.000Z',
    updatedAt: '2026-09-01T10:00:00.000Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000004',
    certificateNumber: 'FET/INT/FSD/2026/004',
    verificationToken: 'fet-vtok-fsd-2026-sriram-004',
    studentName: 'Sriram S',
    institution: 'Government College of Engineering, Salem',
    publicConsent: true,
    certificateType: 'Internship Completion',
    domain: 'Full Stack Development',
    designation: 'Full Stack Development Intern',
    description: 'Engineered responsive single-page web applications, RESTful microservices, and secure relational database schemas using modern React, TypeScript, and Node.js.',
    startDate: '2026-03-02',
    endDate: '2026-09-02',
    duration: '6 Months',
    issueDate: '2026-09-10',
    status: 'Issued',
    issuerName: 'Prakash Ramakrishnan',
    issuerDesignation: 'Proprietor',
    remarks: 'Officially verified and issued internship completion certificate.',
    createdAt: '2026-09-10T10:00:00.000Z',
    updatedAt: '2026-09-10T10:00:00.000Z',
  },
];

/**
 * Generate a random, cryptographically strong, non-guessable verification token
 */
export function generateVerificationToken(prefix = 'fet-vtok'): string {
  const randomBytes = new Uint8Array(12);
  window.crypto.getRandomValues(randomBytes);
  const hex = Array.from(randomBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${prefix}-${hex}`;
}

/**
 * Accurately calculate duration in weeks and months from start and end dates
 */
export function calculateDuration(startDateStr: string, endDateStr: string): string {
  if (!startDateStr || !endDateStr) return '0 Weeks';
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const diffWeeks = Math.max(1, Math.round(diffDays / 7));
  const diffMonths = Math.round(diffDays / 30.4);

  if (diffMonths >= 1) {
    return `${diffMonths} Month${diffMonths > 1 ? 's' : ''} (${diffWeeks} Weeks)`;
  }
  return `${diffWeeks} Week${diffWeeks > 1 ? 's' : ''}`;
}

/**
 * Generate unique, sequential Certificate ID following company conventions
 * Examples:
 * FET/INT/AI-ML/2026/001
 * FET/INT/FSD/2026/004
 * FET/TRAINING/2026/005
 * FET/WORKSHOP/2026/006
 */
export function generateNextCertificateId(
  domain: string,
  type: CertificateType,
  existingList: Certificate[]
): string {
  const year = new Date().getFullYear();
  let prefix = 'FET/INT';
  const domainCode = DOMAIN_PREFIX_MAP[domain] || domain.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 5) || 'TECH';

  if (type === 'Excellence in Training') {
    prefix = 'FET/TRAINING';
  } else if (type === 'Workshop Participation') {
    prefix = 'FET/WORKSHOP';
  } else if (type === 'Project Attestation') {
    prefix = 'FET/PROJECT';
  } else {
    prefix = `FET/INT/${domainCode}`;
  }

  const basePattern = `${prefix}/${year}/`;
  
  // Find all existing sequences with this exact pattern
  const matches = existingList
    .map((c) => c.certificateNumber)
    .filter((num) => num.startsWith(basePattern));

  let maxSeq = 0;
  for (const num of matches) {
    const parts = num.split('/');
    const seqStr = parts[parts.length - 1];
    const seq = parseInt(seqStr, 10);
    if (!isNaN(seq) && seq > maxSeq) {
      maxSeq = seq;
    }
  }

  // Also check cross-category total so sequence never collides
  if (matches.length === 0) {
    // If no exact domain matches, find highest seq in same year
    const yearMatches = existingList
      .map((c) => c.certificateNumber)
      .filter((num) => num.includes(`/${year}/`));
    
    for (const num of yearMatches) {
      const parts = num.split('/');
      const seqStr = parts[parts.length - 1];
      const seq = parseInt(seqStr, 10);
      if (!isNaN(seq) && seq > maxSeq) {
        maxSeq = seq;
      }
    }
  }

  const nextSeq = maxSeq + 1;
  const paddedSeq = nextSeq.toString().padStart(3, '0');
  return `${basePattern}${paddedSeq}`;
}

/**
 * Map raw database row to Certificate TypeScript model
 */
export function mapRowToCertificate(row: any): Certificate {
  return {
    id: row.id,
    certificateNumber: row.certificate_number,
    verificationToken: row.verification_token,
    studentName: row.student_name,
    studentPhotoUrl: row.student_photo_url || undefined,
    studentEmail: row.student_email || undefined,
    studentPhone: row.student_phone || undefined,
    institution: row.institution,
    publicConsent: row.public_consent !== false,
    certificateType: (row.certificate_type as CertificateType) || 'Internship Completion',
    domain: row.domain,
    designation: row.designation,
    description: row.description || undefined,
    startDate: row.start_date,
    endDate: row.end_date,
    duration: row.duration,
    issueDate: row.issue_date,
    status: (row.status as CertificateStatus) || 'Draft',
    issuerName: row.issuer_name || 'Prakash Ramakrishnan',
    issuerDesignation: row.issuer_designation || 'Proprietor',
    issuerSignatureUrl: row.issuer_signature_url || undefined,
    pdfUrl: row.pdf_url || undefined,
    revocationReason: row.revocation_reason || undefined,
    revokedAt: row.revoked_at || undefined,
    remarks: row.remarks || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Map Certificate TypeScript model to database row
 * Matches exact public.certificates columns (no remarks column; omits non-UUID id so Postgres generates UUID)
 */
export function mapCertificateToRow(cert: Certificate): any {
  const row: any = {
    certificate_number: cert.certificateNumber,
    verification_token: cert.verificationToken,
    student_name: cert.studentName,
    student_photo_url: cert.studentPhotoUrl || null,
    student_email: cert.studentEmail || null,
    student_phone: cert.studentPhone || null,
    institution: cert.institution,
    public_consent: cert.publicConsent !== false,
    certificate_type: cert.certificateType || 'Internship Completion',
    domain: cert.domain,
    designation: cert.designation,
    description: cert.description || null,
    start_date: cert.startDate,
    end_date: cert.endDate,
    duration: cert.duration,
    issue_date: cert.issueDate || new Date().toISOString().split('T')[0],
    status: cert.status || 'Draft',
    issuer_name: cert.issuerName || 'Prakash Ramakrishnan',
    issuer_designation: cert.issuerDesignation || 'Proprietor',
    issuer_signature_url: cert.issuerSignatureUrl || null,
    pdf_url: cert.pdfUrl || null,
    revocation_reason: cert.revocationReason || null,
    revoked_at: cert.revokedAt || null,
    updated_at: new Date().toISOString(),
  };

  if (cert.id && UUID_REGEX.test(cert.id)) {
    row.id = cert.id;
  }

  return row;
}

/**
 * Get all certificates from Supabase with LocalStorage fallback
 */
export async function getCertificates(): Promise<Certificate[]> {
  let localCerts: Certificate[] = [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CERTIFICATES);
    if (raw) {
      localCerts = JSON.parse(raw);
    } else {
      // Seed initial draft records
      localCerts = [...INITIAL_DRAFT_CERTIFICATES];
      localStorage.setItem(STORAGE_KEYS.CERTIFICATES, JSON.stringify(localCerts));
    }
  } catch {
    localCerts = [...INITIAL_DRAFT_CERTIFICATES];
  }

  if (!isSupabaseConfigured()) {
    return localCerts;
  }

  try {
    const { data, error } = await supabase
      .from('certificates' as any)
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('Supabase getCertificates note:', error.message);
      return localCerts;
    }

    if (data && data.length > 0) {
      const dbCerts = data.map(mapRowToCertificate);
      // Merge: Keep db records as source of truth, combine with local drafts if any un-synced
      const mergedMap = new Map<string, Certificate>();
      localCerts.forEach((c) => mergedMap.set(c.certificateNumber, c));
      dbCerts.forEach((c) => mergedMap.set(c.certificateNumber, c));
      const merged = Array.from(mergedMap.values());
      try {
        localStorage.setItem(STORAGE_KEYS.CERTIFICATES, JSON.stringify(merged));
      } catch {}
      return merged;
    }

    // If Supabase is empty, push initial drafts up
    for (const draft of localCerts) {
      const { error: upsertErr } = await supabase
        .from('certificates' as any)
        .upsert(mapCertificateToRow(draft), { onConflict: 'certificate_number' });
      if (upsertErr) {
        console.error('Supabase seed upsert error:', upsertErr.message, upsertErr.details);
      }
    }
    return localCerts;
  } catch (err) {
    console.warn('Network error in getCertificates:', err);
    return localCerts;
  }
}

/**
 * Public Verification Query (By Verification Token or Certificate ID)
 * Strictly omits private details like email and phone number
 */
export async function getCertificateByTokenOrId(tokenOrId: string): Promise<Certificate | null> {
  const cleanKey = decodeURIComponent(tokenOrId).trim();
  if (!cleanKey) return null;

  const normalized = cleanKey.replace(/[\/\-_]/g, '').toLowerCase();
  const withSlashes = cleanKey.replace(/[-_]/g, '/').toUpperCase();
  const withHyphens = cleanKey.replace(/[\/]/g, '-').toUpperCase();

  // 1. Try Supabase cloud query
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('certificates' as any)
        .select('*')
        .or(`verification_token.eq.${cleanKey},certificate_number.eq.${withSlashes}`)
        .maybeSingle();

      if (!error && data) {
        const cert = mapRowToCertificate(data);
        return {
          ...cert,
          studentEmail: undefined,
          studentPhone: undefined,
          remarks: undefined,
        };
      }
    } catch {
      // Supabase table may not exist yet; fall back seamlessly to local store
    }
  }

  // 2. Fallback to local cache query
  const all = await getCertificates();
  const matched = all.find((c) => {
    const cNum = c.certificateNumber.toLowerCase();
    const cTok = c.verificationToken.toLowerCase();
    const cNorm = c.certificateNumber.replace(/[\/\-_]/g, '').toLowerCase();
    const tNorm = c.verificationToken.replace(/[\/\-_]/g, '').toLowerCase();

    return (
      cTok === cleanKey.toLowerCase() ||
      cNum === cleanKey.toLowerCase() ||
      cNum === withSlashes.toLowerCase() ||
      cNum === withHyphens.toLowerCase() ||
      cNorm === normalized ||
      tNorm === normalized
    );
  });

  if (matched) {
    return {
      ...matched,
      studentEmail: undefined,
      studentPhone: undefined,
      remarks: undefined,
    };
  }

  return null;
}

/**
 * Create a new certificate (Draft or Issued)
 */
export async function createCertificate(
  formData: CertificateFormData,
  adminName = 'Prakash Ramakrishnan'
): Promise<{ success: boolean; certificate?: Certificate; error?: string }> {
  try {
    const existingList = await getCertificates();
    const domain = formData.domain === 'Other' && formData.customDomain ? formData.customDomain : formData.domain;
    const certificateNumber = generateNextCertificateId(domain, formData.certificateType, existingList);
    const verificationToken = generateVerificationToken();
    const duration = calculateDuration(formData.startDate, formData.endDate);

    const newCert: Certificate = {
      id: crypto.randomUUID(),
      certificateNumber,
      verificationToken,
      studentName: formData.studentName.trim(),
      studentPhotoUrl: formData.studentPhotoUrl,
      studentEmail: formData.studentEmail?.trim() || undefined,
      studentPhone: formData.studentPhone?.trim() || undefined,
      institution: formData.institution.trim(),
      publicConsent: formData.publicConsent !== false,
      certificateType: formData.certificateType,
      domain,
      designation: formData.designation.trim(),
      description: formData.description?.trim(),
      startDate: formData.startDate,
      endDate: formData.endDate,
      duration,
      issueDate: formData.issueDate || new Date().toISOString().split('T')[0],
      status: formData.status || 'Draft',
      issuerName: 'Prakash Ramakrishnan',
      issuerDesignation: 'Proprietor',
      remarks: formData.remarks?.trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Save to LocalStorage
    const updated = [newCert, ...existingList.filter((c) => c.certificateNumber !== certificateNumber)];
    try {
      localStorage.setItem(STORAGE_KEYS.CERTIFICATES, JSON.stringify(updated));
    } catch (quotaErr) {
      console.warn('LocalStorage quota warning; saving without heavy image payload', quotaErr);
      const safe = updated.map((c) => ({ ...c, studentPhotoUrl: undefined }));
      localStorage.setItem(STORAGE_KEYS.CERTIFICATES, JSON.stringify(safe));
    }

    // Save to Supabase
    if (isSupabaseConfigured()) {
      const { error: upsertErr } = await supabase
        .from('certificates' as any)
        .upsert(mapCertificateToRow(newCert), { onConflict: 'certificate_number' });
      if (upsertErr) {
        console.error('Supabase createCertificate upsert error:', upsertErr.message, upsertErr.details);
      }
    }

    // Add audit log
    await recordCertificateAudit({
      certificateId: newCert.id,
      certificateNumber: newCert.certificateNumber,
      action: newCert.status === 'Issued' ? 'ISSUED' : 'CREATED_DRAFT',
      adminName,
      details: `${newCert.status === 'Issued' ? 'Issued official' : 'Created draft'} certificate for ${newCert.studentName} (${newCert.certificateNumber}) in ${newCert.domain}`,
      newValues: { ...newCert, studentPhotoUrl: undefined },
    });

    return { success: true, certificate: newCert };
  } catch (err: any) {
    console.error('createCertificate error:', err);
    return { success: false, error: err?.message || 'Failed to create certificate.' };
  }
}

/**
 * Issue a Draft certificate officially
 */
export async function issueCertificate(
  idOrNumber: string,
  adminName = 'Prakash Ramakrishnan'
): Promise<{ success: boolean; certificate?: Certificate; error?: string }> {
  try {
    const list = await getCertificates();
    const index = list.findIndex(
      (c) => c.id === idOrNumber || c.certificateNumber === idOrNumber
    );

    if (index === -1) {
      return { success: false, error: 'Certificate record not found.' };
    }

    const previous = { ...list[index] };
    const updatedCert: Certificate = {
      ...previous,
      status: 'Issued',
      issueDate: previous.issueDate || new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString(),
    };

    list[index] = updatedCert;
    localStorage.setItem(STORAGE_KEYS.CERTIFICATES, JSON.stringify(list));

    if (isSupabaseConfigured()) {
      const { error: issueErr } = await supabase
        .from('certificates' as any)
        .upsert(mapCertificateToRow(updatedCert), { onConflict: 'certificate_number' });
      if (issueErr) {
        console.error('Supabase issueCertificate error:', issueErr.message, issueErr.details);
      }
    }

    await recordCertificateAudit({
      certificateId: updatedCert.id,
      certificateNumber: updatedCert.certificateNumber,
      action: 'ISSUED',
      adminName,
      details: `Officially approved and issued certificate for ${updatedCert.studentName} (${updatedCert.certificateNumber})`,
      previousValues: { status: previous.status },
      newValues: { status: 'Issued', issueDate: updatedCert.issueDate },
    });

    return { success: true, certificate: updatedCert };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to issue certificate.' };
  }
}

/**
 * Revoke an existing certificate with a mandatory reason
 */
export async function revokeCertificate(
  idOrNumber: string,
  reason: string,
  adminName = 'Prakash Ramakrishnan'
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!reason || reason.trim().length < 5) {
      return { success: false, error: 'A clear revocation reason (minimum 5 characters) is required.' };
    }

    const list = await getCertificates();
    const index = list.findIndex(
      (c) => c.id === idOrNumber || c.certificateNumber === idOrNumber
    );

    if (index === -1) {
      return { success: false, error: 'Certificate record not found.' };
    }

    const previous = { ...list[index] };
    const revokedAt = new Date().toISOString();
    const updatedCert: Certificate = {
      ...previous,
      status: 'Revoked',
      revocationReason: reason.trim(),
      revokedAt,
      updatedAt: revokedAt,
    };

    list[index] = updatedCert;
    localStorage.setItem(STORAGE_KEYS.CERTIFICATES, JSON.stringify(list));

    if (isSupabaseConfigured()) {
      const { error: revokeErr } = await supabase
        .from('certificates' as any)
        .upsert(mapCertificateToRow(updatedCert), { onConflict: 'certificate_number' });
      if (revokeErr) {
        console.error('Supabase revokeCertificate error:', revokeErr.message, revokeErr.details);
      }
    }

    await recordCertificateAudit({
      certificateId: updatedCert.id,
      certificateNumber: updatedCert.certificateNumber,
      action: 'REVOKED',
      adminName,
      details: `Revoked certificate ${updatedCert.certificateNumber} for ${updatedCert.studentName}. Reason: ${reason.trim()}`,
      previousValues: { status: previous.status },
      newValues: { status: 'Revoked', revocationReason: reason.trim(), revokedAt },
    });

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to revoke certificate.' };
  }
}

/**
 * Record an immutable audit log entry
 */
export async function recordCertificateAudit(
  log: Omit<CertificateAuditLog, 'id' | 'createdAt'>
): Promise<void> {
  const newLog: CertificateAuditLog = {
    ...log,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CERTIFICATE_AUDITS);
    const existing: CertificateAuditLog[] = raw ? JSON.parse(raw) : [];
    const updated = [newLog, ...existing].slice(0, 500); // keep last 500 logs
    localStorage.setItem(STORAGE_KEYS.CERTIFICATE_AUDITS, JSON.stringify(updated));
  } catch {}

  if (isSupabaseConfigured()) {
    try {
      await supabase.from('certificate_audit_logs' as any).insert({
        id: newLog.id,
        certificate_id: UUID_REGEX.test(newLog.certificateId) ? newLog.certificateId : null,
        certificate_number: newLog.certificateNumber,
        action: newLog.action,
        admin_name: newLog.adminName,
        details: newLog.details,
        previous_values: newLog.previousValues || null,
        new_values: newLog.newValues || null,
        created_at: newLog.createdAt,
      });
    } catch (e) {
      console.warn('Supabase audit insert note:', e);
    }
  }
}

/**
 * Get certificate audit logs
 */
export async function getCertificateAuditLogs(certificateId?: string): Promise<CertificateAuditLog[]> {
  let localLogs: CertificateAuditLog[] = [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CERTIFICATE_AUDITS);
    if (raw) localLogs = JSON.parse(raw);
  } catch {}

  if (isSupabaseConfigured()) {
    try {
      let query = supabase
        .from('certificate_audit_logs' as any)
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (certificateId) {
        query = query.eq('certificate_id', certificateId);
      }

      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data.map((d: any) => ({
          id: d.id,
          certificateId: d.certificate_id,
          certificateNumber: d.certificate_number,
          action: d.action,
          adminName: d.admin_name,
          details: d.details,
          previousValues: d.previous_values || undefined,
          newValues: d.new_values || undefined,
          createdAt: d.created_at,
        }));
      }
    } catch {}
  }

  if (certificateId) {
    return localLogs.filter((l) => l.certificateId === certificateId);
  }
  return localLogs;
}
