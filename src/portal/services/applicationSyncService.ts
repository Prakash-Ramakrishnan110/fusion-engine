import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import type { JobApplication } from '../types';

export const mapRowToApplication = (row: any): JobApplication => ({
  id: row.id,
  referenceCode: row.reference_code,
  roleId: row.role_id,
  roleTitle: row.role_title,
  department: row.department,
  fullName: row.full_name,
  email: row.email,
  phone: row.phone || '',
  city: row.city || '',
  portfolioUrl: row.portfolio_url || undefined,
  expectedCompensation: row.expected_compensation || undefined,
  experienceSummary: row.experience_summary || '',
  resumeFileName: row.resume_file_name || undefined,
  resumeFileData: row.resume_file_data || undefined,
  status: row.status,
  adminNotes: row.admin_notes || undefined,
  submittedAt: row.submitted_at,
  reviewedAt: row.reviewed_at || undefined,
  reviewedBy: row.reviewed_by || undefined,
  lastEmailSentAt: row.last_email_sent_at || undefined,
  lastEmailType: row.last_email_type || undefined,
  agreementSignedAt: row.agreement_signed_at || undefined,
  agreementSignature: row.agreement_signature || undefined,
  agreementSignerIp: row.agreement_signer_ip || undefined,
  agreementTermsAccepted: Boolean(row.agreement_terms_accepted),
  agreementAffirmationWord: row.agreement_affirmation_word || undefined,
  agreementStatus: row.agreement_status || 'pending',
  agreementRejectedAt: row.agreement_rejected_at || undefined,
  agreementRejectionReason: row.agreement_rejection_reason || undefined,
  agreementDocumentText: row.agreement_document_text || undefined,
});

export const mapApplicationToRow = (app: JobApplication): any => ({
  id: app.id,
  reference_code: app.referenceCode,
  role_id: app.roleId,
  role_title: app.roleTitle,
  department: app.department,
  full_name: app.fullName,
  email: app.email,
  phone: app.phone || null,
  city: app.city || null,
  portfolio_url: app.portfolioUrl || null,
  expected_compensation: app.expectedCompensation || null,
  experience_summary: app.experienceSummary || null,
  resume_file_name: app.resumeFileName || null,
  resume_file_data: app.resumeFileData || null,
  status: app.status || 'New',
  admin_notes: app.adminNotes || null,
  submitted_at: app.submittedAt || new Date().toISOString(),
  reviewed_at: app.reviewedAt || null,
  reviewed_by: app.reviewedBy || null,
  last_email_sent_at: app.lastEmailSentAt || null,
  last_email_type: app.lastEmailType || null,
  agreement_signed_at: app.agreementSignedAt || null,
  agreement_signature: app.agreementSignature || null,
  agreement_signer_ip: app.agreementSignerIp || null,
  agreement_terms_accepted: Boolean(app.agreementTermsAccepted),
  agreement_affirmation_word: app.agreementAffirmationWord || null,
  agreement_status: app.agreementStatus || 'pending',
  agreement_rejected_at: app.agreementRejectedAt || null,
  agreement_rejection_reason: app.agreementRejectionReason || null,
  agreement_rejection_notes: null,
  agreement_document_text: app.agreementDocumentText || null,
  updated_at: new Date().toISOString(),
});

/**
 * Fetch all candidate applications from Firestore with safe fallback
 */
export async function fetchApplicationsFromSupabase(): Promise<JobApplication[] | null> {
  if (!isFirebaseConfigured() || !db) return null;
  try {
    const q = query(collection(db, 'job_applications'), orderBy('submitted_at', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapRowToApplication({ id: d.id, ...d.data() }));
  } catch (err) {
    console.warn('Firestore fetch applications error:', err);
    return null;
  }
}

/**
 * Save new candidate application to Firestore with resume data support
 */
export async function saveApplicationToSupabase(app: JobApplication): Promise<boolean> {
  if (!isFirebaseConfigured() || !db) return false;
  try {
    const row = mapApplicationToRow(app);
    const docId = String(row.id || row.reference_code);
    row.id = docId;
    await setDoc(doc(db, 'job_applications', docId), row, { merge: true });
    return true;
  } catch (err) {
    console.warn('Firestore save application error:', err);
    return false;
  }
}

async function resolveApplicationDocIds(refOrId: string): Promise<string[]> {
  if (!db) return [];
  const ids = new Set<string>([refOrId]);
  const qById = query(collection(db, 'job_applications'), where('id', '==', refOrId));
  const qByRef = query(collection(db, 'job_applications'), where('reference_code', '==', refOrId));
  const [snapId, snapRef] = await Promise.all([getDocs(qById), getDocs(qByRef)]);
  snapId.forEach((d) => ids.add(d.id));
  snapRef.forEach((d) => ids.add(d.id));
  return Array.from(ids);
}

/**
 * Update candidate application in Firestore (e.g. status, signed agreement, resume data)
 */
export async function updateApplicationInSupabase(
  refOrId: string,
  updates: Partial<JobApplication>
): Promise<boolean> {
  if (!isFirebaseConfigured() || !db) return false;
  try {
    const partialRow: any = { updated_at: new Date().toISOString() };
    if (updates.status !== undefined) partialRow.status = updates.status;
    if (updates.adminNotes !== undefined) partialRow.admin_notes = updates.adminNotes;
    if (updates.reviewedAt !== undefined) partialRow.reviewed_at = updates.reviewedAt;
    if (updates.reviewedBy !== undefined) partialRow.reviewed_by = updates.reviewedBy;
    if (updates.lastEmailSentAt !== undefined) partialRow.last_email_sent_at = updates.lastEmailSentAt;
    if (updates.lastEmailType !== undefined) partialRow.last_email_type = updates.lastEmailType;
    if (updates.agreementSignedAt !== undefined) partialRow.agreement_signed_at = updates.agreementSignedAt;
    if (updates.agreementSignature !== undefined) partialRow.agreement_signature = updates.agreementSignature;
    if (updates.agreementSignerIp !== undefined) partialRow.agreement_signer_ip = updates.agreementSignerIp;
    if (updates.agreementTermsAccepted !== undefined) partialRow.agreement_terms_accepted = updates.agreementTermsAccepted;
    if (updates.agreementAffirmationWord !== undefined) partialRow.agreement_affirmation_word = updates.agreementAffirmationWord;
    if (updates.agreementStatus !== undefined) partialRow.agreement_status = updates.agreementStatus;
    if (updates.agreementRejectedAt !== undefined) partialRow.agreement_rejected_at = updates.agreementRejectedAt;
    if (updates.agreementRejectionReason !== undefined) partialRow.agreement_rejection_reason = updates.agreementRejectionReason;
    if (updates.agreementDocumentText !== undefined) partialRow.agreement_document_text = updates.agreementDocumentText;
    if (updates.resumeFileName !== undefined) partialRow.resume_file_name = updates.resumeFileName;
    if (updates.resumeFileData !== undefined) partialRow.resume_file_data = updates.resumeFileData;

    const targetIds = await resolveApplicationDocIds(refOrId);
    for (const id of targetIds) {
      try {
        await updateDoc(doc(db, 'job_applications', id), partialRow);
        return true;
      } catch {
        // try next matching id
      }
    }
    return false;
  } catch (err) {
    console.warn('Firestore update application error:', err);
    return false;
  }
}

/**
 * Delete candidate application from Firestore
 */
export async function deleteApplicationFromSupabase(refOrId: string): Promise<boolean> {
  if (!isFirebaseConfigured() || !db) return false;
  try {
    const targetIds = await resolveApplicationDocIds(refOrId);
    for (const id of targetIds) {
      await deleteDoc(doc(db, 'job_applications', id));
    }
    return true;
  } catch (err) {
    console.warn('Firestore delete application error:', err);
    return false;
  }
}

