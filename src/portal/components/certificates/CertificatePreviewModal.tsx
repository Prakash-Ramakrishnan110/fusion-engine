import React, { useRef, useState } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Download, Printer, ExternalLink, Copy, Check, Loader2 } from 'lucide-react';
import { CertificateTemplate } from './CertificateTemplate';
import type { Certificate } from '../../types/certificate';

interface CertificatePreviewModalProps {
  certificate: Certificate | null;
  isOpen: boolean;
  onClose: () => void;
}

export const CertificatePreviewModal: React.FC<CertificatePreviewModalProps> = ({
  certificate,
  isOpen,
  onClose,
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!certificate) return null;

  const verificationUrl = `${window.location.origin}/verify/${encodeURIComponent(
    certificate.verificationToken || certificate.certificateNumber
  )}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(verificationUrl);
    setCopied(true);
    toast.success('Verification URL copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPdf = async () => {
    setIsExporting(true);
    toast.info('Generating high-resolution A4 landscape certificate PDF...');

    try {
      // 1. Ensure all custom web fonts (Playfair Display, Inter) are fully loaded
      if (document.fonts) {
        await document.fonts.ready;
      }

      // Small delay for any pending layout reflow
      await new Promise((resolve) => setTimeout(resolve, 150));

      // 2. Find the unscaled, dedicated off-screen export container
      const element = document.getElementById('fet-official-certificate-export');
      if (!element) {
        throw new Error('Certificate export element not found.');
      }

      // 3. Render canvas at 2x scale for 300 DPI print quality without parent transform distortion
      const canvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        width: 1123,
        height: 793,
        windowwidth: 1123,
        windowHeight: 793,
        scrollX: 0,
        scrollY: 0,
        onclone: (clonedDoc) => {
          // Ensure cloned export target has exact unscaled dimensions and reset any inherited zoom
          const clonedElement = clonedDoc.getElementById('fet-official-certificate-export');
          if (clonedElement) {
            clonedElement.style.transform = 'none';
            clonedElement.style.letterSpacing = 'normal';
          }
        },
      });

      const imgData = canvas.toDataURL('image/png');

      // 4. Create landscape A4 PDF (297mm x 210mm)
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      pdf.addImage(imgData, 'PNG', 0, 0, 297, 210);

      const sanitizedName = certificate.studentName.replace(/[^a-zA-Z0-9]/g, '_');
      const sanitizedNum = certificate.certificateNumber.replace(/[^a-zA-Z0-9]/g, '-');
      const fileName = `FusionEngine-Certificate-${sanitizedName}-${sanitizedNum}.pdf`;

      pdf.save(fileName);
      toast.success(`Certificate downloaded: ${fileName}`);
    } catch (err: any) {
      console.error('PDF generation failed:', err);
      toast.error('Failed to generate PDF. You can also use the Print button.');
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      {/* Off-screen Unscaled Certificate (Dedicated for 1:1 html2canvas PDF Export) */}
      <div
        style={{
          position: 'fixed',
          left: '-99999px',
          top: 0,
          width: '1122px',
          height: '793px',
          transform: 'none',
          pointerEvents: 'none',
          zIndex: -999,
          opacity: 1,
        }}
        aria-hidden="true"
      >
        <CertificateTemplate
          id="fet-official-certificate-export"
          certificate={certificate}
        />
      </div>

      <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="max-w-[95vw] lg:max-w-6xl max-h-[92vh] flex flex-col p-6 overflow-hidden">
          <DialogHeader className="flex flex-row items-center justify-between pb-3 border-b pr-6">
            <div>
              <div className="flex items-center gap-2">
                <DialogTitle className="text-xl font-bold font-serif">
                  Certificate Preview &amp; Attestation
                </DialogTitle>
                <Badge
                  variant={
                    certificate.status === 'Issued'
                      ? 'default'
                      : certificate.status === 'Revoked'
                      ? 'destructive'
                      : 'secondary'
                  }
                >
                  {certificate.status}
                </Badge>
              </div>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                Ref: <span className="font-mono font-bold text-foreground">{certificate.certificateNumber}</span> &bull; Student: {certificate.studentName}
              </DialogDescription>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyLink}
                className="gap-1.5 text-xs h-8"
                title="Copy public verification link"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy Link'}
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(verificationUrl, '_blank')}
                className="gap-1.5 text-xs h-8"
                title="Open public verification page"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Verify Live
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="gap-1.5 text-xs h-8"
              >
                <Printer className="w-3.5 h-3.5" />
                Print
              </Button>

              <Button
                size="sm"
                onClick={handleDownloadPdf}
                disabled={isExporting}
                className="gap-1.5 text-xs h-8 bg-blue-600 hover:bg-blue-700 text-white"
              >
                {isExporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                {isExporting ? 'Generating PDF...' : 'Download PDF'}
              </Button>
            </div>
          </DialogHeader>

          {/* Scaled Preview Box */}
          <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-slate-900/10 rounded-lg my-2 min-h-0">
            <div
              className="shadow-2xl rounded border bg-white overflow-hidden shrink-0"
              style={{
                width: '898px',
                height: '634px',
              }}
            >
              <div
                style={{
                  width: '1122px',
                  height: '793px',
                  transform: 'scale(0.80)',
                  transformOrigin: 'top left',
                }}
              >
                <CertificateTemplate
                  id="fet-official-certificate-preview"
                  certificate={certificate}
                />
              </div>
            </div>
          </div>

          {/* Footer Notes */}
          <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-2 border-t">
            <div>
              Verification URL: <code className="font-mono text-primary bg-muted px-1.5 py-0.5 rounded text-[10px]">{verificationUrl}</code>
            </div>
            <div>
              A4 Landscape (297 &times; 210 mm) &bull; 300 DPI Certified Vector
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
