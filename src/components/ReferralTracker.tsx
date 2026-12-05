import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { captureReferralFromUrl } from '@/portal/services/affiliateService';

/**
 * Captures ?ref=CODE or ?partner=CODE on any route and stores a 90-day attribution window.
 */
export const ReferralTracker = () => {
  const location = useLocation();

  useEffect(() => {
    if (location.search) {
      captureReferralFromUrl(location.search);
    }
  }, [location.search]);

  return null;
};
