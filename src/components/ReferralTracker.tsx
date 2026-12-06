import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { captureReferralFromUrl } from '@/portal/services/affiliateService';

/**
 * Captures ?ref=CODE or ?partner=CODE on any route, stores a 90-day attribution window,
 * and shows a brief confirmation toast so QR/referral visitors see it worked.
 */
export const ReferralTracker = () => {
  const location = useLocation();
  const lastToastedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!location.search) return;
    const params = new URLSearchParams(location.search);
    const code = (params.get('ref') || params.get('partner') || '').trim().toUpperCase();
    captureReferralFromUrl(location.search);

    if (code && lastToastedRef.current !== code) {
      lastToastedRef.current = code;
      toast.success(`Partner referral (${code}) applied!`, {
        description: 'Welcome to Fusion Engine Technology — your partner priority is active.',
        duration: 5000,
      });
    }
  }, [location.search]);

  return null;
};
