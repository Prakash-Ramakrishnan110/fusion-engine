import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import usePageMeta from '@/hooks/usePageMeta';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import { toast } from 'sonner';
import {
  Handshake,
  TrendingUp,
  Copy,
  Check,
  QrCode,
  Sparkles,
  IndianRupee,
  MousePointerClick,
  Users,
  CheckCircle2,
  Clock,
  Search,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import {
  applyAsAffiliate,
  getAffiliateByEmailOrCode,
  getAffiliateReferrals,
} from '@/portal/services/affiliateService';
import type { Affiliate, AffiliateReferral, AffiliateTier } from '@/portal/types/affiliate';
import { AFFILIATE_TIERS } from '@/portal/types/affiliate';

const PartnersPage: React.FC = () => {
  usePageMeta(
    'Partner & Affiliate Program',
    '🤝',
    'Earn 10%–20% commission on MVP & custom software deals and up to 25% recurring on SaaS referrals with Fusion Engine Technology.'
  );

  // Calculator state
  const [calcDealValue, setCalcDealValue] = useState<number>(75000);
  const [calcDealsCount, setCalcDealsCount] = useState<number>(4);
  const [calcTier, setCalcTier] = useState<AffiliateTier>('Growth');

  // Application form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [upiOrBank, setUpiOrBank] = useState('');
  const [channel, setChannel] = useState('Tech Creator / Influencer');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Partner lookup / self-serve dashboard
  const [lookupQuery, setLookupQuery] = useState('');
  const [partner, setPartner] = useState<Affiliate | null>(null);
  const [partnerReferrals, setPartnerReferrals] = useState<AffiliateReferral[]>([]);
  const [lookingUp, setLookingUp] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const selectedTierInfo = AFFILIATE_TIERS[calcTier];
  const quarterlyEarnings = Math.round(
    (calcDealValue * selectedTierInfo.projectRate) / 100 * calcDealsCount
  );
  const annualEarnings = quarterlyEarnings * 4;

  const partnerLink = partner
    ? `${window.location.origin}/?ref=${encodeURIComponent(partner.referralCode)}`
    : '';

  useEffect(() => {
    if (!partnerLink) {
      setQrDataUrl('');
      return;
    }
    QRCode.toDataURL(partnerLink, {
      width: 220,
      margin: 1,
      color: { dark: '#0B1F3A', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [partnerLink]);

  const loadPartnerDashboard = async (query: string) => {
    if (!query.trim()) return;
    setLookingUp(true);
    try {
      const found = await getAffiliateByEmailOrCode(query);
      if (!found) {
        toast.error('No partner found with that email or referral code.');
        setPartner(null);
        setPartnerReferrals([]);
        return;
      }
      setPartner(found);
      const allRefs = await getAffiliateReferrals();
      setPartnerReferrals(
        allRefs.filter(
          (r) =>
            r.affiliateId === found.id ||
            r.referralCode.toUpperCase() === found.referralCode.toUpperCase()
        )
      );
    } finally {
      setLookingUp(false);
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      toast.error('Please fill in Name, Email, and Phone.');
      return;
    }
    setSubmitting(true);
    const res = await applyAsAffiliate({
      fullName,
      email,
      phone,
      upiOrBank,
      channel,
      notes,
    });
    setSubmitting(false);

    if (res.success && res.affiliate) {
      toast.success('Partner application submitted! Your referral link is ready below.');
      setPartner(res.affiliate);
      setLookupQuery(res.affiliate.referralCode);
      setPartnerReferrals([]);
      setFullName('');
      setEmail('');
      setPhone('');
      setUpiOrBank('');
      setNotes('');
    } else {
      toast.error(res.error || 'Could not submit application.');
    }
  };

  const handleCopy = () => {
    if (!partnerLink) return;
    navigator.clipboard.writeText(partnerLink);
    setCopiedLink(true);
    toast.success('Referral link copied!');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const totalPaid = partnerReferrals
    .filter((r) => r.status === 'Paid')
    .reduce((acc, r) => acc + r.commissionAmount, 0);
  const totalApproved = partnerReferrals
    .filter((r) => r.status === 'Approved' || r.status === 'Client Paid')
    .reduce((acc, r) => acc + r.commissionAmount, 0);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        {/* Hero */}
        <section className="container mx-auto px-4 max-w-6xl mb-14 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 text-xs font-semibold mb-4">
            <Handshake className="w-3.5 h-3.5" />
            Fusion Engine Affiliate &amp; Partner Program
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold font-serif tracking-tight mb-4">
            Refer Clients. Earn <span className="text-blue-600">10%–25%</span> Commission.
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
            Partner with Fusion Engine Technology. Share your unique link with startups, businesses, or restaurants — earn milestone-backed commissions on custom MVPs, mobile apps, AI automation, and recurring SaaS.
          </p>
        </section>

        {/* 3 Tier Cards */}
        <section className="container mx-auto px-4 max-w-6xl mb-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(Object.keys(AFFILIATE_TIERS) as AffiliateTier[]).map((tierKey) => {
              const t = AFFILIATE_TIERS[tierKey];
              const isPopular = tierKey === 'Growth';
              return (
                <Card
                  key={tierKey}
                  className={`relative border ${
                    isPopular ? 'border-blue-600 shadow-lg' : 'border-border/70'
                  }`}
                >
                  {isPopular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wider">
                      Most Popular
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle className="text-lg font-serif">{t.label}</CardTitle>
                    <CardDescription className="text-xs">{t.minDeals}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-bold text-blue-600">{t.projectRate}%</span>
                      <span className="text-xs text-muted-foreground">per custom project</span>
                    </div>
                    <div className="text-xs text-muted-foreground space-y-1.5 pt-2 border-t">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>
                          <strong>{t.saasRate}%</strong> recurring on SaaS referrals
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>
                          Up to <strong>{t.maxClientDiscount}%</strong> client promo discount
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>90-day link attribution window</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Earnings Calculator */}
        <section className="container mx-auto px-4 max-w-6xl mb-16">
          <Card className="bg-slate-950 text-white border-0 shadow-xl">
            <CardContent className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-5">
                <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                  <TrendingUp className="w-4 h-4" />
                  Commission Calculator
                </div>
                <h2 className="text-2xl font-bold font-serif">Estimate Your Partner Income</h2>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">Average Project Deal Size</span>
                    <span className="font-mono font-bold text-white">
                      ₹{calcDealValue.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={25000}
                    max={500000}
                    step={25000}
                    value={calcDealValue}
                    onChange={(e) => setCalcDealValue(Number(e.target.value))}
                    className="w-full accent-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">Closed Clients per Quarter</span>
                    <span className="font-mono font-bold text-white">{calcDealsCount} clients</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={15}
                    step={1}
                    value={calcDealsCount}
                    onChange={(e) => setCalcDealsCount(Number(e.target.value))}
                    className="w-full accent-blue-500"
                  />
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {(['Starter', 'Growth', 'Elite'] as AffiliateTier[]).map((tk) => (
                    <Button
                      key={tk}
                      type="button"
                      size="sm"
                      variant={calcTier === tk ? 'default' : 'outline'}
                      onClick={() => setCalcTier(tk)}
                      className={
                        calcTier === tk
                          ? 'bg-blue-600 hover:bg-blue-700 text-white text-xs'
                          : 'border-white/20 text-slate-200 hover:bg-white/10 text-xs bg-transparent'
                      }
                    >
                      {tk} ({AFFILIATE_TIERS[tk].projectRate}%)
                    </Button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 bg-white/5 border border-white/10 rounded-xl p-6 space-y-4">
                <div>
                  <div className="text-xs text-slate-400">Quarterly Payout</div>
                  <div className="text-3xl sm:text-4xl font-bold text-emerald-400 font-mono">
                    ₹{quarterlyEarnings.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="pt-3 border-t border-white/10">
                  <div className="text-xs text-slate-400">Projected Annual Earnings</div>
                  <div className="text-xl font-bold text-white font-mono">
                    ₹{annualEarnings.toLocaleString('en-IN')} / year
                  </div>
                </div>
                <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  Paid via UPI / Bank Transfer within 14 days of client invoice settlement.
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Application Form + Partner Lookup */}
        <section className="container mx-auto px-4 max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Apply */}
          <Card className="lg:col-span-6 border border-border/70">
            <CardHeader>
              <CardTitle className="text-xl font-serif flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-600" />
                Join as a Partner
              </CardTitle>
              <CardDescription className="text-xs">
                Apply in 30 seconds to get your referral code and partner link.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleApply} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Full Name *</label>
                    <Input
                      required
                      placeholder="Rahul Sharma"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Email *</label>
                    <Input
                      required
                      type="email"
                      placeholder="rahul@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">WhatsApp / Phone *</label>
                    <Input
                      required
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">UPI ID / Payout Account</label>
                    <Input
                      placeholder="rahul@okaxis"
                      value={upiOrBank}
                      onChange={(e) => setUpiOrBank(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold">How will you refer clients?</label>
                  <Select value={channel} onValueChange={setChannel}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Tech Creator / Influencer">Tech Creator / Influencer</SelectItem>
                      <SelectItem value="Agency / Freelancer">Design or Marketing Agency / Freelancer</SelectItem>
                      <SelectItem value="Campus / Alumni Ambassador">College / Internship Alumni Ambassador</SelectItem>
                      <SelectItem value="B2B Sales Partner">B2B Sales / Business Consultant</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold">Audience / Notes (Optional)</label>
                  <Input
                    placeholder="e.g. LinkedIn network of 5k founders"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                >
                  {submitting ? 'Generating Partner Link...' : 'Get My Referral Link'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Right: Self-Serve Partner Dashboard */}
          <Card className="lg:col-span-6 border border-border/70">
            <CardHeader>
              <CardTitle className="text-xl font-serif flex items-center gap-2">
                <QrCode className="w-5 h-5 text-blue-600" />
                Partner Dashboard &amp; Tracker
              </CardTitle>
              <CardDescription className="text-xs">
                Already applied? Enter your Email or Referral Code to check clicks, leads &amp; payouts.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Enter email or referral code (e.g. RAHUL123)"
                  value={lookupQuery}
                  onChange={(e) => setLookupQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadPartnerDashboard(lookupQuery)}
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={lookingUp}
                  onClick={() => loadPartnerDashboard(lookupQuery)}
                  className="gap-1.5 shrink-0"
                >
                  <Search className="w-4 h-4" />
                  Check
                </Button>
              </div>

              {partner ? (
                <div className="space-y-4 pt-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-muted/50 border">
                    <div>
                      <div className="text-sm font-bold">{partner.fullName}</div>
                      <div className="text-xs text-muted-foreground">
                        {partner.tier} Tier &bull; {partner.commissionRate}% project / {partner.saasCommissionRate}% SaaS
                      </div>
                    </div>
                    <Badge
                      variant={
                        partner.status === 'Active'
                          ? 'default'
                          : partner.status === 'Rejected'
                          ? 'destructive'
                          : 'secondary'
                      }
                    >
                      {partner.status}
                    </Badge>
                  </div>

                  {/* Link + QR */}
                  <div className="flex flex-col sm:flex-row gap-3 items-center p-3 rounded-lg border bg-card">
                    {qrDataUrl && (
                      <img
                        src={qrDataUrl}
                        alt="Partner QR"
                        className="w-20 h-20 rounded border p-1 bg-white shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0 w-full space-y-2">
                      <div className="text-[11px] font-semibold text-muted-foreground">
                        Your Referral Link (Code: <span className="font-mono text-foreground">{partner.referralCode}</span>)
                      </div>
                      <div className="flex items-center gap-2">
                        <code className="flex-1 text-[11px] bg-muted px-2 py-1.5 rounded truncate font-mono">
                          {partnerLink}
                        </code>
                        <Button size="sm" variant="outline" onClick={handleCopy} className="h-8 gap-1 shrink-0">
                          {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          {copiedLink ? 'Copied' : 'Copy'}
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Metrics */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2.5 rounded-lg border bg-muted/20">
                      <div className="text-[10px] text-muted-foreground flex items-center justify-center gap-1">
                        <MousePointerClick className="w-3 h-3" /> Clicks
                      </div>
                      <div className="text-lg font-bold font-mono">{partner.totalClicks}</div>
                    </div>
                    <div className="p-2.5 rounded-lg border bg-muted/20">
                      <div className="text-[10px] text-muted-foreground flex items-center justify-center gap-1">
                        <Users className="w-3 h-3" /> Leads
                      </div>
                      <div className="text-lg font-bold font-mono">{partnerReferrals.length}</div>
                    </div>
                    <div className="p-2.5 rounded-lg border bg-muted/20">
                      <div className="text-[10px] text-muted-foreground flex items-center justify-center gap-1">
                        <IndianRupee className="w-3 h-3" /> Earned
                      </div>
                      <div className="text-lg font-bold font-mono text-emerald-600">
                        ₹{(totalPaid + totalApproved).toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  {partnerReferrals.length > 0 && (
                    <div className="border rounded-lg divide-y max-h-48 overflow-auto">
                      {partnerReferrals.map((r) => (
                        <div key={r.id} className="p-2.5 flex items-center justify-between text-xs">
                          <div>
                            <div className="font-semibold">{r.clientName}</div>
                            <div className="text-[11px] text-muted-foreground">{r.projectType}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-mono font-bold">
                              ₹{r.commissionAmount.toLocaleString('en-IN')}
                            </div>
                            <Badge variant="outline" className="text-[10px]">
                              {r.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-6 text-center text-xs text-muted-foreground border rounded-lg bg-muted/20">
                  <Share2 className="w-6 h-6 mx-auto mb-2 opacity-40" />
                  Apply on the left or enter your email/code above to view your live referral stats &amp; QR code.
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default PartnersPage;
