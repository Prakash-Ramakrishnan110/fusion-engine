import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Loader2, Mail, Send, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import type { Affiliate } from '../types/affiliate';
import {
  buildPartnerLinks,
  generatePartnerGmailUrl,
  getPartnerApprovalEmailTemplate,
  sendPartnerEmail,
} from '../services/partnerEmailService';

interface PartnerEmailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  affiliate: Affiliate | null;
}

export const PartnerEmailModal: React.FC<PartnerEmailModalProps> = ({
  open,
  onOpenChange,
  affiliate,
}) => {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (open && affiliate) {
      const tpl = getPartnerApprovalEmailTemplate(affiliate);
      setSubject(tpl.subject);
      setBody(tpl.body);
    }
  }, [open, affiliate]);

  if (!affiliate) return null;

  const { referralLink, partnerCardLink } = buildPartnerLinks(affiliate.referralCode);

  const handleSendEmailJS = async () => {
    if (!subject.trim() || !body.trim()) {
      toast.error('Subject and message cannot be empty.');
      return;
    }
    setSending(true);
    const res = await sendPartnerEmail({
      toEmail: affiliate.email,
      toName: affiliate.fullName,
      referralCode: affiliate.referralCode,
      subject: subject.trim(),
      body: body.trim(),
    });
    setSending(false);

    if (res.success) {
      toast.success(`Partner welcome kit sent to ${affiliate.email}!`);
      onOpenChange(false);
    } else {
      toast.warning(`EmailJS notice: ${res.error}. Try "Open in Gmail" below.`);
    }
  };

  const handleOpenGmail = () => {
    window.open(generatePartnerGmailUrl(affiliate.email, subject, body), '_blank');
    toast.success(`Gmail compose opened for ${affiliate.email}`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-600" />
            Send Partner Welcome &amp; Card Email
          </DialogTitle>
          <DialogDescription>
            Send <strong>{affiliate.fullName}</strong> ({affiliate.email}) their approved referral link and Digital Partner Card.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-lg bg-muted/50 border text-xs">
            <Badge className="bg-emerald-600 text-white">{affiliate.tier} Tier</Badge>
            <span className="font-mono font-semibold">{affiliate.referralCode}</span>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground truncate">
              Card: <code className="text-foreground">{partnerCardLink}</code>
            </span>
          </div>

          <div className="text-[11px] text-muted-foreground">
            Referral Link included: <code className="text-foreground">{referralLink}</code>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold">Subject</label>
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold">Email Body</label>
            <Textarea
              rows={12}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="font-mono text-xs leading-relaxed"
            />
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Skip for Now
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleOpenGmail}
            className="gap-1.5"
          >
            <ExternalLink className="w-4 h-4" />
            Open in Gmail
          </Button>
          <Button
            type="button"
            disabled={sending}
            onClick={handleSendEmailJS}
            className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <Mail className="w-4 h-4 hidden" />
            {sending ? 'Sending...' : 'Send Email Now'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
