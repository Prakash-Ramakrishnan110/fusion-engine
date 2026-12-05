import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import type {
  Affiliate,
  AffiliatePromoCode,
  AffiliateReferral,
  AffiliateStatus,
  AffiliateTier,
  ReferralStatus,
} from '../types/affiliate';
import { AFFILIATE_TIERS } from '../types/affiliate';

const STORAGE_KEYS = {
  AFFILIATES: 'fet_affiliates_v1',
  REFERRALS: 'fet_affiliate_referrals_v1',
  PROMOS: 'fet_affiliate_promos_v1',
  ACTIVE_REF: 'fet_active_ref_code',
  ACTIVE_REF_EXPIRY: 'fet_active_ref_expiry',
  CLICKED_SESSION: 'fet_ref_clicked_session',
};

const REF_TTL_MS = 90 * 24 * 60 * 60 * 1000; // 90-day attribution window

function mapRowToAffiliate(row: any): Affiliate {
  return {
    id: row.id,
    referralCode: row.referral_code,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    upiOrBank: row.upi_or_bank || undefined,
    channel: row.channel || 'Independent Partner',
    tier: (row.tier as AffiliateTier) || 'Starter',
    commissionRate: Number(row.commission_rate ?? 10),
    saasCommissionRate: Number(row.saas_commission_rate ?? 15),
    status: (row.status as AffiliateStatus) || 'Pending',
    totalClicks: Number(row.total_clicks ?? 0),
    notes: row.notes || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapAffiliateToRow(a: Affiliate): any {
  return {
    id: a.id,
    referral_code: a.referralCode,
    full_name: a.fullName,
    email: a.email,
    phone: a.phone,
    upi_or_bank: a.upiOrBank || null,
    channel: a.channel,
    tier: a.tier,
    commission_rate: a.commissionRate,
    saas_commission_rate: a.saasCommissionRate,
    status: a.status,
    total_clicks: a.totalClicks,
    notes: a.notes || null,
    updated_at: new Date().toISOString(),
  };
}

function mapRowToReferral(row: any): AffiliateReferral {
  return {
    id: row.id,
    affiliateId: row.affiliate_id || undefined,
    referralCode: row.referral_code,
    clientName: row.client_name,
    clientEmail: row.client_email || undefined,
    clientPhone: row.client_phone || undefined,
    projectType: row.project_type || 'Custom MVP / Web App',
    dealValue: Number(row.deal_value ?? 0),
    commissionRate: Number(row.commission_rate ?? 10),
    commissionAmount: Number(row.commission_amount ?? 0),
    status: (row.status as ReferralStatus) || 'Lead',
    payoutTxnId: row.payout_txn_id || undefined,
    fraudFlag: row.fraud_flag || undefined,
    paidAt: row.paid_at || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapReferralToRow(r: AffiliateReferral): any {
  return {
    id: r.id,
    affiliate_id: r.affiliateId || null,
    referral_code: r.referralCode,
    client_name: r.clientName,
    client_email: r.clientEmail || null,
    client_phone: r.clientPhone || null,
    project_type: r.projectType,
    deal_value: r.dealValue,
    commission_rate: r.commissionRate,
    commission_amount: r.commissionAmount,
    status: r.status,
    payout_txn_id: r.payoutTxnId || null,
    fraud_flag: r.fraudFlag || null,
    paid_at: r.paidAt || null,
    updated_at: new Date().toISOString(),
  };
}

function mapRowToPromo(row: any): AffiliatePromoCode {
  return {
    id: row.id,
    code: row.code,
    affiliateId: row.affiliate_id || undefined,
    referralCode: row.referral_code,
    discountPct: Number(row.discount_pct ?? 10),
    isActive: row.is_active !== false,
    createdAt: row.created_at,
  };
}

export function generateReferralCode(fullName: string): string {
  const clean = fullName
    .replace(/[^a-zA-Z]/g, '')
    .toUpperCase()
    .slice(0, 6) || 'PARTNER';
  const suffix = Math.floor(100 + Math.random() * 900);
  return `${clean}${suffix}`;
}

// ============================================================================
// URL ATTRIBUTION & CLICK TRACKING (90-Day Window)
// ============================================================================

export function getActiveReferralCode(): string | null {
  try {
    const code = localStorage.getItem(STORAGE_KEYS.ACTIVE_REF);
    const exp = Number(localStorage.getItem(STORAGE_KEYS.ACTIVE_REF_EXPIRY) || '0');
    if (!code || !exp || Date.now() > exp) {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_REF);
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_REF_EXPIRY);
      return null;
    }
    return code;
  } catch {
    return null;
  }
}

export async function captureReferralFromUrl(search: string): Promise<string | null> {
  try {
    const params = new URLSearchParams(search);
    const rawCode = params.get('ref') || params.get('partner');
    if (!rawCode) return getActiveReferralCode();

    const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!code) return getActiveReferralCode();

    localStorage.setItem(STORAGE_KEYS.ACTIVE_REF, code);
    localStorage.setItem(STORAGE_KEYS.ACTIVE_REF_EXPIRY, String(Date.now() + REF_TTL_MS));

    // Increment click once per browser session per code
    const sessionKey = `${STORAGE_KEYS.CLICKED_SESSION}_${code}`;
    if (!sessionStorage.getItem(sessionKey)) {
      sessionStorage.setItem(sessionKey, '1');
      await incrementAffiliateClick(code);
    }
    return code;
  } catch {
    return null;
  }
}

async function incrementAffiliateClick(referralCode: string): Promise<void> {
  if (isSupabaseConfigured()) {
    try {
      const { data } = await supabase
        .from('affiliates' as any)
        .select('id, total_clicks')
        .eq('referral_code', referralCode)
        .maybeSingle();
      if (data) {
        await supabase
          .from('affiliates' as any)
          .update({ total_clicks: Number((data as any).total_clicks || 0) + 1 })
          .eq('id', (data as any).id);
      }
    } catch {}
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AFFILIATES);
    if (raw) {
      const list: Affiliate[] = JSON.parse(raw);
      const updated = list.map((a) =>
        a.referralCode === referralCode ? { ...a, totalClicks: a.totalClicks + 1 } : a
      );
      localStorage.setItem(STORAGE_KEYS.AFFILIATES, JSON.stringify(updated));
    }
  } catch {}
}

// ============================================================================
// AFFILIATES CRUD
// ============================================================================

export async function getAffiliates(): Promise<Affiliate[]> {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('affiliates' as any)
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && Array.isArray(data)) {
        const list = data.map(mapRowToAffiliate);
        try {
          localStorage.setItem(STORAGE_KEYS.AFFILIATES, JSON.stringify(list));
        } catch {}
        return list;
      }
    } catch {}
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AFFILIATES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function getAffiliateByEmailOrCode(query: string): Promise<Affiliate | null> {
  const clean = query.trim();
  if (!clean) return null;

  const list = await getAffiliates();
  return (
    list.find(
      (a) =>
        a.email.toLowerCase() === clean.toLowerCase() ||
        a.referralCode.toLowerCase() === clean.toLowerCase()
    ) || null
  );
}

export async function applyAsAffiliate(input: {
  fullName: string;
  email: string;
  phone: string;
  upiOrBank?: string;
  channel: string;
  notes?: string;
}): Promise<{ success: boolean; affiliate?: Affiliate; error?: string }> {
  try {
    const existing = await getAffiliates();
    const dup = existing.find((a) => a.email.toLowerCase() === input.email.trim().toLowerCase());
    if (dup) {
      return { success: true, affiliate: dup };
    }

    const now = new Date().toISOString();
    const newAffiliate: Affiliate = {
      id: crypto.randomUUID(),
      referralCode: generateReferralCode(input.fullName),
      fullName: input.fullName.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      upiOrBank: input.upiOrBank?.trim() || undefined,
      channel: input.channel || 'Independent Partner',
      tier: 'Starter',
      commissionRate: AFFILIATE_TIERS.Starter.projectRate,
      saasCommissionRate: AFFILIATE_TIERS.Starter.saasRate,
      status: 'Pending',
      totalClicks: 0,
      notes: input.notes?.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    };

    const updated = [newAffiliate, ...existing];
    try {
      localStorage.setItem(STORAGE_KEYS.AFFILIATES, JSON.stringify(updated));
    } catch {}

    if (isSupabaseConfigured()) {
      const { error } = await supabase
        .from('affiliates' as any)
        .upsert(mapAffiliateToRow(newAffiliate), { onConflict: 'email' });
      if (error) {
        console.error('Supabase applyAsAffiliate error:', error.message);
      }
    }

    return { success: true, affiliate: newAffiliate };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to submit partner application.' };
  }
}

export async function updateAffiliate(
  id: string,
  patch: Partial<Pick<Affiliate, 'status' | 'tier' | 'commissionRate' | 'saasCommissionRate' | 'notes'>>
): Promise<{ success: boolean; error?: string }> {
  try {
    const list = await getAffiliates();
    const idx = list.findIndex((a) => a.id === id);
    if (idx === -1) return { success: false, error: 'Partner not found.' };

    const updatedItem: Affiliate = {
      ...list[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    list[idx] = updatedItem;

    try {
      localStorage.setItem(STORAGE_KEYS.AFFILIATES, JSON.stringify(list));
    } catch {}

    if (isSupabaseConfigured()) {
      const { error } = await supabase
        .from('affiliates' as any)
        .upsert(mapAffiliateToRow(updatedItem), { onConflict: 'id' });
      if (error) {
        console.error('Supabase updateAffiliate error:', error.message);
      }
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to update partner.' };
  }
}

// ============================================================================
// REFERRALS & COMMISSIONS LEDGER
// ============================================================================

export async function getAffiliateReferrals(): Promise<AffiliateReferral[]> {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('affiliate_referrals' as any)
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && Array.isArray(data)) {
        const list = data.map(mapRowToReferral);
        try {
          localStorage.setItem(STORAGE_KEYS.REFERRALS, JSON.stringify(list));
        } catch {}
        return list;
      }
    } catch {}
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.REFERRALS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function recordReferralLead(input: {
  referralCode?: string | null;
  clientName: string;
  clientEmail?: string;
  clientPhone?: string;
  projectType?: string;
}): Promise<void> {
  const code = (input.referralCode || getActiveReferralCode() || '').trim().toUpperCase();
  if (!code) return;

  try {
    const affiliates = await getAffiliates();
    const partner = affiliates.find((a) => a.referralCode.toUpperCase() === code);

    // Self-referral fraud check
    let fraudFlag: string | undefined;
    if (partner) {
      const normPhone = (p?: string) => (p || '').replace(/\D/g, '').slice(-10);
      if (
        input.clientEmail &&
        partner.email.toLowerCase() === input.clientEmail.trim().toLowerCase()
      ) {
        fraudFlag = 'Self-referral: client email matches partner email';
      } else if (
        input.clientPhone &&
        normPhone(input.clientPhone) &&
        normPhone(input.clientPhone) === normPhone(partner.phone)
      ) {
        fraudFlag = 'Self-referral: client phone matches partner phone';
      }
    }

    const now = new Date().toISOString();
    const newReferral: AffiliateReferral = {
      id: crypto.randomUUID(),
      affiliateId: partner?.id,
      referralCode: code,
      clientName: input.clientName.trim(),
      clientEmail: input.clientEmail?.trim() || undefined,
      clientPhone: input.clientPhone?.trim() || undefined,
      projectType: input.projectType || 'Website Inquiry',
      dealValue: 0,
      commissionRate: partner?.commissionRate ?? 10,
      commissionAmount: 0,
      status: 'Lead',
      fraudFlag,
      createdAt: now,
      updatedAt: now,
    };

    const existing = await getAffiliateReferrals();
    try {
      localStorage.setItem(STORAGE_KEYS.REFERRALS, JSON.stringify([newReferral, ...existing]));
    } catch {}

    if (isSupabaseConfigured()) {
      await supabase
        .from('affiliate_referrals' as any)
        .insert(mapReferralToRow(newReferral));
    }
  } catch (err) {
    console.warn('recordReferralLead error:', err);
  }
}

export async function updateReferralDeal(
  id: string,
  patch: {
    dealValue?: number;
    commissionRate?: number;
    status?: ReferralStatus;
    payoutTxnId?: string;
    referralCode?: string;
  }
): Promise<{ success: boolean; error?: string }> {
  try {
    const list = await getAffiliateReferrals();
    const idx = list.findIndex((r) => r.id === id);
    if (idx === -1) return { success: false, error: 'Referral record not found.' };

    const cur = list[idx];
    const dealValue = patch.dealValue !== undefined ? patch.dealValue : cur.dealValue;
    const commissionRate =
      patch.commissionRate !== undefined ? patch.commissionRate : cur.commissionRate;
    const commissionAmount = Math.round((dealValue * commissionRate) / 100);
    const nextStatus = patch.status ?? cur.status;
    const paidAt =
      nextStatus === 'Paid' && !cur.paidAt ? new Date().toISOString() : cur.paidAt;

    const updatedItem: AffiliateReferral = {
      ...cur,
      ...patch,
      dealValue,
      commissionRate,
      commissionAmount,
      status: nextStatus,
      paidAt,
      updatedAt: new Date().toISOString(),
    };

    list[idx] = updatedItem;
    try {
      localStorage.setItem(STORAGE_KEYS.REFERRALS, JSON.stringify(list));
    } catch {}

    if (isSupabaseConfigured()) {
      const { error } = await supabase
        .from('affiliate_referrals' as any)
        .upsert(mapReferralToRow(updatedItem), { onConflict: 'id' });
      if (error) {
        console.error('Supabase updateReferralDeal error:', error.message);
      }
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to update referral.' };
  }
}

export async function createManualReferral(input: {
  affiliate: Affiliate;
  clientName: string;
  clientEmail?: string;
  clientPhone?: string;
  projectType: string;
  dealValue: number;
  status: ReferralStatus;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const now = new Date().toISOString();
    const commissionAmount = Math.round((input.dealValue * input.affiliate.commissionRate) / 100);
    const item: AffiliateReferral = {
      id: crypto.randomUUID(),
      affiliateId: input.affiliate.id,
      referralCode: input.affiliate.referralCode,
      clientName: input.clientName.trim(),
      clientEmail: input.clientEmail?.trim() || undefined,
      clientPhone: input.clientPhone?.trim() || undefined,
      projectType: input.projectType.trim(),
      dealValue: input.dealValue,
      commissionRate: input.affiliate.commissionRate,
      commissionAmount,
      status: input.status,
      createdAt: now,
      updatedAt: now,
    };

    const existing = await getAffiliateReferrals();
    try {
      localStorage.setItem(STORAGE_KEYS.REFERRALS, JSON.stringify([item, ...existing]));
    } catch {}

    if (isSupabaseConfigured()) {
      await supabase.from('affiliate_referrals' as any).insert(mapReferralToRow(item));
    }
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to add referral.' };
  }
}

// ============================================================================
// PROMO CODES
// ============================================================================

export async function getPromoCodes(): Promise<AffiliatePromoCode[]> {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('affiliate_promo_codes' as any)
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && Array.isArray(data)) {
        const list = data.map(mapRowToPromo);
        try {
          localStorage.setItem(STORAGE_KEYS.PROMOS, JSON.stringify(list));
        } catch {}
        return list;
      }
    } catch {}
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROMOS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function createPromoCode(input: {
  code: string;
  affiliate: Affiliate;
  discountPct: number;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const promo: AffiliatePromoCode = {
      id: crypto.randomUUID(),
      code: input.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, ''),
      affiliateId: input.affiliate.id,
      referralCode: input.affiliate.referralCode,
      discountPct: input.discountPct,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    const existing = await getPromoCodes();
    try {
      localStorage.setItem(STORAGE_KEYS.PROMOS, JSON.stringify([promo, ...existing]));
    } catch {}

    if (isSupabaseConfigured()) {
      await supabase.from('affiliate_promo_codes' as any).upsert(
        {
          id: promo.id,
          code: promo.code,
          affiliate_id: promo.affiliateId || null,
          referral_code: promo.referralCode,
          discount_pct: promo.discountPct,
          is_active: true,
        },
        { onConflict: 'code' }
      );
    }
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to create promo code.' };
  }
}

export async function togglePromoCode(id: string, isActive: boolean): Promise<void> {
  try {
    const existing = await getPromoCodes();
    const updated = existing.map((p) => (p.id === id ? { ...p, isActive } : p));
    localStorage.setItem(STORAGE_KEYS.PROMOS, JSON.stringify(updated));
    if (isSupabaseConfigured()) {
      await supabase
        .from('affiliate_promo_codes' as any)
        .update({ is_active: isActive })
        .eq('id', id);
    }
  } catch {}
}
