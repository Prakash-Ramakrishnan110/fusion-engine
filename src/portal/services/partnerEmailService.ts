import emailjs from '@emailjs/browser';
import type { Affiliate } from '../types/affiliate';
import { EMAIL_CONFIG } from './recruitmentEmailService';

export const PARTNER_PORTAL_BASE = 'https://fusionengine.in';

export function buildPartnerLinks(referralCode: string) {
  const code = encodeURIComponent(referralCode);
  return {
    referralLink: `${PARTNER_PORTAL_BASE}/?ref=${code}`,
    partnerCardLink: `${PARTNER_PORTAL_BASE}/partners?code=${code}`,
  };
}

export function getPartnerApprovalEmailTemplate(affiliate: Affiliate): {
  subject: string;
  body: string;
} {
  const { referralLink, partnerCardLink } = buildPartnerLinks(affiliate.referralCode);
  const subject = `Welcome to Fusion Engine Partner Program! Your Partner Kit [${affiliate.referralCode}]`;

  const body = `FUSION ENGINE TECHNOLOGY — PARTNER & AFFILIATE PROGRAM
SUBJECT: ${subject}

Dear ${affiliate.fullName},

Congratulations! Your application to the Fusion Engine Partner & Affiliate Program has been APPROVED.

Your official Partner ID, Referral Link, and Digital Partner Card are now live and ready to share.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📌 YOUR PARTNER DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Partner Name:      ${affiliate.fullName}
• Partner ID / Code: ${affiliate.referralCode}
• Partner Tier:      ${affiliate.tier} Partner
• Commission Rate:   ${affiliate.commissionRate}% on Client Projects | ${affiliate.saasCommissionRate}% on Recurring SaaS
• Cookie Window:     90-Day Referral Attribution
• Status:            Active

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔗 YOUR OFFICIAL LINKS (fusionengine.in)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Your Shareable Referral Link (send this to clients):
   ${referralLink}

2. Your Digital Partner Card, QR Code & Live Earnings Dashboard:
   ${partnerCardLink}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 HOW TO START EARNING
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Open your Digital Partner Card link above to download your official Partner Card PNG and scannable QR code.
2. Share your referral link (${referralLink}) with founders, startups, and businesses needing Web/App/AI development or SaaS products.
3. Every lead who visits through your link or submits the contact form within 90 days is automatically credited to your Partner ID.
4. Payouts are settled directly via UPI or Bank Transfer once client milestones clear.

Welcome aboard! If you need custom pitch decks or co-branded proposals for a warm lead, reply to this email anytime.

Warm regards,
Partnerships & Growth Team
${EMAIL_CONFIG.COMPANY_NAME}
🌐 ${PARTNER_PORTAL_BASE}
✉️ ${EMAIL_CONFIG.COMPANY_EMAIL}`.trim();

  return { subject, body };
}

export async function sendPartnerEmail(payload: {
  toEmail: string;
  toName: string;
  referralCode: string;
  subject: string;
  body: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    emailjs.init(EMAIL_CONFIG.PUBLIC_KEY);
    const templateParams = {
      to_email: payload.toEmail,
      email: payload.toEmail,
      to_name: payload.toName,
      from_name: EMAIL_CONFIG.COMPANY_NAME,
      reply_to: EMAIL_CONFIG.COMPANY_EMAIL,
      subject: payload.subject,
      message: payload.body,
      body: payload.body,
      reference_code: payload.referralCode,
      role_title: 'Official Growth Partner',
      status: 'Active',
    };

    await emailjs.send(
      EMAIL_CONFIG.SERVICE_ID,
      EMAIL_CONFIG.TEMPLATE_ID,
      templateParams,
      EMAIL_CONFIG.PUBLIC_KEY
    );
    return { success: true };
  } catch (err: any) {
    console.error('Partner EmailJS send error:', err);
    return {
      success: false,
      error: err?.text || err?.message || 'EmailJS delivery failed',
    };
  }
}

export function generatePartnerGmailUrl(toEmail: string, subject: string, body: string): string {
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: toEmail,
    su: subject,
    body,
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}
