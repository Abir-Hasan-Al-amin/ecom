// Heatmap and user engagement tracking utilities
import { Analytics } from './analytics';

declare global {
  interface Window {
    hj: (...args: any[]) => void;
    _hjSettings: any;
    HS: any;
    CrazyEgg: any;
    mouseflow: any;
  }
}

export interface EngagementEvent {
  type: 'click' | 'scroll' | 'hover' | 'form_interaction' | 'time_on_page';
  element?: string;
  position?: { x: number; y: number };
  timestamp: number;
  page: string;
  userId?: string;
  sessionId: string;
}

export interface ScrollData {
  maxScroll: number;
  timeToMaxScroll: number;
  scrollEvents: Array<{
    depth: number;
    timestamp: number;
  }>;
}

export class HeatmapTracker {
  private static isInitialized = false;
  private static sessionId: string;
  private static scrollData: ScrollData = {
    maxScroll: 0,
    timeToMaxScroll: 0,
    scrollEvents: []
  };
  private static startTime = Date.now();
  private static engagementEvents: EngagementEvent[] = [];

  // Generate unique session ID
  private static generateSessionId(): string {
    return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Initialize Hotjar
  static initHotjar(siteId: string) {
    if (!siteId || typeof window === 'undefined') return;

    const hotjarScript = document.createElement('script');
    hotjarScript.innerHTML = `
      (function(h,o,t,j,a,r){
        h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
        h._hjSettings={hjid:${siteId},hjsv:6};
        a=o.getElementsByTagName('head')[0];
        r=o.createElement('script');r.async=1;
        r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
        a.appendChild(r);
      })(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');
    `;
    document.head.appendChild(hotjarScript);
    
    console.log('Hotjar heatmap tracking initialized');
  }

  // Initialize Microsoft Clarity
  static initClarity(projectId: string) {
    if (!projectId || typeof window === 'undefined') return;

    const clarityScript = document.createElement('script');
    clarityScript.innerHTML = `
      (function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
      })(window, document, "clarity", "script", "${projectId}");
    `;
    document.head.appendChild(clarityScript);
    
    console.log('Microsoft Clarity tracking initialized');
  }

  // Initialize custom engagement tracking
  static initEngagementTracking() {
    if (this.isInitialized || typeof window === 'undefined') return;

    // Initialize session ID
    this.sessionId = this.generateSessionId();

    this.setupClickTracking();
    this.setupScrollTracking();
    this.setupHoverTracking();
    this.setupFormTracking();
    this.setupTimeTracking();
    this.setupVisibilityTracking();

    this.isInitialized = true;
    console.log('Enhanced engagement tracking initialized');
  }

  // Track click events with heatmap data
  private static setupClickTracking() {
    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      const elementInfo = this.getElementInfo(target);
      
      const clickEvent: EngagementEvent = {
        type: 'click',
        element: elementInfo,
        position: { x: event.clientX, y: event.clientY },
        timestamp: Date.now(),
        page: window.location.pathname,
        sessionId: this.sessionId
      };

      this.trackEngagementEvent(clickEvent);

      // Track specific e-commerce clicks
      if (target.closest('[data-track="product-card"]')) {
        Analytics.trackCustomEvent('product_card_click', {
          element: elementInfo,
          position: clickEvent.position
        });
      }

      if (target.closest('[data-track="add-to-cart"]')) {
        Analytics.trackCustomEvent('add_to_cart_click', {
          element: elementInfo,
          position: clickEvent.position
        });
      }

      if (target.closest('[data-track="category-filter"]')) {
        Analytics.trackCustomEvent('category_filter_click', {
          element: elementInfo,
          position: clickEvent.position
        });
      }
    });
  }

  // Track scroll depth and patterns
  private static setupScrollTracking() {
    let scrollTimeout: NodeJS.Timeout;

    // Track scroll milestones
    const milestones = [25, 50, 75, 90, 100];
    const reached = new Set<number>();

    // Use the same scroll event handler to avoid duplicate listeners
    const handleScrollMilestones = () => {
      const scrollPercent = Math.round(
        (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100
      );

      milestones.forEach(milestone => {
        if (scrollPercent >= milestone && !reached.has(milestone)) {
          reached.add(milestone);
          Analytics.trackCustomEvent('scroll_depth', {
            depth: milestone,
            page: window.location.pathname,
            timeToReach: Date.now() - this.startTime
          });
        }
      });
    };

    // Combine both scroll handlers
    window.addEventListener('scroll', () => {
      const scrollPercent = Math.round(
        (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100
      );

      if (scrollPercent > this.scrollData.maxScroll) {
        this.scrollData.maxScroll = scrollPercent;
        this.scrollData.timeToMaxScroll = Date.now() - this.startTime;
      }

      this.scrollData.scrollEvents.push({
        depth: scrollPercent,
        timestamp: Date.now()
      });

      // Handle milestones
      handleScrollMilestones();

      // Debounce scroll tracking
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        this.trackScrollMilestone(scrollPercent);
      }, 250);
    });
  }

  // Track hover patterns for UX insights
  private static setupHoverTracking() {
    let hoverTimeout: NodeJS.Timeout;
    
    document.addEventListener('mouseover', (event) => {
      const target = event.target as HTMLElement;
      
      // Track hovers on key elements
      if (target.closest('[data-track="product-card"]') || 
          target.closest('button') || 
          target.closest('a')) {
        
        clearTimeout(hoverTimeout);
        hoverTimeout = setTimeout(() => {
          const elementInfo = this.getElementInfo(target);
          
          this.trackEngagementEvent({
            type: 'hover',
            element: elementInfo,
            position: { x: event.clientX, y: event.clientY },
            timestamp: Date.now(),
            page: window.location.pathname,
            sessionId: this.sessionId
          });
        }, 1000); // Track hover after 1 second
      }
    });
  }

  // Track form interactions and abandonment
  private static setupFormTracking() {
    document.addEventListener('focus', (event) => {
      const target = event.target as HTMLElement;
      
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') {
        const formElement = target.closest('form');
        const formName = formElement?.getAttribute('name') || formElement?.id || 'unknown';
        
        Analytics.trackCustomEvent('form_field_focus', {
          form: formName,
          field: target.getAttribute('name') || target.id || target.tagName.toLowerCase(),
          page: window.location.pathname
        });
      }
    });

    // Track form submission attempts
    document.addEventListener('submit', (event) => {
      const form = event.target as HTMLFormElement;
      const formName = form.getAttribute('name') || form.id || 'unknown';
      
      Analytics.trackCustomEvent('form_submit_attempt', {
        form: formName,
        page: window.location.pathname
      });
    });
  }

  // Track time on page and engagement duration
  private static setupTimeTracking() {
    const trackTimeSpent = () => {
      const timeSpent = Date.now() - this.startTime;
      
      Analytics.trackCustomEvent('time_on_page', {
        duration: timeSpent,
        page: window.location.pathname,
        scrollDepth: this.scrollData.maxScroll,
        interactions: this.engagementEvents.length
      });
    };

    // Track time milestones
    const timeouts = [10000, 30000, 60000, 120000, 300000]; // 10s, 30s, 1m, 2m, 5m
    timeouts.forEach(timeout => {
      setTimeout(() => {
        Analytics.trackCustomEvent('time_milestone', {
          milestone: timeout / 1000,
          page: window.location.pathname,
          stillActive: !document.hidden
        });
      }, timeout);
    });

    // Track when user leaves
    window.addEventListener('beforeunload', trackTimeSpent);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        trackTimeSpent();
      }
    });
  }

  // Track page visibility and user attention
  private static setupVisibilityTracking() {
    let visibilityStart = Date.now();
    
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        const visibleTime = Date.now() - visibilityStart;
        Analytics.trackCustomEvent('page_visibility', {
          action: 'hidden',
          visibleDuration: visibleTime,
          page: window.location.pathname
        });
      } else {
        visibilityStart = Date.now();
        Analytics.trackCustomEvent('page_visibility', {
          action: 'visible',
          page: window.location.pathname
        });
      }
    });
  }

  // Helper to get detailed element information
  private static getElementInfo(element: HTMLElement): string {
    const tag = element.tagName.toLowerCase();
    const id = element.id ? `#${element.id}` : '';
    const className = typeof element.className === 'string' ? element.className : '';
    const classes = className ? `.${className.split(' ').join('.')}` : '';
    const text = element.textContent?.trim().substring(0, 50) || '';
    
    return `${tag}${id}${classes} "${text}"`;
  }

  // Track custom engagement events
  private static trackEngagementEvent(event: EngagementEvent) {
    this.engagementEvents.push(event);
    
    // Send to analytics
    Analytics.trackCustomEvent('engagement_event', {
      type: event.type,
      element: event.element,
      position: event.position,
      page: event.page,
      sessionId: event.sessionId
    });

    // Limit stored events to prevent memory issues
    if (this.engagementEvents.length > 1000) {
      this.engagementEvents = this.engagementEvents.slice(-500);
    }
  }

  // Track scroll milestones
  private static trackScrollMilestone(depth: number) {
    const scrollEvent: EngagementEvent = {
      type: 'scroll',
      element: `scroll-depth-${depth}%`,
      timestamp: Date.now(),
      page: window.location.pathname,
      sessionId: this.sessionId
    };

    this.trackEngagementEvent(scrollEvent);
  }

  // Get engagement summary for current session
  static getEngagementSummary() {
    return {
      sessionId: this.sessionId,
      timeOnPage: Date.now() - this.startTime,
      maxScrollDepth: this.scrollData.maxScroll,
      totalInteractions: this.engagementEvents.length,
      clickEvents: this.engagementEvents.filter(e => e.type === 'click').length,
      scrollEvents: this.scrollData.scrollEvents.length,
      hoverEvents: this.engagementEvents.filter(e => e.type === 'hover').length,
      currentPage: window.location.pathname
    };
  }

  // Track e-commerce specific interactions
  static trackProductInteraction(productId: string, action: string, position?: { x: number; y: number }) {
    Analytics.trackCustomEvent('product_interaction', {
      productId,
      action,
      position,
      page: window.location.pathname,
      sessionId: this.sessionId
    });
  }

  // Track search interactions
  static trackSearchInteraction(searchTerm: string, resultCount: number, clickPosition?: number) {
    Analytics.trackCustomEvent('search_interaction', {
      searchTerm,
      resultCount,
      clickPosition,
      page: window.location.pathname,
      sessionId: this.sessionId
    });
  }

  // Track cart interactions
  static trackCartInteraction(action: 'view' | 'add' | 'remove' | 'checkout', productId?: string) {
    Analytics.trackCustomEvent('cart_interaction', {
      action,
      productId,
      page: window.location.pathname,
      sessionId: this.sessionId
    });
  }

  // Track mobile vs desktop interactions
  static trackDeviceInteraction() {
    const isMobile = window.innerWidth <= 768;
    const deviceType = isMobile ? 'mobile' : 'desktop';
    
    Analytics.trackCustomEvent('device_interaction', {
      deviceType,
      screenWidth: window.innerWidth,
      screenHeight: window.innerHeight,
      userAgent: navigator.userAgent,
      sessionId: this.sessionId
    });
  }
}

// Configuration for heatmap services
export const heatmapConfig = {
  HOTJAR_SITE_ID: import.meta.env.VITE_HOTJAR_SITE_ID || '',
  CLARITY_PROJECT_ID: import.meta.env.VITE_CLARITY_PROJECT_ID || '',
  
  // Initialize all heatmap tracking
  init() {
    if (this.HOTJAR_SITE_ID) {
      HeatmapTracker.initHotjar(this.HOTJAR_SITE_ID);
    }
    
    if (this.CLARITY_PROJECT_ID) {
      HeatmapTracker.initClarity(this.CLARITY_PROJECT_ID);
    }
    
    // Always initialize custom engagement tracking
    HeatmapTracker.initEngagementTracking();
    HeatmapTracker.trackDeviceInteraction();
  }
};