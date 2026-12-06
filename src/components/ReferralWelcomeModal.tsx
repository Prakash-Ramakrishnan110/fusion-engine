import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Tag,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  getAffiliateByEmailOrCode,
  recordReferralLead,
} from '@/portal/services/affiliateService';
import type { Affiliate } from '@/portal/types/affiliate';

interface ReferralWelcomeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  referralCode: string;
}

export const ReferralWelcomeModal: React.FC<ReferralWelcomeModalProps> = ({
  open,
  onOpenChange,
  referralCode,
}) => {
  const navigate = useNavigate();
  const [partner, setPartner] = useState<Affiliate | null>(null);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [projectType, setProjectType] = useState('Website / MVP');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open || !referralCode) return;
    setSubmitted(false);
    getAffiliateByEmailOrCode(referralCode)
      .then((res) => setPartner(res))
      .catch(() => setPartner(null));
  }, [open, referralCode]);

  const handleQuickSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientPhone.trim()) {
      toast.error('Please enter your Name and Phone / WhatsApp.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await recordReferralLead({
        referralCode,
        clientName: clientName.trim(),
        clientEmail: '',
        clientPhone: clientPhone.trim(),
        projectType,
        notes: 'Submitted via Partner QR Mini-Dashboard',
      });
      if (res.success) {
        setSubmitted(true);
        toast.success('Request received! Our founder team will reach out shortly.');
      } else {
        toast.error(res.error || 'Could not submit right now. Try WhatsApp below.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappText = encodeURIComponent(
    `Hi Fusion Engine! I scanned Partner ${partner?.fullName ? `${partner.fullName} (` : ''}${referralCode}${partner?.fullName ? ')' : ''}'s QR code and want to discuss a ${projectType} project.`
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 overflow-hidden border-slate-200 bg-white text-slate-900">
        <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-sky-500 to-emerald-500" />

        <div className="p-5 space-y-4">
          <DialogHeader className="space-y-2 text-left">
            <div className="flex items-center justify-between gap-2">
              <img
                src="/header-logo.png"
                alt="Fusion Engine Technology"
                className="h-6 w-auto object-contain"
              />
              <Badge
                variant="outline"
                className="border-emerald-200 bg-emerald-50 text-emerald-700 text-[10px] gap-1"
              >
                <ShieldCheck className="w-3 h-3" />
                Verified Partner
              </Badge>
            </div>

            <DialogTitle className="text-lg font-bold text-slate-900 pt-1">
              {partner ? `Invited by ${partner.fullName}` : 'Partner Referral Active'}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-600">
              Partner ID: <span className="font-mono font-semibold text-blue-700">{referralCode}</span>
              {partner ? ` • ${partner.tier} Partner` : ''} — Priority 14-day MVP consultation &amp; partner perks applied.
            </DialogDescription>
          </DialogHeader>

          {/* Perk strip */}
          <div className="flex items-center gap-2 rounded-lg bg-blue-50/70 border border-blue-100 px-3 py-2 text-xs text-blue-900">
            <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
            <span>90-day partner priority &amp; direct founder call unlocked.</span>
          </div>

          {/* Quick 10-second Callback Form */}
          {submitted ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-center space-y-1.5">
              <CheckCircle2 className="w-7 h-7 text-emerald-600 mx-auto" />
              <div className="text-sm font-bold text-emerald-900">
                Callback Request Sent!
              </div>
              <div className="text-xs text-emerald-700">
                Tagged to Partner <span className="font-mono font-semibold">{referralCode}</span>. We&apos;ll message you on WhatsApp soon.
              </div>
            </div>
          ) : (
            <form onSubmit={handleQuickSubmit} className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
              <div className="text-xs font-semibold text-slate-800">
                Request a 10-Second Callback
              </div>
              <Input
                placeholder="Your Name *"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="h-9 bg-white text-xs"
                required
              />
              <Input
                placeholder="WhatsApp / Phone Number *"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                className="h-9 bg-white text-xs"
                required
              />
              <Select value={projectType} onValueChange={setProjectType}>
                <SelectTrigger className="h-9 bg-white text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Website / MVP">Website / Startup MVP (14 Days)</SelectItem>
                  <SelectItem value="Mobile App">Mobile App (iOS / Android)</SelectItem>
                  <SelectItem value="AI / Automation">AI Agent / Automation</SelectItem>
                  <SelectItem value="SaaS / Custom Software">SaaS / Custom Software</SelectItem>
                </SelectContent>
              </Select>
              <Button
                type="submit"
                disabled={submitting}
                className="w-full h-9 text-xs bg-blue-600 hover:bg-blue-700 text-white gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                {submitting ? 'Sending...' : 'Request Priority Callback'}
              </Button>
            </form>
          )}

          {/* 1-Tap Quick Actions */}
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => window.open(`https://wa.me/916369884331?text=${whatsappText}`, '_blank')}
              className="h-9 text-xs gap-1.5 border-emerald-200 text-emerald-700 hover:bg-emerald-50"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp Now
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onOpenChange(false);
                navigate('/pricing');
              }}
              className="h-9 text-xs gap-1.5"
            >
              <Tag className="w-3.5 h-3.5 text-blue-600" />
              View Pricing
            </Button>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="w-full h-8 text-xs text-slate-500 hover:text-slate-900 gap-1"
          >
            Explore Full Website <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
