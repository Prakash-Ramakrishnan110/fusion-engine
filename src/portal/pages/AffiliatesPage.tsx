import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  Users,
  MousePointerClick,
  IndianRupee,
  CheckCircle2,
  XCircle,
  PauseCircle,
  AlertTriangle,
  Plus,
  Copy,
  Tag,
  Wallet,
  RefreshCw,
  ExternalLink,
  Mail,
} from 'lucide-react';
import { PartnerEmailModal } from '../components/PartnerEmailModal';
import {
  getAffiliates,
  getAffiliateReferrals,
  getPromoCodes,
  updateAffiliate,
  updateReferralDeal,
  createManualReferral,
  createPromoCode,
  togglePromoCode,
} from '../services/affiliateService';
import type {
  Affiliate,
  AffiliatePromoCode,
  AffiliateReferral,
  AffiliateTier,
  ReferralStatus,
} from '../types/affiliate';
import { AFFILIATE_TIERS } from '../types/affiliate';

export const AffiliatesPage: React.FC = () => {
  const [affiliates, setAffiliates] = useState<Affiliate[]>([]);
  const [referrals, setReferrals] = useState<AffiliateReferral[]>([]);
  const [promos, setPromos] = useState<AffiliatePromoCode[]>([]);
  const [loading, setLoading] = useState(true);

  // Manual referral form
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualAffiliateId, setManualAffiliateId] = useState('');
  const [manualClientName, setManualClientName] = useState('');
  const [manualClientEmail, setManualClientEmail] = useState('');
  const [manualClientPhone, setManualClientPhone] = useState('');
  const [manualProjectType, setManualProjectType] = useState('Custom MVP / Web App');
  const [manualDealValue, setManualDealValue] = useState('50000');

  // Promo form
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [promoAffiliateId, setPromoAffiliateId] = useState('');
  const [promoDiscount, setPromoDiscount] = useState('10');

  // Payout txn input per referral
  const [txnInputs, setTxnInputs] = useState<Record<string, string>>({});
  const [dealInputs, setDealInputs] = useState<Record<string, string>>({});
  const [emailAffiliate, setEmailAffiliate] = useState<Affiliate | null>(null);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [a, r, p] = await Promise.all([
        getAffiliates(),
        getAffiliateReferrals(),
        getPromoCodes(),
      ]);
      setAffiliates(a);
      setReferrals(r);
      setPromos(p);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const activeCount = affiliates.filter((a) => a.status === 'Active').length;
  const pendingCount = affiliates.filter((a) => a.status === 'Pending').length;
  const totalClicks = affiliates.reduce((s, a) => s + a.totalClicks, 0);
  const closedRevenue = referrals
    .filter((r) => ['Client Paid', 'Approved', 'Paid'].includes(r.status))
    .reduce((s, r) => s + r.dealValue, 0);
  const pendingPayoutTotal = referrals
    .filter((r) => ['Client Paid', 'Approved'].includes(r.status))
    .reduce((s, r) => s + r.commissionAmount, 0);

  const handleStatusChange = async (id: string, status: Affiliate['status']) => {
    const res = await updateAffiliate(id, { status });
    if (res.success) {
      toast.success(`Partner marked as ${status}`);
      loadAll();
    } else {
      toast.error(res.error || 'Failed to update status');
    }
  };

  const handleApproveAndEmail = async (affiliate: Affiliate) => {
    const res = await updateAffiliate(affiliate.id, { status: 'Active' });
    if (res.success) {
      toast.success(`${affiliate.fullName} approved! Prepare their Partner Kit email.`);
      loadAll();
      setEmailAffiliate({ ...affiliate, status: 'Active' });
    } else {
      toast.error(res.error || 'Failed to approve partner');
    }
  };

  const handleTierChange = async (id: string, tier: AffiliateTier) => {
    const cfg = AFFILIATE_TIERS[tier];
    const res = await updateAffiliate(id, {
      tier,
      commissionRate: cfg.projectRate,
      saasCommissionRate: cfg.saasRate,
    });
    if (res.success) {
      toast.success(`Updated to ${tier} (${cfg.projectRate}% project / ${cfg.saasRate}% SaaS)`);
      loadAll();
    }
  };

  const handleUpdateDeal = async (r: AffiliateReferral, nextStatus: ReferralStatus) => {
    const dealVal = dealInputs[r.id] !== undefined ? Number(dealInputs[r.id]) : r.dealValue;
    const res = await updateReferralDeal(r.id, {
      dealValue: isNaN(dealVal) ? r.dealValue : dealVal,
      status: nextStatus,
      payoutTxnId: txnInputs[r.id] || r.payoutTxnId,
    });
    if (res.success) {
      toast.success(`Referral updated to ${nextStatus}`);
      loadAll();
    }
  };

  const handleAddManualReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    const partner = affiliates.find((a) => a.id === manualAffiliateId);
    if (!partner || !manualClientName.trim()) {
      toast.error('Select a partner and enter client name.');
      return;
    }
    const res = await createManualReferral({
      affiliate: partner,
      clientName: manualClientName,
      clientEmail: manualClientEmail,
      clientPhone: manualClientPhone,
      projectType: manualProjectType,
      dealValue: Number(manualDealValue) || 0,
      status: 'Qualified',
    });
    if (res.success) {
      toast.success('Manual referral added!');
      setShowManualForm(false);
      setManualClientName('');
      setManualClientEmail('');
      setManualClientPhone('');
      loadAll();
    }
  };

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const partner = affiliates.find((a) => a.id === promoAffiliateId);
    if (!partner || !promoCodeInput.trim()) {
      toast.error('Select a partner and enter a promo code.');
      return;
    }
    const res = await createPromoCode({
      code: promoCodeInput,
      affiliate: partner,
      discountPct: Number(promoDiscount) || 10,
    });
    if (res.success) {
      toast.success(`Promo code ${promoCodeInput.toUpperCase()} created!`);
      setPromoCodeInput('');
      loadAll();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold font-serif flex items-center gap-2">
            <Handshake className="w-6 h-6 text-blue-600" />
            Affiliate &amp; Partner Program
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Approve partners, track referral leads, check fraud flags, and release commission payouts.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open('/partners', '_blank')}
            className="gap-1.5 text-xs"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Public /partners Page
          </Button>
          <Button variant="outline" size="sm" onClick={loadAll} disabled={loading} className="gap-1.5 text-xs">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Top Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-blue-600" /> Partners
            </div>
            <div className="text-2xl font-bold mt-1">{affiliates.length}</div>
            <div className="text-[11px] text-muted-foreground">
              {activeCount} Active &bull; {pendingCount} Pending
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground flex items-center gap-1.5">
              <MousePointerClick className="w-3.5 h-3.5 text-indigo-600" /> Clicks &amp; Leads
            </div>
            <div className="text-2xl font-bold mt-1">
              {totalClicks} <span className="text-sm font-normal text-muted-foreground">/ {referrals.length} leads</span>
            </div>
            <div className="text-[11px] text-muted-foreground">90-day attribution window</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground flex items-center gap-1.5">
              <IndianRupee className="w-3.5 h-3.5 text-emerald-600" /> Partner Revenue
            </div>
            <div className="text-2xl font-bold mt-1 font-mono">
              ₹{closedRevenue.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-muted-foreground">From paid partner deals</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-amber-600" /> Pending Payouts
            </div>
            <div className="text-2xl font-bold mt-1 font-mono text-amber-600">
              ₹{pendingPayoutTotal.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-muted-foreground">Ready for release</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="partners" className="space-y-4">
        <TabsList className="flex flex-wrap h-auto">
          <TabsTrigger value="partners">Partners ({affiliates.length})</TabsTrigger>
          <TabsTrigger value="referrals">Referral Leads ({referrals.length})</TabsTrigger>
          <TabsTrigger value="payouts">Payouts Ledger</TabsTrigger>
          <TabsTrigger value="promos">Promo Codes &amp; Kit</TabsTrigger>
        </TabsList>

        {/* TAB 1: PARTNERS */}
        <TabsContent value="partners" className="space-y-3">
          {affiliates.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-xs text-muted-foreground">
                No partner applications yet. Share <code className="font-mono">www.fusionengine.in/partners</code> to onboard partners.
              </CardContent>
            </Card>
          ) : (
            affiliates.map((a) => (
              <Card key={a.id} className="border border-border/70">
                <CardContent className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm">{a.fullName}</span>
                      <Badge
                        variant={
                          a.status === 'Active'
                            ? 'default'
                            : a.status === 'Rejected'
                            ? 'destructive'
                            : 'secondary'
                        }
                      >
                        {a.status}
                      </Badge>
                      <code className="text-[11px] bg-muted px-2 py-0.5 rounded font-mono">
                        {a.referralCode}
                      </code>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {a.email} &bull; {a.phone} &bull; {a.channel}
                      {a.upiOrBank ? ` • UPI/Bank: ${a.upiOrBank}` : ''}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Clicks: <strong>{a.totalClicks}</strong> &bull; Rate:{' '}
                      <strong>{a.commissionRate}% project / {a.saasCommissionRate}% SaaS</strong>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Select
                      value={a.tier}
                      onValueChange={(val) => handleTierChange(a.id, val as AffiliateTier)}
                    >
                      <SelectTrigger className="w-32 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Starter">Starter (10%)</SelectItem>
                        <SelectItem value="Growth">Growth (15%)</SelectItem>
                        <SelectItem value="Elite">Elite (20%)</SelectItem>
                      </SelectContent>
                    </Select>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        navigator.clipboard.writeText(`${window.location.origin}/?ref=${a.referralCode}`);
                        toast.success('Partner link copied');
                      }}
                      className="h-8 text-xs gap-1"
                    >
                      <Copy className="w-3.5 h-3.5" /> Link
                    </Button>

                    {a.status !== 'Active' && (
                      <Button
                        size="sm"
                        onClick={() => handleApproveAndEmail(a)}
                        className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve &amp; Email
                      </Button>
                    )}

                    {a.status === 'Active' && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEmailAffiliate(a)}
                          className="h-8 text-xs gap-1 border-emerald-500/40 text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/40"
                        >
                          <Mail className="w-3.5 h-3.5" /> Send Kit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatusChange(a.id, 'Paused')}
                          className="h-8 text-xs gap-1"
                        >
                          <PauseCircle className="w-3.5 h-3.5" /> Pause
                        </Button>
                      </>
                    )}

                    {a.status !== 'Rejected' && (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleStatusChange(a.id, 'Rejected')}
                        className="h-8 text-xs gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* TAB 2: REFERRALS & FRAUD CHECK */}
        <TabsContent value="referrals" className="space-y-4">
          <div className="flex justify-end">
            <Button
              size="sm"
              onClick={() => setShowManualForm(!showManualForm)}
              className="gap-1.5 text-xs bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Plus className="w-3.5 h-3.5" /> Add Manual Referral
            </Button>
          </div>

          {showManualForm && (
            <Card className="border-blue-500/40">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Attach Client Lead to Partner</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddManualReferral} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Select value={manualAffiliateId} onValueChange={setManualAffiliateId}>
                    <SelectTrigger className="text-xs">
                      <SelectValue placeholder="Select Partner *" />
                    </SelectTrigger>
                    <SelectContent>
                      {affiliates.map((a) => (
                        <SelectItem key={a.id} value={a.id}>
                          {a.fullName} ({a.referralCode})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder="Client Name *"
                    value={manualClientName}
                    onChange={(e) => setManualClientName(e.target.value)}
                  />
                  <Input
                    placeholder="Client Phone / Email"
                    value={manualClientPhone}
                    onChange={(e) => setManualClientPhone(e.target.value)}
                  />
                  <Input
                    placeholder="Project Type"
                    value={manualProjectType}
                    onChange={(e) => setManualProjectType(e.target.value)}
                  />
                  <Input
                    type="number"
                    placeholder="Deal Value (₹)"
                    value={manualDealValue}
                    onChange={(e) => setManualDealValue(e.target.value)}
                  />
                  <Button type="submit" size="sm" className="bg-blue-600 text-white">
                    Save Referral
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {referrals.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-xs text-muted-foreground">
                No referral leads recorded yet.
              </CardContent>
            </Card>
          ) : (
            referrals.map((r) => (
              <Card key={r.id} className={r.fraudFlag ? 'border-rose-500/60 bg-rose-500/5' : ''}>
                <CardContent className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm">{r.clientName}</span>
                      <Badge variant="outline">{r.status}</Badge>
                      <span className="text-xs text-muted-foreground">
                        via <code className="font-mono font-bold text-foreground">{r.referralCode}</code>
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {r.projectType} &bull; {r.clientEmail || 'No email'} &bull; {r.clientPhone || 'No phone'}
                    </div>
                    {r.fraudFlag && (
                      <div className="text-xs text-rose-600 font-semibold flex items-center gap-1 pt-0.5">
                        <AlertTriangle className="w-3.5 h-3.5" /> {r.fraudFlag}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1">
                      <span className="text-xs text-muted-foreground">Deal ₹</span>
                      <Input
                        type="number"
                        className="w-28 h-8 text-xs font-mono"
                        value={dealInputs[r.id] !== undefined ? dealInputs[r.id] : String(r.dealValue)}
                        onChange={(e) => setDealInputs({ ...dealInputs, [r.id]: e.target.value })}
                      />
                    </div>
                    <div className="text-xs font-mono font-bold text-emerald-600 px-2">
                      Comm ({r.commissionRate}%): ₹
                      {Math.round(
                        ((dealInputs[r.id] !== undefined ? Number(dealInputs[r.id]) : r.dealValue) *
                          r.commissionRate) /
                          100
                      ).toLocaleString('en-IN')}
                    </div>
                    <Select
                      value={r.status}
                      onValueChange={(val) => handleUpdateDeal(r, val as ReferralStatus)}
                    >
                      <SelectTrigger className="w-32 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Lead">Lead</SelectItem>
                        <SelectItem value="Qualified">Qualified</SelectItem>
                        <SelectItem value="Client Paid">Client Paid</SelectItem>
                        <SelectItem value="Approved">Approved</SelectItem>
                        <SelectItem value="Paid">Paid</SelectItem>
                        <SelectItem value="Rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* TAB 3: PAYOUTS LEDGER */}
        <TabsContent value="payouts" className="space-y-3">
          {referrals.filter((r) => ['Client Paid', 'Approved', 'Paid'].includes(r.status)).length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-xs text-muted-foreground">
                No deals marked as "Client Paid" or "Approved" yet. Update a referral status in the Referral Leads tab once the client pays.
              </CardContent>
            </Card>
          ) : (
            referrals
              .filter((r) => ['Client Paid', 'Approved', 'Paid'].includes(r.status))
              .map((r) => (
                <Card key={r.id}>
                  <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-sm">
                        {r.clientName} &rarr; Partner <code className="font-mono">{r.referralCode}</code>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Deal: ₹{r.dealValue.toLocaleString('en-IN')} &bull; Commission ({r.commissionRate}%):{' '}
                        <strong className="text-emerald-600 font-mono">
                          ₹{r.commissionAmount.toLocaleString('en-IN')}
                        </strong>
                      </div>
                      {r.payoutTxnId && (
                        <div className="text-[11px] text-muted-foreground font-mono mt-0.5">
                          Txn ID: {r.payoutTxnId}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {r.status === 'Paid' ? (
                        <Badge className="bg-emerald-600 text-white">Paid</Badge>
                      ) : (
                        <>
                          <Input
                            placeholder="UPI / Bank Txn ID"
                            className="w-40 h-8 text-xs font-mono"
                            value={txnInputs[r.id] || ''}
                            onChange={(e) => setTxnInputs({ ...txnInputs, [r.id]: e.target.value })}
                          />
                          <Button
                            size="sm"
                            onClick={() => handleUpdateDeal(r, 'Paid')}
                            className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                          >
                            Mark Paid
                          </Button>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
          )}
        </TabsContent>

        {/* TAB 4: PROMO CODES & KIT */}
        <TabsContent value="promos" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Tag className="w-4 h-4 text-blue-600" /> Create Partner Promo Code
              </CardTitle>
              <CardDescription className="text-xs">
                Give partners a custom client discount code (e.g. RAHUL10) linked to their account.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreatePromo} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <Select value={promoAffiliateId} onValueChange={setPromoAffiliateId}>
                  <SelectTrigger className="text-xs">
                    <SelectValue placeholder="Select Partner" />
                  </SelectTrigger>
                  <SelectContent>
                    {affiliates.map((a) => (
                      <SelectItem key={a.id} value={a.id}>
                        {a.fullName} ({a.referralCode})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  placeholder="Code (e.g. FUSION10)"
                  value={promoCodeInput}
                  onChange={(e) => setPromoCodeInput(e.target.value.toUpperCase())}
                />
                <Input
                  type="number"
                  placeholder="Discount %"
                  value={promoDiscount}
                  onChange={(e) => setPromoDiscount(e.target.value)}
                />
                <Button type="submit" size="sm" className="bg-blue-600 text-white">
                  Create Code
                </Button>
              </form>
            </CardContent>
          </Card>

          {promos.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {promos.map((p) => (
                <Card key={p.id}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <div className="font-mono font-bold text-sm">{p.code}</div>
                      <div className="text-xs text-muted-foreground">
                        {p.discountPct}% off &bull; Partner: {p.referralCode}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant={p.isActive ? 'default' : 'outline'}
                      onClick={async () => {
                        await togglePromoCode(p.id, !p.isActive);
                        loadAll();
                      }}
                      className="h-7 text-xs"
                    >
                      {p.isActive ? 'Active' : 'Disabled'}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <PartnerEmailModal
        open={Boolean(emailAffiliate)}
        onOpenChange={(open) => {
          if (!open) setEmailAffiliate(null);
        }}
        affiliate={emailAffiliate}
      />
    </div>
  );
};

export default AffiliatesPage;
