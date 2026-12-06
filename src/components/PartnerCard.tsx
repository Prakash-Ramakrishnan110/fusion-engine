import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Check, Copy, Download, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import type { Affiliate } from '@/portal/types/affiliate';

interface PartnerCardProps {
  partner: Affiliate;
  partnerLink: string;
  qrDataUrl: string;
}

const TIER_STYLES: Record<Affiliate['tier'], { badge: string; stripe: string }> = {
  Starter: {
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    stripe: 'from-blue-600 via-sky-500 to-emerald-500',
  },
  Growth: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    stripe: 'from-emerald-600 via-teal-500 to-blue-600',
  },
  Elite: {
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    stripe: 'from-amber-500 via-orange-500 to-blue-600',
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

  const loadImage = (src: string) =>
    new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });

  const handleDownloadPng = async () => {
    setDownloading(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 680;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Crisp white background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 1200, 680);

      // Subtle outer border
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 4;
      ctx.strokeRect(16, 16, 1168, 648);

      // Top brand accent bar
      const barGrad = ctx.createLinearGradient(16, 16, 1184, 16);
      barGrad.addColorStop(0, '#2563EB');
      barGrad.addColorStop(0.55, '#0EA5E9');
      barGrad.addColorStop(1, '#10B981');
      ctx.fillStyle = barGrad;
      ctx.fillRect(16, 16, 1168, 12);

      // Load and draw Fusion Engine logo
      const logoImg = await loadImage('/header-logo.png');
      if (logoImg) {
        const logoH = 54;
        const logoW = (logoImg.width / logoImg.height) * logoH;
        ctx.drawImage(logoImg, 68, 56, logoW, logoH);
      } else {
        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 28px sans-serif';
        ctx.fillText('FUSION ENGINE TECHNOLOGY', 68, 92);
      }

      ctx.fillStyle = '#64748B';
      ctx.font = '18px sans-serif';
      ctx.fillText(`OFFICIAL ${partner.tier.toUpperCase()} PARTNER CREDENTIAL`, 68, 136);

      // Status pill
      const isActive = partner.status === 'Active';
      ctx.fillStyle = isActive ? '#ECFDF5' : '#FFFBEB';
      ctx.fillRect(930, 62, 200, 44);
      ctx.strokeStyle = isActive ? '#A7F3D0' : '#FDE68A';
      ctx.lineWidth = 2;
      ctx.strokeRect(930, 62, 200, 44);
      ctx.fillStyle = isActive ? '#047857' : '#B45309';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(`● ${partner.status.toUpperCase()}`, 965, 91);

      // Divider
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(68, 162);
      ctx.lineTo(1132, 162);
      ctx.stroke();

      // Partner Name & details
      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 46px sans-serif';
      ctx.fillText(partner.fullName, 68, 248);

      ctx.fillStyle = '#1D4ED8';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(`Partner ID: ${partner.referralCode}`, 68, 302);

      ctx.fillStyle = '#334155';
      ctx.font = '24px sans-serif';
      ctx.fillText(
        `Commission: ${partner.commissionRate}% Project  •  ${partner.saasCommissionRate}% Recurring SaaS`,
        68,
        372
      );
      ctx.fillStyle = '#475569';
      ctx.fillText('Attribution: 90-Day Referral Cookie Window', 68, 418);
      ctx.fillText(`Member Since: ${memberSince}`, 68, 464);

      // QR frame
      if (qrDataUrl) {
        const qrImg = await loadImage(qrDataUrl);
        if (qrImg) {
          ctx.fillStyle = '#F8FAFC';
          ctx.fillRect(885, 205, 240, 240);
          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = 2;
          ctx.strokeRect(885, 205, 240, 240);
          ctx.drawImage(qrImg, 900, 220, 210, 210);
          ctx.fillStyle = '#64748B';
          ctx.font = '16px sans-serif';
          ctx.fillText('Scan to visit via referral', 915, 472);
        }
      }

      // Footer link bar
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(68, 530, 1064, 78);
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2;
      ctx.strokeRect(68, 530, 1064, 78);
      ctx.fillStyle = '#0F172A';
      ctx.font = '22px sans-serif';
      ctx.fillText(partnerLink, 96, 577);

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
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-lg">
        {/* Top brand accent bar */}
        <div className={`h-1.5 w-full bg-gradient-to-r ${style.stripe}`} />

        <div className="p-5">
          {/* Header with official logo */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
            <div>
              <img
                src="/header-logo.png"
                alt="Fusion Engine Technology"
                className="h-7 w-auto object-contain"
              />
              <div className="text-[11px] font-medium text-slate-500 mt-1">
                Official Partner Credential
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className={`border text-[10px] font-bold uppercase ${style.badge}`}>
                {partner.tier} Tier
              </Badge>
              <Badge
                variant="outline"
                className={
                  partner.status === 'Active'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 text-[10px]'
                    : 'border-amber-200 bg-amber-50 text-amber-700 text-[10px]'
                }
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                    partner.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'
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
                <div className="text-lg font-bold tracking-tight text-slate-900 truncate">
                  {partner.fullName}
                </div>
                <div className="text-xs font-semibold tracking-wide text-blue-700 mt-0.5">
                  Partner ID: {partner.referralCode}
                </div>
              </div>

              <div className="space-y-1 text-xs text-slate-600">
                <div>
                  Commission:{' '}
                  <span className="font-semibold text-slate-900">
                    {partner.commissionRate}% Project &bull; {partner.saasCommissionRate}% SaaS
                  </span>
                </div>
                <div>Attribution: 90-Day Cookie &bull; Since {memberSince}</div>
              </div>
            </div>

            {qrDataUrl && (
              <div className="shrink-0 self-center sm:self-auto text-center">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-1.5 shadow-sm">
                  <img src={qrDataUrl} alt="Partner QR" className="w-24 h-24 rounded-md bg-white" />
                </div>
                <div className="text-[10px] text-slate-500 mt-1">Scan to Visit</div>
              </div>
            )}
          </div>

          {/* Link Bar */}
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 border border-slate-200">
            <span className="flex-1 text-[11px] font-medium text-slate-700 truncate">
              {partnerLink}
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleCopy}
              className="h-7 px-2.5 text-xs gap-1 shrink-0 bg-white"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>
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
