import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, useLocation, Link } from 'react-router-dom';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Award,
  Building,
  Calendar,
  Briefcase,
  Share2,
  Copy,
  Check,
  Download,
  Eye,
  Search,
  ExternalLink,
  Lock,
  ArrowRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import usePageMeta from '@/hooks/usePageMeta';
import { getCertificateByTokenOrId } from '@/portal/services/certificateService';
import type { Certificate } from '@/portal/types/certificate';
import { CertificatePreviewModal } from '@/portal/components/certificates/CertificatePreviewModal';

export const CertificateVerificationPage: React.FC = () => {
  const params = useParams();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const splat = params['*'] || params.tokenOrId;
  const pathExtracted = location.pathname.startsWith('/verify/')
    ? location.pathname.replace(/^\/verify\/?/, '')
    : '';
  const queryParam = searchParams.get('id') || searchParams.get('ref') || searchParams.get('token');
  const rawLookupKey = splat || pathExtracted || queryParam || '';
  const activeLookupKey = (() => {
    try {
      return decodeURIComponent(rawLookupKey);
    } catch {
      return rawLookupKey;
    }
  })();

  const [searchKey, setSearchKey] = useState<string>(activeLookupKey);
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // Modal Preview State
  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false);

  usePageMeta('Official Certificate Verification', '🎓', 'Verify official internship, training, and credential certificates issued by Fusion Engine Technology.');

  const fetchRecord = async (key: string) => {
    if (!key.trim()) {
      setCertificate(null);
      setLoading(false);
      setHasSearched(false);
      return;
    }

    setLoading(true);
    setHasSearched(true);
    try {
      const res = await getCertificateByTokenOrId(key.trim());
      setCertificate(res);
    } catch (e) {
      console.error('Error verifying certificate:', e);
      setCertificate(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeLookupKey) {
      setSearchKey(activeLookupKey);
      fetchRecord(activeLookupKey);
    } else {
      setLoading(false);
    }
  }, [activeLookupKey]);

  const handleManualSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchKey.trim()) {
      fetchRecord(searchKey.trim());
    }
  };

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(currentUrl);
    setCopied(true);
    toast.success('Official verification link copied to clipboard.');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share && certificate) {
      try {
        await navigator.share({
          title: `Verified Certificate — ${certificate.studentName}`,
          text: `Official Certificate Verification for ${certificate.studentName} (${certificate.certificateNumber}) issued by Fusion Engine Technology.`,
          url: currentUrl,
        });
      } catch {
        handleCopyLink();
      }
    } else {
      handleCopyLink();
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col antialiased">
      <Navbar />

      <main className="flex-1 pt-24 pb-16 px-4 sm:px-6 container mx-auto max-w-4xl">
        {/* Top Header Card */}
        <div className="text-center mb-8 space-y-2">
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" /> Official Attestation Registry
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-serif text-slate-900 dark:text-white">
            Fusion Engine Certificate Verification
          </h1>
          <p className="text-sm text-muted-foreground max-w-xl mx-auto">
            Scan QR code or enter a unique Certificate ID / Verification Token to authenticate credentials issued by Fusion Engine Technology.
          </p>
        </div>

        {/* Search Bar / Manual Lookup */}
        <Card className="border border-border/60 shadow-sm mb-8 bg-card">
          <CardContent className="p-4 sm:p-5">
            <form onSubmit={handleManualSearch} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                <Input
                  placeholder="Enter Certificate ID (e.g. FET/INT/AI-ML/2026/001) or Token..."
                  value={searchKey}
                  onChange={(e) => setSearchKey(e.target.value)}
                  className="pl-9 h-10 text-sm font-mono"
                />
              </div>
              <Button type="submit" className="h-10 px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold">
                Verify Record
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Loading State */}
        {loading && (
          <div className="p-12 text-center space-y-3">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-medium text-muted-foreground">
              Querying Fusion Engine cryptographic registry...
            </p>
          </div>
        )}

        {/* Result 1: ACTIVE / VERIFIED CERTIFICATE */}
        {!loading && hasSearched && certificate && certificate.status !== 'Revoked' && (
          <div className="space-y-6 animate-in fade-in-50 duration-300">
            {/* Success Verification Banner */}
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-500/10 border-2 border-emerald-500/30 flex items-start sm:items-center gap-4 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div className="space-y-0.5">
                <h3 className="text-base sm:text-lg font-bold text-emerald-800 dark:text-emerald-300 font-serif">
                  Certificate Verified &amp; Authenticated
                </h3>
                <p className="text-xs sm:text-sm text-emerald-700 dark:text-emerald-400 leading-relaxed">
                  This certificate record has been successfully matched with the official records of <strong>Fusion Engine Technology</strong>.
                </p>
              </div>
            </div>

            {/* Credential Details Card */}
            <Card className="border border-border/80 shadow-lg overflow-hidden bg-card">
              <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 p-6 text-white border-b flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  {/* Candidate Photograph */}
                  {certificate.studentPhotoUrl ? (
                    <img
                      src={certificate.studentPhotoUrl}
                      alt={certificate.studentName}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-amber-400 shadow-md bg-white shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-slate-800 border-2 border-amber-400 flex items-center justify-center font-bold text-2xl font-serif text-amber-300 shrink-0">
                      {certificate.studentName.charAt(0)}
                    </div>
                  )}

                  <div>
                    <Badge className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] uppercase font-bold tracking-wider mb-1">
                      {certificate.certificateType}
                    </Badge>
                    <h2 className="text-2xl sm:text-3xl font-extrabold font-serif text-white tracking-wide">
                      {certificate.studentName}
                    </h2>
                    <p className="text-xs text-slate-300 font-medium">
                      {certificate.institution}
                    </p>
                  </div>
                </div>

                <div className="text-right sm:border-l sm:border-slate-800 sm:pl-6">
                  <div className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Certificate ID</div>
                  <div className="text-sm sm:text-base font-mono font-bold text-amber-300 tracking-wider">
                    {certificate.certificateNumber}
                  </div>
                  <div className="text-[10px] text-emerald-400 mt-1 flex items-center justify-end gap-1 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" /> Valid &amp; Authentic
                  </div>
                </div>
              </div>

              <CardContent className="p-6 space-y-6">
                {/* Information Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 text-xs">
                  <div className="space-y-1">
                    <div className="text-muted-foreground uppercase text-[10px] font-bold tracking-wider flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-primary" /> Technical Domain
                    </div>
                    <div className="text-sm font-bold text-foreground">{certificate.domain}</div>
                    <div className="text-[11px] text-muted-foreground">{certificate.designation}</div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-muted-foreground uppercase text-[10px] font-bold tracking-wider flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-primary" /> Tenure &amp; Duration
                    </div>
                    <div className="text-sm font-bold text-foreground">{certificate.duration}</div>
                    <div className="text-[11px] text-muted-foreground font-mono">
                      {formatDate(certificate.startDate)} &ndash; {formatDate(certificate.endDate)}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-muted-foreground uppercase text-[10px] font-bold tracking-wider flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-primary" /> Credential Issue Date
                    </div>
                    <div className="text-sm font-bold text-foreground font-mono">{formatDate(certificate.issueDate)}</div>
                    <div className="text-[10px] text-emerald-600 font-semibold">Official Attestation</div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-muted-foreground uppercase text-[10px] font-bold tracking-wider flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 text-primary" /> Issuing Organization
                    </div>
                    <div className="text-sm font-bold text-foreground">Fusion Engine Technology</div>
                    <div className="text-[10px] text-muted-foreground font-mono">www.fusionengine.in</div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-muted-foreground uppercase text-[10px] font-bold tracking-wider flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-primary" /> Authorized Signatory
                    </div>
                    <div className="text-sm font-bold text-foreground">Prakash Ramakrishnan</div>
                    <div className="text-[11px] text-amber-700 dark:text-amber-400 font-semibold">Proprietor</div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-muted-foreground uppercase text-[10px] font-bold tracking-wider flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-primary" /> Verification Token
                    </div>
                    <div className="font-mono text-[11px] text-foreground truncate bg-muted p-1 rounded">
                      {certificate.verificationToken}
                    </div>
                    <div className="text-[9px] text-muted-foreground">Permanent cryptographic index</div>
                  </div>
                </div>

                {certificate.description && (
                  <div className="p-4 bg-muted/30 rounded-xl border border-border/50 text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic">
                    &ldquo;{certificate.description}&rdquo;
                  </div>
                )}

                {/* Public Actions Toolbar */}
                <div className="pt-4 border-t flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsPreviewOpen(true)}
                      className="gap-1.5 text-xs h-9 flex-1 sm:flex-none"
                    >
                      <Eye className="w-3.5 h-3.5 text-primary" />
                      View Full Certificate
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsPreviewOpen(true)}
                      className="gap-1.5 text-xs h-9 flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white font-medium"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download Certificate PDF
                    </Button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCopyLink}
                      className="gap-1.5 text-xs h-9 flex-1 sm:flex-none"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied' : 'Copy Verification Link'}
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleShare}
                      className="gap-1.5 text-xs h-9 flex-1 sm:flex-none"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      Share
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Privacy & Compliance Assurance Notice */}
            <div className="p-4 rounded-xl bg-muted/40 border text-[11px] text-muted-foreground space-y-1">
              <div className="font-semibold text-foreground flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-primary" /> Official Statutory Attestation
              </div>
              <p>
                In compliance with data protection best practices, personal contact details (email addresses and telephone numbers) are strictly protected and never displayed publicly. For official employment or university verification inquiries, contact{' '}
                <a href="mailto:fusionenginetechnology@gmail.com" className="text-primary underline">
                  fusionenginetechnology@gmail.com
                </a>.
              </p>
            </div>
          </div>
        )}

        {/* Result 2: REVOKED CERTIFICATE */}
        {!loading && hasSearched && certificate && certificate.status === 'Revoked' && (
          <div className="space-y-6 animate-in fade-in-50 duration-300">
            <div className="p-6 rounded-2xl bg-rose-500/10 border-2 border-rose-500/40 space-y-3">
              <div className="flex items-center gap-3 text-rose-700 dark:text-rose-400 font-bold text-lg font-serif">
                <XCircle className="w-7 h-7 shrink-0 text-rose-600" />
                This Certificate Has Been Revoked
              </div>
              <p className="text-xs sm:text-sm text-rose-800 dark:text-rose-300 leading-relaxed">
                This certificate record (<strong className="font-mono">{certificate.certificateNumber}</strong>) has been formally revoked by Fusion Engine Technology and is no longer valid.
              </p>
              {certificate.revocationReason && (
                <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-rose-300 text-xs text-rose-900 dark:text-rose-200">
                  <strong>Reason for Revocation:</strong> {certificate.revocationReason}
                </div>
              )}
              <div className="text-xs text-muted-foreground pt-1">
                Revoked on: <span className="font-mono">{formatDate(certificate.revokedAt)}</span>
              </div>
            </div>

            <div className="text-center">
              <p className="text-xs text-muted-foreground mb-3">
                If you believe this revocation was made in error, please contact official administrative support:
              </p>
              <Button asChild variant="outline" size="sm">
                <a href="mailto:fusionenginetechnology@gmail.com">Contact Fusion Engine Administration</a>
              </Button>
            </div>
          </div>
        )}

        {/* Result 3: NOT FOUND / INVALID TOKEN */}
        {!loading && hasSearched && !certificate && (
          <div className="space-y-6 animate-in fade-in-50 duration-300">
            <div className="p-8 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-400 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold font-serif text-slate-900 dark:text-white">
                Certificate Not Found
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
                The verification code or certificate ID you entered (<code className="font-mono text-foreground font-bold">{searchKey}</code>) does not match any active certificate record in the Fusion Engine registry.
              </p>
            </div>

            <div className="p-6 bg-card border rounded-xl space-y-3 text-xs text-muted-foreground">
              <h4 className="font-bold text-foreground text-sm">Verification Troubleshooting:</h4>
              <ul className="list-disc list-inside space-y-1.5 pl-2">
                <li>Verify that you have entered the exact Certificate ID (e.g. <code className="font-mono">FET/INT/AI-ML/2026/001</code>).</li>
                <li>If scanning a printed certificate, ensure the QR code is unscratched and fully visible under adequate lighting.</li>
                <li>Certificates that are currently in draft status will only verify once officially approved and issued by executive administration.</li>
              </ul>
            </div>
          </div>
        )}

        {/* Initial Empty State (when user visits /verify directly without params) */}
        {!loading && !hasSearched && (
          <div className="text-center py-12 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-500/10 text-blue-600 flex items-center justify-center mx-auto">
              <Award className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold font-serif">Enter Certificate ID to Begin Verification</h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Type the Certificate Reference Number printed on your certificate document or scan the QR code to view live official attestation.
            </p>
          </div>
        )}
      </main>

      {/* Modal for PDF Generation & Visual Inspection */}
      <CertificatePreviewModal
        certificate={certificate}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
      />

      <Footer />
    </div>
  );
};

export default CertificateVerificationPage;
