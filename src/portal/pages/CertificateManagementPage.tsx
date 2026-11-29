import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Award,
  PlusCircle,
  FileText,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Download,
  Calendar,
  Building,
  User,
  ShieldCheck,
  History,
  Eye,
  Trash2,
  RefreshCw,
  Upload,
  ExternalLink,
  Copy,
  Check,
  Filter,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import {
  getCertificates,
  createCertificate,
  issueCertificate,
  revokeCertificate,
  getCertificateAuditLogs,
  calculateDuration,
  generateNextCertificateId,
} from '../services/certificateService';
import type {
  Certificate,
  CertificateAuditLog,
  CertificateFormData,
  CertificateType,
  CertificateStatus,
} from '../types/certificate';
import { CERTIFICATE_DOMAINS } from '../types/certificate';
import { CertificatePreviewModal } from '../components/certificates/CertificatePreviewModal';

export const CertificateManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [auditLogs, setAuditLogs] = useState<CertificateAuditLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDomainFilter, setSelectedDomainFilter] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');

  // Preview Modal State
  const [previewCert, setPreviewCert] = useState<Certificate | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false);

  // Revoke Dialog State
  const [certToRevoke, setCertToRevoke] = useState<Certificate | null>(null);
  const [revocationReason, setRevocationReason] = useState<string>('');
  const [isRevoking, setIsRevoking] = useState<boolean>(false);

  // Form State
  const [formData, setFormData] = useState<CertificateFormData>({
    studentName: '',
    studentPhotoUrl: '',
    studentEmail: '',
    studentPhone: '',
    institution: '',
    publicConsent: true,
    certificateType: 'Internship Completion',
    domain: 'AI & ML',
    designation: 'AI/ML Engineering Intern',
    description: 'Demonstrated exemplary diligence, technical competency, and completed all assigned production milestones.',
    startDate: '2026-06-01',
    endDate: '2026-08-31',
    issueDate: new Date().toISOString().split('T')[0],
    remarks: '',
    status: 'Issued',
  });

  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load Data
  const loadData = async () => {
    setLoading(true);
    try {
      const [certs, logs] = await Promise.all([
        getCertificates(),
        getCertificateAuditLogs(),
      ]);
      setCertificates(certs);
      setAuditLogs(logs);
    } catch (e) {
      console.error('Error loading certificate data:', e);
      toast.error('Failed to load certificates.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Stats Calculations
  const stats = useMemo(() => {
    const total = certificates.length;
    const active = certificates.filter((c) => c.status === 'Issued').length;
    const drafts = certificates.filter((c) => c.status === 'Draft').length;
    const revoked = certificates.filter((c) => c.status === 'Revoked').length;

    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;
    const monthStr = `${currentYear}-${currentMonth.toString().padStart(2, '0')}`;
    const issuedThisMonth = certificates.filter(
      (c) => c.status === 'Issued' && c.issueDate?.startsWith(monthStr)
    ).length;

    return { total, active, drafts, revoked, issuedThisMonth };
  }, [certificates]);

  // Live Auto-Calculated Duration
  const calculatedDuration = useMemo(() => {
    return calculateDuration(formData.startDate, formData.endDate);
  }, [formData.startDate, formData.endDate]);

  // Next Certificate ID Preview
  const nextCertificateIdPreview = useMemo(() => {
    const domain = formData.domain === 'Other' && formData.customDomain ? formData.customDomain : formData.domain;
    return generateNextCertificateId(domain, formData.certificateType, certificates);
  }, [formData.domain, formData.customDomain, formData.certificateType, certificates]);

  // Handle Photo Upload with compression
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp', 'image/jpg'].includes(file.type)) {
      toast.error('Please upload a valid image file (JPG, PNG, WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size exceeds 5MB limit. Please select a smaller photo.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Compress using HTML5 Canvas to max 400x400 (sufficient for 160px certificate avatar)
        const canvas = document.createElement('canvas');
        const MAX_DIM = 400;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_DIM) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          }
        } else {
          if (height > MAX_DIM) {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);

        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setPhotoPreview(compressedDataUrl);
        setFormData((prev) => ({ ...prev, studentPhotoUrl: compressedDataUrl }));
        toast.success('Student photo uploaded and optimized successfully.');
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Handle Form Submission
  const handleSaveCertificate = async (status: CertificateStatus) => {
    if (!formData.studentName.trim()) {
      toast.error('Please enter the student full name.');
      return;
    }
    if (!formData.institution.trim()) {
      toast.error('Please enter the College / Institution name.');
      return;
    }
    if (!formData.startDate || !formData.endDate) {
      toast.error('Please select both internship start and end dates.');
      return;
    }

    const submissionData: CertificateFormData = {
      ...formData,
      status,
    };

    const res = await createCertificate(submissionData);
    if (res.success && res.certificate) {
      toast.success(
        status === 'Issued'
          ? `Certificate officially issued: ${res.certificate.certificateNumber}`
          : `Certificate saved as Draft: ${res.certificate.certificateNumber}`
      );
      // Reset form
      setFormData({
        studentName: '',
        studentPhotoUrl: '',
        studentEmail: '',
        studentPhone: '',
        institution: '',
        publicConsent: true,
        certificateType: 'Internship Completion',
        domain: 'AI & ML',
        designation: 'AI/ML Engineering Intern',
        description: 'Demonstrated exemplary diligence, technical competency, and completed all assigned production milestones.',
        startDate: '2026-06-01',
        endDate: '2026-08-31',
        issueDate: new Date().toISOString().split('T')[0],
        remarks: '',
        status: 'Issued',
      });
      setPhotoPreview(null);
      await loadData();
      setActiveTab(status === 'Issued' ? 'issued' : 'drafts');
    } else {
      toast.error(res.error || 'Failed to create certificate.');
    }
  };

  // Handle Quick Issue Draft
  const handleQuickIssue = async (id: string, name: string) => {
    const res = await issueCertificate(id);
    if (res.success) {
      toast.success(`Certificate for ${name} has been officially issued!`);
      await loadData();
    } else {
      toast.error(res.error || 'Failed to issue certificate.');
    }
  };

  // Handle Revocation Execution
  const handleExecuteRevoke = async () => {
    if (!certToRevoke) return;
    if (!revocationReason.trim() || revocationReason.trim().length < 5) {
      toast.error('Please provide a valid revocation reason (min 5 characters).');
      return;
    }

    setIsRevoking(true);
    const res = await revokeCertificate(certToRevoke.id, revocationReason);
    setIsRevoking(false);

    if (res.success) {
      toast.success(`Certificate ${certToRevoke.certificateNumber} has been revoked.`);
      setCertToRevoke(null);
      setRevocationReason('');
      await loadData();
    } else {
      toast.error(res.error || 'Failed to revoke certificate.');
    }
  };

  // Export CSV
  const handleExportCsv = () => {
    if (certificates.length === 0) {
      toast.info('No certificates to export.');
      return;
    }

    const headers = [
      'Certificate Number',
      'Student Name',
      'Institution',
      'Domain',
      'Designation',
      'Certificate Type',
      'Duration',
      'Start Date',
      'End Date',
      'Issue Date',
      'Status',
      'Verification URL',
    ];

    const rows = certificates.map((c) => [
      `"${c.certificateNumber}"`,
      `"${c.studentName}"`,
      `"${c.institution}"`,
      `"${c.domain}"`,
      `"${c.designation}"`,
      `"${c.certificateType}"`,
      `"${c.duration}"`,
      c.startDate,
      c.endDate,
      c.issueDate,
      c.status,
      `"https://www.fusionengine.in/verify/${c.verificationToken}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `FusionEngine-Certificates-Export-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Certificate records exported to CSV.');
  };

  // Filtered Certificates
  const filteredCertificates = useMemo(() => {
    return certificates.filter((c) => {
      const matchSearch =
        searchQuery === '' ||
        c.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.certificateNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.institution.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.domain.toLowerCase().includes(searchQuery.toLowerCase());

      const matchDomain = selectedDomainFilter === 'all' || c.domain === selectedDomainFilter;
      const matchStatus = selectedStatusFilter === 'all' || c.status === selectedStatusFilter;

      return matchSearch && matchDomain && matchStatus;
    });
  }, [certificates, searchQuery, selectedDomainFilter, selectedStatusFilter]);

  const issuedList = useMemo(() => certificates.filter((c) => c.status === 'Issued'), [certificates]);
  const draftsList = useMemo(() => certificates.filter((c) => c.status === 'Draft'), [certificates]);
  const revokedList = useMemo(() => certificates.filter((c) => c.status === 'Revoked'), [certificates]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Page Title & Top Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/50 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground font-serif">
                Certificate Management &amp; QR Verification
              </h1>
              <p className="text-xs text-muted-foreground">
                Fusion Engine Technology &bull; Executive Attestation Suite &bull; Proprietor: Prakash Ramakrishnan
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={loadData}
            className="gap-1.5 text-xs h-9"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Sync Records
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            className="gap-1.5 text-xs h-9"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </Button>

          <Button
            size="sm"
            onClick={() => setActiveTab('create')}
            className="gap-1.5 text-xs h-9 bg-blue-600 hover:bg-blue-700 text-white"
          >
            <PlusCircle className="w-4 h-4" />
            Create Certificate
          </Button>
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="bg-muted/60 p-1 border border-border/40 grid grid-cols-2 md:grid-cols-6 h-auto">
          <TabsTrigger value="overview" className="text-xs py-2 gap-1.5">
            <Award className="w-3.5 h-3.5" /> Overview
          </TabsTrigger>
          <TabsTrigger value="create" className="text-xs py-2 gap-1.5">
            <PlusCircle className="w-3.5 h-3.5" /> Issue Form
          </TabsTrigger>
          <TabsTrigger value="issued" className="text-xs py-2 gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Issued ({stats.active})
          </TabsTrigger>
          <TabsTrigger value="drafts" className="text-xs py-2 gap-1.5">
            <FileText className="w-3.5 h-3.5 text-amber-500" /> Drafts ({stats.drafts})
          </TabsTrigger>
          <TabsTrigger value="revoked" className="text-xs py-2 gap-1.5">
            <XCircle className="w-3.5 h-3.5 text-rose-500" /> Revoked ({stats.revoked})
          </TabsTrigger>
          <TabsTrigger value="audit" className="text-xs py-2 gap-1.5">
            <History className="w-3.5 h-3.5" /> Audit Logs
          </TabsTrigger>
        </TabsList>

        {/* ============================================================== */}
        {/* TAB 1: OVERVIEW DASHBOARD */}
        {/* ============================================================== */}
        <TabsContent value="overview" className="space-y-6">
          {/* Key Metric Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <Card className="border border-border/60 shadow-sm">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                    Total Records
                  </p>
                  <p className="text-2xl font-bold mt-1 text-foreground">{stats.total}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-600">
                  <Award className="w-5 h-5" />
                </div>
              </CardContent>
            </Card>

            <Card className="border border-border/60 shadow-sm">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-medium text-emerald-600 uppercase tracking-wider">
                    Active / Issued
                  </p>
                  <p className="text-2xl font-bold mt-1 text-emerald-600">{stats.active}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </CardContent>
            </Card>

            <Card className="border border-border/60 shadow-sm">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-medium text-amber-600 uppercase tracking-wider">
                    Drafts Pending
                  </p>
                  <p className="text-2xl font-bold mt-1 text-amber-600">{stats.drafts}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-600">
                  <FileText className="w-5 h-5" />
                </div>
              </CardContent>
            </Card>

            <Card className="border border-border/60 shadow-sm">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-medium text-rose-600 uppercase tracking-wider">
                    Revoked
                  </p>
                  <p className="text-2xl font-bold mt-1 text-rose-600">{stats.revoked}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-600">
                  <XCircle className="w-5 h-5" />
                </div>
              </CardContent>
            </Card>

            <Card className="border border-border/60 shadow-sm">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-medium text-indigo-600 uppercase tracking-wider">
                    Issued This Month
                  </p>
                  <p className="text-2xl font-bold mt-1 text-indigo-600">{stats.issuedThisMonth}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-600">
                  <Calendar className="w-5 h-5" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Notice Card */}
          <Card className="bg-gradient-to-r from-slate-900 to-blue-950 text-white border-0 shadow-md">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-amber-400" />
                    <h3 className="text-lg font-bold font-serif tracking-wide text-white">
                      Official Fusion Engine Verification Pipeline Active
                    </h3>
                  </div>
                  <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                    All certificates issued through this portal feature cryptographically generated QR codes linked directly to <code className="text-amber-300 font-mono">www.fusionengine.in/verify</code>. College authorities and employers scanning the certificate receive instant, tamper-proof attestation.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    size="sm"
                    onClick={() => setActiveTab('create')}
                    className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-xs"
                  >
                    + Issue Certificate
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setActiveTab('drafts')}
                    className="border-white/30 text-white hover:bg-white/10 text-xs"
                  >
                    Review Drafts ({stats.drafts})
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Records Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Issuances */}
            <Card className="border border-border/60">
              <CardHeader className="p-4 border-b">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    Recent Official Issuances
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs h-7 text-primary"
                    onClick={() => setActiveTab('issued')}
                  >
                    View All ({issuedList.length})
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0 divide-y divide-border/40">
                {issuedList.length === 0 ? (
                  <div className="p-6 text-center text-xs text-muted-foreground">
                    No issued certificates yet. Approve pending drafts to issue.
                  </div>
                ) : (
                  issuedList.slice(0, 5).map((cert) => (
                    <div key={cert.id} className="p-3.5 flex items-center justify-between hover:bg-muted/20">
                      <div className="flex items-center gap-3">
                        {cert.studentPhotoUrl ? (
                          <img
                            src={cert.studentPhotoUrl}
                            alt={cert.studentName}
                            className="w-9 h-9 rounded-full object-cover border border-amber-500/40"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-xs">
                            {cert.studentName.charAt(0)}
                          </div>
                        )}
                        <div>
                          <div className="text-xs font-bold text-foreground">{cert.studentName}</div>
                          <div className="text-[11px] text-muted-foreground">
                            {cert.domain} &bull; <span className="font-mono">{cert.certificateNumber}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 px-2 text-xs"
                          onClick={() => {
                            setPreviewCert(cert);
                            setIsPreviewOpen(true);
                          }}
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Pending Drafts */}
            <Card className="border border-border/60">
              <CardHeader className="p-4 border-b">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <FileText className="w-4 h-4 text-amber-500" />
                    Pending Draft Approvals
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs h-7 text-primary"
                    onClick={() => setActiveTab('drafts')}
                  >
                    View All ({draftsList.length})
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0 divide-y divide-border/40">
                {draftsList.length === 0 ? (
                  <div className="p-6 text-center text-xs text-muted-foreground">
                    No pending drafts. All certificates have been issued.
                  </div>
                ) : (
                  draftsList.slice(0, 5).map((draft) => (
                    <div key={draft.id} className="p-3.5 flex items-center justify-between hover:bg-muted/20">
                      <div>
                        <div className="text-xs font-bold text-foreground">{draft.studentName}</div>
                        <div className="text-[11px] text-muted-foreground">
                          {draft.domain} &bull; <span className="font-mono">{draft.certificateNumber}</span>
                        </div>
                        <div className="text-[10px] text-slate-500">{draft.institution}</div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 px-2 text-xs"
                          onClick={() => {
                            setPreviewCert(draft);
                            setIsPreviewOpen(true);
                          }}
                        >
                          Preview
                        </Button>
                        <Button
                          size="sm"
                          className="h-7 px-2 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                          onClick={() => handleQuickIssue(draft.id, draft.studentName)}
                        >
                          Approve &amp; Issue
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ============================================================== */}
        {/* TAB 2: CREATE CERTIFICATE FORM */}
        {/* ============================================================== */}
        <TabsContent value="create" className="space-y-6">
          <Card className="border border-border/60">
            <CardHeader className="border-b pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-bold font-serif">
                    Issue New Official Certificate
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Fill in the candidate credentials. System automatically generates sequential Certificate IDs and embeds secure verification QR codes.
                  </CardDescription>
                </div>
                <Badge variant="outline" className="font-mono text-xs px-3 py-1 border-amber-500/30 text-amber-700 bg-amber-50">
                  Assigned ID: {nextCertificateIdPreview}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="p-6 space-y-6">
              {/* Section 1: Student Information */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-primary border-b pb-2 mb-4 flex items-center gap-2">
                  <User className="w-4 h-4" /> 1. Candidate Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Photo Upload Box */}
                  <div className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-border rounded-xl bg-muted/20">
                    {photoPreview ? (
                      <div className="relative group">
                        <img
                          src={photoPreview}
                          alt="Student Preview"
                          className="w-24 h-24 rounded-full object-cover border-2 border-amber-500 shadow-md"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setPhotoPreview(null);
                            setFormData((prev) => ({ ...prev, studentPhotoUrl: undefined }));
                          }}
                          className="absolute -top-1 -right-1 bg-rose-600 text-white p-1 rounded-full text-xs shadow hover:bg-rose-700"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-muted flex flex-col items-center justify-center text-muted-foreground border">
                        <Upload className="w-6 h-6 mb-1 text-slate-400" />
                        <span className="text-[10px]">Photo</span>
                      </div>
                    )}

                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handlePhotoUpload}
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                    />

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-3 text-xs h-7"
                    >
                      {photoPreview ? 'Change Photo' : 'Upload Photo'}
                    </Button>
                    <p className="text-[10px] text-muted-foreground mt-1 text-center">
                      JPG, PNG, WebP &bull; Max 5MB &bull; Auto-optimized
                    </p>
                  </div>

                  {/* Student Details Fields */}
                  <div className="md:col-span-2 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-xs font-semibold">Student Full Name *</Label>
                        <Input
                          placeholder="e.g. Aravind Swaminathan"
                          value={formData.studentName}
                          onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                          className="mt-1 text-sm"
                        />
                      </div>

                      <div>
                        <Label className="text-xs font-semibold">College / University / Institution *</Label>
                        <Input
                          placeholder="e.g. Government College of Engineering, Salem"
                          value={formData.institution}
                          onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                          className="mt-1 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-xs font-semibold">
                          Student Email Address <span className="text-muted-foreground text-[10px]">(Private; Never Public)</span>
                        </Label>
                        <Input
                          type="email"
                          placeholder="student@example.com"
                          value={formData.studentEmail}
                          onChange={(e) => setFormData({ ...formData, studentEmail: e.target.value })}
                          className="mt-1 text-sm"
                        />
                      </div>

                      <div>
                        <Label className="text-xs font-semibold">
                          Student Phone / WhatsApp <span className="text-muted-foreground text-[10px]">(Private; Never Public)</span>
                        </Label>
                        <Input
                          type="tel"
                          placeholder="+91 98765 43210"
                          value={formData.studentPhone}
                          onChange={(e) => setFormData({ ...formData, studentPhone: e.target.value })}
                          className="mt-1 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 2: Internship / Credential Details */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-primary border-b pb-2 mb-4 flex items-center gap-2">
                  <Building className="w-4 h-4" /> 2. Internship &amp; Credential Specification
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-xs font-semibold">Certificate Type</Label>
                    <Select
                      value={formData.certificateType}
                      onValueChange={(val: CertificateType) => setFormData({ ...formData, certificateType: val })}
                    >
                      <SelectTrigger className="mt-1 text-sm">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Internship Completion">Internship Completion</SelectItem>
                        <SelectItem value="Excellence in Training">Excellence in Training</SelectItem>
                        <SelectItem value="Workshop Participation">Workshop Participation</SelectItem>
                        <SelectItem value="Project Attestation">Project Attestation</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-xs font-semibold">Technical Domain *</Label>
                    <Select
                      value={formData.domain}
                      onValueChange={(val: string) => setFormData({ ...formData, domain: val })}
                    >
                      <SelectTrigger className="mt-1 text-sm">
                        <SelectValue placeholder="Select domain" />
                      </SelectTrigger>
                      <SelectContent>
                        {CERTIFICATE_DOMAINS.map((d) => (
                          <SelectItem key={d} value={d}>
                            {d}
                          </SelectItem>
                        ))}
                        <SelectItem value="Other">Other (Custom Domain)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-xs font-semibold">Candidate Designation *</Label>
                    <Input
                      placeholder="e.g. AI/ML Engineering Intern"
                      value={formData.designation}
                      onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                      className="mt-1 text-sm"
                    />
                  </div>
                </div>

                {formData.domain === 'Other' && (
                  <div className="mt-4">
                    <Label className="text-xs font-semibold">Custom Domain Name *</Label>
                    <Input
                      placeholder="e.g. Cyber Security & Cryptography"
                      value={formData.customDomain || ''}
                      onChange={(e) => setFormData({ ...formData, customDomain: e.target.value })}
                      className="mt-1 text-sm"
                    />
                  </div>
                )}

                {/* Dates & Auto-Calculated Duration */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-4">
                  <div>
                    <Label className="text-xs font-semibold">Internship Start Date *</Label>
                    <Input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="mt-1 text-sm"
                    />
                  </div>

                  <div>
                    <Label className="text-xs font-semibold">Internship End Date *</Label>
                    <Input
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      className="mt-1 text-sm"
                    />
                  </div>

                  <div>
                    <Label className="text-xs font-semibold">Calculated Duration</Label>
                    <div className="mt-1 px-3 py-2 bg-muted/60 border rounded-md text-xs font-bold text-foreground">
                      {calculatedDuration}
                    </div>
                  </div>

                  <div>
                    <Label className="text-xs font-semibold">Certificate Issue Date *</Label>
                    <Input
                      type="date"
                      value={formData.issueDate}
                      onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
                      className="mt-1 text-sm"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <Label className="text-xs font-semibold">Performance &amp; Commendation Description</Label>
                  <Textarea
                    placeholder="Brief description of the candidate's achievements and work during the internship..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={2}
                    className="mt-1 text-xs"
                  />
                </div>

                <div className="mt-4">
                  <Label className="text-xs font-semibold">Internal Administrative Remarks (Private)</Label>
                  <Input
                    placeholder="Internal reference notes, college MOU references, etc."
                    value={formData.remarks}
                    onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                    className="mt-1 text-xs"
                  />
                </div>
              </div>

              {/* Form Action Buttons */}
              <div className="pt-4 border-t flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Authorized Signatory: <strong>Prakash Ramakrishnan, Proprietor</strong>
                </div>

                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      // Generate dummy preview
                      const mockCert: Certificate = {
                        id: 'preview_mock',
                        certificateNumber: nextCertificateIdPreview,
                        verificationToken: 'preview-token-sample',
                        studentName: formData.studentName || 'Student Full Name',
                        studentPhotoUrl: formData.studentPhotoUrl,
                        institution: formData.institution || 'College Name',
                        publicConsent: true,
                        certificateType: formData.certificateType,
                        domain: formData.domain === 'Other' && formData.customDomain ? formData.customDomain : formData.domain,
                        designation: formData.designation || 'Intern',
                        description: formData.description,
                        startDate: formData.startDate,
                        endDate: formData.endDate,
                        duration: calculatedDuration,
                        issueDate: formData.issueDate,
                        status: 'Issued',
                        issuerName: 'Prakash Ramakrishnan',
                        issuerDesignation: 'Proprietor',
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                      };
                      setPreviewCert(mockCert);
                      setIsPreviewOpen(true);
                    }}
                    className="text-xs"
                  >
                    <Eye className="w-3.5 h-3.5 mr-1" />
                    Live Certificate Preview
                  </Button>

                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => handleSaveCertificate('Draft')}
                    className="text-xs"
                  >
                    Save as Draft
                  </Button>

                  <Button
                    type="button"
                    onClick={() => handleSaveCertificate('Issued')}
                    className="text-xs bg-blue-600 hover:bg-blue-700 text-white font-bold"
                  >
                    <Sparkles className="w-3.5 h-3.5 mr-1" />
                    Issue &amp; Generate QR
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ============================================================== */}
        {/* TAB 3: ALL ISSUED CERTIFICATES */}
        {/* ============================================================== */}
        <TabsContent value="issued" className="space-y-4">
          {/* Search & Filter Toolbar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-card p-3 rounded-lg border">
            <div className="relative flex-1 w-full sm:max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-muted-foreground" />
              <Input
                placeholder="Search candidate name, certificate ID, institution..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9 text-xs"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Select value={selectedDomainFilter} onValueChange={setSelectedDomainFilter}>
                <SelectTrigger className="h-9 text-xs w-[160px]">
                  <SelectValue placeholder="All Domains" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Domains</SelectItem>
                  {CERTIFICATE_DOMAINS.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Certificates Table */}
          <Card className="border border-border/60">
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/50 border-b text-muted-foreground uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3">Candidate</th>
                    <th className="p-3">Certificate ID</th>
                    <th className="p-3">Domain &amp; Role</th>
                    <th className="p-3">Duration</th>
                    <th className="p-3">Issue Date</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {filteredCertificates.filter((c) => c.status === 'Issued').length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-muted-foreground">
                        No issued certificates found matching your query.
                      </td>
                    </tr>
                  ) : (
                    filteredCertificates
                      .filter((c) => c.status === 'Issued')
                      .map((cert) => (
                        <tr key={cert.id} className="hover:bg-muted/20 transition-colors">
                          <td className="p-3">
                            <div className="flex items-center gap-2.5">
                              {cert.studentPhotoUrl ? (
                                <img
                                  src={cert.studentPhotoUrl}
                                  alt={cert.studentName}
                                  className="w-8 h-8 rounded-full object-cover border border-amber-500/40 shrink-0"
                                />
                              ) : (
                                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-[10px] shrink-0">
                                  {cert.studentName.charAt(0)}
                                </div>
                              )}
                              <div>
                                <div className="font-bold text-foreground">{cert.studentName}</div>
                                <div className="text-[10px] text-muted-foreground">{cert.institution}</div>
                              </div>
                            </div>
                          </td>

                          <td className="p-3 font-mono font-bold text-slate-800 dark:text-slate-200">
                            {cert.certificateNumber}
                          </td>

                          <td className="p-3">
                            <div className="font-medium text-foreground">{cert.domain}</div>
                            <div className="text-[10px] text-muted-foreground">{cert.designation}</div>
                          </td>

                          <td className="p-3">
                            <div>{cert.duration}</div>
                            <div className="text-[10px] text-muted-foreground font-mono">
                              {cert.startDate} to {cert.endDate}
                            </div>
                          </td>

                          <td className="p-3 font-mono">{cert.issueDate}</td>

                          <td className="p-3">
                            <Badge className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1 text-[10px]">
                              <CheckCircle2 className="w-3 h-3" /> Verified
                            </Badge>
                          </td>

                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 px-2 text-xs"
                                onClick={() => {
                                  setPreviewCert(cert);
                                  setIsPreviewOpen(true);
                                }}
                                title="Preview & Download PDF"
                              >
                                <Eye className="w-3.5 h-3.5 mr-1" />
                                View
                              </Button>

                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 px-2 text-xs"
                                onClick={() =>
                                  window.open(
                                    `/verify/${encodeURIComponent(cert.verificationToken || cert.certificateNumber)}`,
                                    '_blank'
                                  )
                                }
                                title="Open Live Verification Page"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </Button>

                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 px-2 text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                                onClick={() => setCertToRevoke(cert)}
                                title="Revoke Certificate"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ============================================================== */}
        {/* TAB 4: DRAFTS & PENDING CERTIFICATES */}
        {/* ============================================================== */}
        <TabsContent value="drafts" className="space-y-4">
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 text-xs text-amber-800 dark:text-amber-300 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-600" />
              <span>
                These certificates are currently saved as <strong>Drafts</strong>. They are NOT yet verified publicly until an administrator approves and issues them.
              </span>
            </div>
            <span className="font-bold">{draftsList.length} Pending</span>
          </div>

          <Card className="border border-border/60">
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/50 border-b text-muted-foreground uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3">Student</th>
                    <th className="p-3">Assigned ID</th>
                    <th className="p-3">Domain</th>
                    <th className="p-3">Tenure</th>
                    <th className="p-3">Remarks</th>
                    <th className="p-3 text-right">Approval Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {draftsList.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-muted-foreground">
                        No draft certificates.
                      </td>
                    </tr>
                  ) : (
                    draftsList.map((draft) => (
                      <tr key={draft.id} className="hover:bg-muted/20 transition-colors">
                        <td className="p-3">
                          <div className="font-bold text-foreground">{draft.studentName}</div>
                          <div className="text-[10px] text-muted-foreground">{draft.institution}</div>
                        </td>

                        <td className="p-3 font-mono font-bold">{draft.certificateNumber}</td>

                        <td className="p-3">
                          <div className="font-medium">{draft.domain}</div>
                          <div className="text-[10px] text-muted-foreground">{draft.designation}</div>
                        </td>

                        <td className="p-3">
                          <div>{draft.duration}</div>
                          <div className="text-[10px] text-muted-foreground font-mono">
                            {draft.startDate} to {draft.endDate}
                          </div>
                        </td>

                        <td className="p-3 text-muted-foreground italic text-[11px]">
                          {draft.remarks || 'Standard student record'}
                        </td>

                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 px-2 text-xs"
                              onClick={() => {
                                setPreviewCert(draft);
                                setIsPreviewOpen(true);
                              }}
                            >
                              Preview
                            </Button>

                            <Button
                              size="sm"
                              className="h-7 px-2.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                              onClick={() => handleQuickIssue(draft.id, draft.studentName)}
                            >
                              <Check className="w-3.5 h-3.5 mr-1" />
                              Approve &amp; Issue
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ============================================================== */}
        {/* TAB 5: REVOKED CERTIFICATES */}
        {/* ============================================================== */}
        <TabsContent value="revoked" className="space-y-4">
          <div className="bg-rose-500/10 border border-rose-500/20 rounded-lg p-3 text-xs text-rose-800 dark:text-rose-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <span>
              Revoked certificates immediately fail QR scans on the public verification page with an explicit revocation notice.
            </span>
          </div>

          <Card className="border border-border/60">
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/50 border-b text-muted-foreground uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3">Student Name</th>
                    <th className="p-3">Certificate ID</th>
                    <th className="p-3">Domain</th>
                    <th className="p-3">Revocation Reason</th>
                    <th className="p-3">Revoked Date</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {revokedList.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-muted-foreground">
                        No revoked certificates. All issued credentials remain authentic and active.
                      </td>
                    </tr>
                  ) : (
                    revokedList.map((rev) => (
                      <tr key={rev.id} className="hover:bg-muted/20 transition-colors">
                        <td className="p-3 font-bold text-foreground">{rev.studentName}</td>
                        <td className="p-3 font-mono font-bold">{rev.certificateNumber}</td>
                        <td className="p-3">{rev.domain}</td>
                        <td className="p-3 text-rose-600 font-medium">{rev.revocationReason}</td>
                        <td className="p-3 font-mono">{rev.revokedAt?.slice(0, 10)}</td>
                        <td className="p-3 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-xs"
                            onClick={() =>
                              window.open(
                                `/verify/${encodeURIComponent(rev.verificationToken || rev.certificateNumber)}`,
                                '_blank'
                              )
                            }
                          >
                            <ExternalLink className="w-3.5 h-3.5 mr-1" />
                            View Public Notice
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ============================================================== */}
        {/* TAB 6: AUDIT LOGS */}
        {/* ============================================================== */}
        <TabsContent value="audit" className="space-y-4">
          <Card className="border border-border/60">
            <CardHeader className="p-4 border-b">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <History className="w-4 h-4 text-primary" />
                    Immutable Certificate Audit Trail
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Every certificate creation, approval, issue, revocation, and public attestation is recorded permanently.
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-xs font-mono">
                  {auditLogs.length} Events Logged
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/50 border-b text-muted-foreground uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3">Timestamp</th>
                    <th className="p-3">Action</th>
                    <th className="p-3">Certificate ID</th>
                    <th className="p-3">Administrator</th>
                    <th className="p-3">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40 font-mono">
                  {auditLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-muted-foreground font-sans">
                        No audit events logged yet.
                      </td>
                    </tr>
                  ) : (
                    auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-muted/20">
                        <td className="p-3 text-[11px] text-muted-foreground whitespace-nowrap">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                        <td className="p-3">
                          <Badge
                            variant={
                              log.action === 'ISSUED'
                                ? 'default'
                                : log.action === 'REVOKED'
                                ? 'destructive'
                                : 'secondary'
                            }
                            className="text-[10px] font-mono"
                          >
                            {log.action}
                          </Badge>
                        </td>
                        <td className="p-3 font-bold text-foreground">{log.certificateNumber || '—'}</td>
                        <td className="p-3 font-sans text-foreground">{log.adminName}</td>
                        <td className="p-3 font-sans text-muted-foreground text-xs">{log.details}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Certificate Preview Modal */}
      <CertificatePreviewModal
        certificate={previewCert}
        isOpen={isPreviewOpen}
        onClose={() => {
          setIsPreviewOpen(false);
          setPreviewCert(null);
        }}
      />

      {/* Revocation Confirmation Dialog */}
      <Dialog open={Boolean(certToRevoke)} onOpenChange={(open) => !open && setCertToRevoke(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-rose-600 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Revoke Official Certificate
            </DialogTitle>
            <DialogDescription className="text-xs">
              Are you sure you want to revoke certificate{' '}
              <strong className="text-foreground">{certToRevoke?.certificateNumber}</strong> for{' '}
              <strong className="text-foreground">{certToRevoke?.studentName}</strong>? This action immediately marks the public QR verification page as REVOKED.
            </DialogDescription>
          </DialogHeader>

          <div className="py-2 space-y-2">
            <Label className="text-xs font-semibold">Mandatory Revocation Reason *</Label>
            <Textarea
              placeholder="e.g. Unverified academic credentials, administrative error, code plagiarism, or internship discontinuation..."
              value={revocationReason}
              onChange={(e) => setRevocationReason(e.target.value)}
              rows={3}
              className="text-xs"
            />
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setCertToRevoke(null);
                setRevocationReason('');
              }}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleExecuteRevoke}
              disabled={isRevoking || !revocationReason.trim()}
              className="text-xs"
            >
              {isRevoking ? 'Revoking...' : 'Confirm Revocation'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CertificateManagementPage;
