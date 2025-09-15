import { ReactNode, useEffect } from 'react';
import { analyticsConfig } from '@/lib/analytics';

interface AnalyticsProviderProps {
  children: ReactNode;
  gtmId?: string;
  metaPixelId?: string;
}

export default function AnalyticsProvider({ 
  children, 
  gtmId, 
  metaPixelId 
}: AnalyticsProviderProps) {
  useEffect(() => {
    // Override config if props are provided
    if (gtmId) analyticsConfig.GTM_CONTAINER_ID = gtmId;
    if (metaPixelId) analyticsConfig.META_PIXEL_ID = metaPixelId;
    
    // Initialize analytics
    analyticsConfig.init();
  }, [gtmId, metaPixelId]);

  return <>{children}</>;
}