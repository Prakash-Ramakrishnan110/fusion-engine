import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { captureReferralFromUrl } from '@/portal/services/affiliateService';
import { ReferralWelcomeModal } from './ReferralWelcomeModal';

/**
 * Captures ?ref=CODE or ?partner=CODE on any route, stores a 90-day attribution window,
 * shows a confirmation toast, and opens the QR Scan Mini-Dashboard for the visitor.
 */
export const ReferralTracker = () => {
  const location = useLocation();
  const lastHandledRef = useRef<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeCode, setActiveCode] = useState('');

  useEffect(() => {
    if (!location.search) return;
    const params = new URLSearchParams(location.search);
    const code = (params.get('ref') || params.get('partner') || '').trim().toUpperCase();
    captureReferralFromUrl(location.search);

    if (code && lastHandledRef.current !== code) {
      lastHandledRef.current = code;
      setActiveCode(code);
      setModalOpen(true);
      toast.success(`Partner referral (${code}) applied!`, {
        description: 'Welcome to Fusion Engine Technology — your partner priority is active.',
        duration: 4000,
      });
    }
  }, [location.search]);

  if (!activeCode) return null;

  return (
    <ReferralWelcomeModal
      open={modalOpen}
      onOpenChange={setModalOpen}
      referralCode={activeCode}
    />
  );
};
