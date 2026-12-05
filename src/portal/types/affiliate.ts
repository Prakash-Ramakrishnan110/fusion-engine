export type AffiliateTier = 'Starter' | 'Growth' | 'Elite';
export type AffiliateStatus = 'Pending' | 'Active' | 'Paused' | 'Rejected';
export type ReferralStatus = 'Lead' | 'Qualified' | 'Client Paid' | 'Approved' | 'Paid' | 'Rejected';

export interface Affiliate {
  id: string;
  referralCode: string;
  fullName: string;
  email: string;
  phone: string;
  upiOrBank?: string;
  channel: string;
  tier: AffiliateTier;
  commissionRate: number; // One-time project %
  saasCommissionRate: number; // Recurring SaaS %
  status: AffiliateStatus;
  totalClicks: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AffiliateReferral {
  id: string;
  affiliateId?: string;
  referralCode: string;
  clientName: string;
  clientEmail?: string;
  clientPhone?: string;
  projectType: string;
  dealValue: number;
  commissionRate: number;
  commissionAmount: number;
  status: ReferralStatus;
  payoutTxnId?: string;
  fraudFlag?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AffiliatePromoCode {
  id: string;
  code: string;
  affiliateId?: string;
  referralCode: string;
  discountPct: number;
  isActive: boolean;
  createdAt: string;
}

export const AFFILIATE_TIERS: Record<
  AffiliateTier,
  {
    label: string;
    minDeals: string;
    projectRate: number;
    saasRate: number;
    maxClientDiscount: number;
  }
> = {
  Starter: {
    label: 'Starter Partner',
    minDeals: '0–2 closed deals / quarter',
    projectRate: 10,
    saasRate: 15,
    maxClientDiscount: 5,
  },
  Growth: {
    label: 'Growth Partner',
    minDeals: '3–6 closed deals / quarter',
    projectRate: 15,
    saasRate: 20,
    maxClientDiscount: 10,
  },
  Elite: {
    label: 'Elite / Agency Partner',
    minDeals: '7+ closed deals / quarter',
    projectRate: 20,
    saasRate: 25,
    maxClientDiscount: 10,
  },
};
