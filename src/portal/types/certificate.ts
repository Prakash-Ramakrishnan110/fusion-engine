export type CertificateStatus = 'Draft' | 'Issued' | 'Revoked';

export type CertificateType = 
  | 'Internship Completion'
  | 'Excellence in Training'
  | 'Workshop Participation'
  | 'Project Attestation';

export interface Certificate {
  id: string;
  certificateNumber: string; // e.g. "FET/INT/AI-ML/2026/001"
  verificationToken: string; // secure non-guessable random token
  studentName: string;
  studentPhotoUrl?: string; // Base64 data URL or storage URL
  studentEmail?: string; // Private
  studentPhone?: string; // Private
  institution: string; // College or University
  publicConsent: boolean;
  certificateType: CertificateType;
  domain: string; // e.g. "AI & ML", "Full Stack Development", "Mobile Applications"
  designation: string; // e.g. "AI/ML Engineering Intern", "Full Stack Developer Intern"
  description?: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  duration: string; // e.g. "3 Months (12 Weeks)"
  issueDate: string; // YYYY-MM-DD
  status: CertificateStatus;
  issuerName: string; // "Prakash Ramakrishnan"
  issuerDesignation: string; // "Proprietor"
  issuerSignatureUrl?: string;
  pdfUrl?: string;
  revocationReason?: string;
  revokedAt?: string;
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CertificateAuditLog {
  id: string;
  certificateId: string;
  certificateNumber: string;
  action: 'CREATED_DRAFT' | 'ISSUED' | 'REVOKED' | 'REISSUED' | 'UPDATED' | 'VERIFIED_PUBLICLY';
  adminName: string;
  details: string;
  previousValues?: Record<string, any>;
  newValues?: Record<string, any>;
  createdAt: string;
}

export interface CertificateFormData {
  studentName: string;
  studentPhotoUrl?: string;
  studentEmail?: string;
  studentPhone?: string;
  institution: string;
  publicConsent: boolean;
  certificateType: CertificateType;
  domain: string;
  customDomain?: string;
  designation: string;
  description?: string;
  startDate: string;
  endDate: string;
  issueDate: string;
  remarks?: string;
  status: CertificateStatus;
}

export const CERTIFICATE_DOMAINS = [
  'AI & ML',
  'Full Stack Development',
  'Mobile Applications',
  'Cloud Solutions',
  'Firmware & Embedded Systems',
  'SaaS Development',
  'UI/UX Design & Frontend',
  'Python & Data Science',
  'DevOps & System Architecture',
] as const;

export const DOMAIN_PREFIX_MAP: Record<string, string> = {
  'AI & ML': 'AI-ML',
  'Full Stack Development': 'FSD',
  'Mobile Applications': 'MOB',
  'Cloud Solutions': 'CLOUD',
  'Firmware & Embedded Systems': 'EMB',
  'SaaS Development': 'SAAS',
  'UI/UX Design & Frontend': 'UIUX',
  'Python & Data Science': 'PY-DS',
  'DevOps & System Architecture': 'DEVOPS',
};
