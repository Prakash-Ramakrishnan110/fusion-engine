import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Check, Copy, Download, Share2, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import type { Affiliate } from '@/portal/types/affiliate';

interface PartnerCardProps {
  partner: Affiliate;
  partnerLink: string;
  qrDataUrl: string;
}

const TIER_STYLES: Record<Affiliate['tier'], { badge: string; accent: string }> = {
  Starter: {
    badge: 'bg-blue-500/20 text-blue-200 border-blue-400/40',
    accent: 'from-slate-900 via-[#0B1930] to-[#0F274A]',
  },
  Growth: {
    badge: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
    accent: 'from-slate-950 via-[#091E2C] to-[#0B2E36]',
  },
  Elite: {
    badge: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
    accent: 'from-slate-950 via-[#1A1628] to-[#2B1F10]',
  },
};

export const PartnerCard: React.FC<PartnerCardProps> = ({
  partner,
  partnerLink,
  qrDataUrl,
}) => {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const style = TIER_STYLES[partner.tier] || TIER_STYLES.Starter;
  const memberSince = partner.createdAt
    ? new Date(partner.createdAt).toLocaleDateString('en-IN', {
        month: 'short',
        year: 'numeric',
      })
    : '2026';

  const handleCopy = () => {
    navigator.clipboard.writeText(partnerLink);
    setCopied(true);
    toast.success('Referral link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPng = async () => {
    setDownloading(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 680;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Background gradient
      const grad = ctx.createLinearGradient(0, 0, 1200, 680);
      grad.addColorStop(0, '#070E1C');
      grad.addColorStop(0.55, '#0D1E38');
      grad.addColorStop(1, '#0C2D3D');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1200, 680);

      // Border accent
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 4;
      ctx.strokeRect(20, 20, 1160, 640);

      // Header text
      ctx.fillStyle = '#38BDF8';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('FUSION ENGINE TECHNOLOGY', 68, 86);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '18px sans-serif';
      ctx.fillText(`OFFICIAL ${partner.tier.toUpperCase()} PARTNER CARD`, 68, 118);

      // Status pill
      ctx.fillStyle = partner.status === 'Active' ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)';
      ctx.fillRect(930, 56, 200, 44);
      ctx.fillStyle = partner.status === 'Active' ? '#34D399' : '#FBBF24';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(`● ${partner.status.toUpperCase()}`, 965, 85);

      // Divider
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(68, 152);
      ctx.lineTo(1132, 152);
      ctx.stroke();

      // Partner Name & details
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 46px sans-serif';
      ctx.fillText(partner.fullName.toUpperCase(), 68, 240);

      ctx.fillStyle = '#34D399';
      ctx.font = 'bold 26px monospace';
      ctx.fillText(`Partner ID: ${partner.referralCode}`, 68, 294);

      ctx.fillStyle = '#CBD5E1';
      ctx.font = '24px sans-serif';
      ctx.fillText(
        `Commission: ${partner.commissionRate}% Project  •  ${partner.saasCommissionRate}% Recurring SaaS`,
        68,
        365
      );
      ctx.fillText('Attribution: 90-Day Referral Cookie Window', 68, 412);
      ctx.fillText(`Member Since: ${memberSince}`, 68, 459);

      // QR frame
      if (qrDataUrl) {
        const img = new Image();
        img.src = qrDataUrl;
        await new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(885, 205, 240, 240);
        ctx.drawImage(img, 900, 220, 210, 210);
        ctx.fillStyle = '#94A3B8';
        ctx.font = '16px sans-serif';
        ctx.fillText('Scan to visit via referral', 915, 472);
      }

      // Footer bar
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(68, 530, 1064, 80);
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '22px monospace';
      ctx.fillText(partnerLink, 96, 578);

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `FusionEngine-Partner-Card-${partner.referralCode}.png`;
      a.click();
      toast.success('Partner Card PNG downloaded!');
    } finally {
      setDownloading(false);
    }
  };

  const shareText = encodeURIComponent(
    `Partnering with Fusion Engine Technology for Web, App, AI & SaaS engineering. Start your project here: ${partnerLink}`
  );

  return (
    <div className="space-y-3">
      <div
        className={`relative overflow-hidden rounded-2xl border border-sky-400/25 bg-gradient-to-br ${style.accent} p-5 text-white shadow-xl`}
      >
        <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full bg-sky-400/10 blur-2xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-10 h-32 w-32 rounded-full bg-emerald-400/10 blur-2xl pointer-events-none" />

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-sky-300 uppercase">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Fusion Engine Technology
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">
              Official Partner Credential
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={`border text-[10px] font-bold uppercase ${style.badge}`}>
              {partner.tier} Tier
            </Badge>
            <Badge
              variant="outline"
              className={
                partner.status === 'Active'
                  ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300 text-[10px]'
                  : 'border-amber-400/40 bg-amber-500/15 text-amber-200 text-[10px]'
              }
            >
              <span
                className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                  partner.status === 'Active' ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              {partner.status}
            </Badge>
          </div>
        </div>

        {/* Body */}
        <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div>
              <div className="text-lg font-bold tracking-tight text-white truncate">
                {partner.fullName}
              </div>
              <div className="text-xs font-mono text-emerald-300 mt-0.5">
                Partner ID: {partner.referralCode}
              </div>
            </div>

            <div className="space-y-1 text-xs text-slate-300">
              <div>
                Commission:{' '}
                <span className="font-semibold text-white">
                  {partner.commissionRate}% Project &bull; {partner.saasCommissionRate}% SaaS
                </span>
              </div>
              <div>Attribution: 90-Day Cookie &bull; Since {memberSince}</div>
            </div>
          </div>

          {qrDataUrl && (
            <div className="shrink-0 self-center sm:self-auto text-center">
              <div className="rounded-xl bg-white p-1.5 shadow-md">
                <img src={qrDataUrl} alt="Partner QR" className="w-24 h-24 rounded-md" />
              </div>
              <div className="text-[10px] text-slate-300 mt-1">Scan to Visit</div>
            </div>
          )}
        </div>

        {/* Link Bar */}
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 border border-white/10">
          <code className="flex-1 text-[11px] font-mono text-slate-100 truncate">
            {partnerLink}
          </code>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={handleCopy}
            className="h-7 px-2.5 text-xs gap-1 shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </Button>
        </div>
      </div>

      {/* Download & Share Actions */}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={downloading}
          onClick={handleDownloadPng}
          className="flex-1 min-w-[140px] gap-1.5 text-xs"
        >
          <Download className="w-3.5 h-3.5" />
          {downloading ? 'Generating...' : 'Download Card PNG'}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => window.open(`https://wa.me/?text=${shareText}`, '_blank')}
          className="gap-1.5 text-xs"
        >
          <Share2 className="w-3.5 h-3.5 text-emerald-600" />
          WhatsApp
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() =>
            window.open(
              `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(partnerLink)}`,
              '_blank'
            )
          }
          className="gap-1.5 text-xs"
        >
          <Share2 className="w-3.5 h-3.5 text-blue-600" />
          LinkedIn
        </Button>
      </div>
    </div>
  );
};
