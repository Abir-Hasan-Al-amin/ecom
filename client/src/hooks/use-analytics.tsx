import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { Analytics } from '@/lib/analytics';
import { HeatmapTracker } from '@/lib/heatmap';

// Hook to track page views automatically
export function usePageTracking() {
  const [location] = useLocation();

  useEffect(() => {
    // Track page view when route changes
    const url = window.location.href;
    const title = document.title;
    
    Analytics.trackPageView(url, title);
  }, [location]);
}

// Hook for ecommerce tracking
export function useEcommerceTracking() {
  return {
    trackProductView: Analytics.trackProductView,
    trackAddToCart: Analytics.trackAddToCart,
    trackRemoveFromCart: Analytics.trackRemoveFromCart,
    trackBeginCheckout: Analytics.trackBeginCheckout,
    trackPurchase: Analytics.trackPurchase,
    trackSearch: Analytics.trackSearch,
    trackRegistration: Analytics.trackRegistration,
    trackLogin: Analytics.trackLogin,
    trackCustomEvent: Analytics.trackCustomEvent,
    trackChatbotInteraction: Analytics.trackChatbotInteraction,
    trackAISearch: Analytics.trackAISearch,
  };
}

// Hook for heatmap and engagement tracking
export function useHeatmapTracking() {
  return {
    trackProductInteraction: HeatmapTracker.trackProductInteraction,
    trackSearchInteraction: HeatmapTracker.trackSearchInteraction,
    trackCartInteraction: HeatmapTracker.trackCartInteraction,
    getEngagementSummary: HeatmapTracker.getEngagementSummary,
  };
}