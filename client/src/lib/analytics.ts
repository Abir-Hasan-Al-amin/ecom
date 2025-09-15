// Analytics and tracking utilities
import { Product } from '@shared/schema';

declare global {
  interface Window {
    gtag: (...args: any[]) => void;
    dataLayer: any[];
    fbq: (...args: any[]) => void;
    _fbq: any;
  }
}

export interface EcommerceEvent {
  event: string;
  ecommerce: {
    currency: string;
    value: number;
    items: Array<{
      item_id: string;
      item_name: string;
      category: string;
      price: number;
      quantity: number;
    }>;
  };
}

export class Analytics {
  private static isGTMLoaded = false;
  private static isMetaPixelLoaded = false;

  // Initialize Google Tag Manager
  static initGTM(containerId: string) {
    if (this.isGTMLoaded || !containerId) return;

    // GTM script injection
    const gtmScript = document.createElement('script');
    gtmScript.innerHTML = `
      (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
      new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
      j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
      'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
      })(window,document,'script','dataLayer','${containerId}');
    `;
    document.head.appendChild(gtmScript);

    // GTM noscript fallback
    const noscript = document.createElement('noscript');
    noscript.innerHTML = `<iframe src="https://www.googletagmanager.com/ns.html?id=${containerId}" height="0" width="0" style="display:none;visibility:hidden"></iframe>`;
    document.body.appendChild(noscript);

    this.isGTMLoaded = true;
    console.log('Google Tag Manager initialized');
  }

  // Initialize Meta Pixel
  static initMetaPixel(pixelId: string) {
    if (this.isMetaPixelLoaded || !pixelId) return;

    // Meta Pixel base code
    const pixelScript = document.createElement('script');
    pixelScript.innerHTML = `
      !function(f,b,e,v,n,t,s)
      {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
      n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t,s)}(window, document,'script',
      'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', '${pixelId}');
      fbq('track', 'PageView');
    `;
    document.head.appendChild(pixelScript);

    // Meta Pixel noscript fallback
    const noscript = document.createElement('noscript');
    noscript.innerHTML = `<img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1" />`;
    document.body.appendChild(noscript);

    this.isMetaPixelLoaded = true;
    console.log('Meta Pixel initialized');
  }

  // Track page views
  static trackPageView(url: string, title: string) {
    // GTM page view
    if (window.dataLayer) {
      window.dataLayer.push({
        event: 'page_view',
        page_location: url,
        page_title: title
      });
    }

    // Meta Pixel page view
    if (window.fbq) {
      window.fbq('track', 'PageView');
    }
  }

  // Track product views
  static trackProductView(product: Product) {
    // GTM Enhanced Ecommerce
    if (window.dataLayer) {
      window.dataLayer.push({
        event: 'view_item',
        ecommerce: {
          currency: 'BDT',
          value: product.price,
          items: [{
            item_id: product.id.toString(),
            item_name: product.name,
            category: 'Electronics',
            price: product.price,
            quantity: 1
          }]
        }
      });
    }

    // Meta Pixel content view
    if (window.fbq) {
      window.fbq('track', 'ViewContent', {
        content_type: 'product',
        content_ids: [product.id.toString()],
        content_name: product.name,
        value: product.price,
        currency: 'BDT'
      });
    }
  }

  // Track add to cart events
  static trackAddToCart(product: Product, quantity: number = 1) {
    const value = product.price * quantity;

    // GTM Enhanced Ecommerce
    if (window.dataLayer) {
      window.dataLayer.push({
        event: 'add_to_cart',
        ecommerce: {
          currency: 'BDT',
          value: value,
          items: [{
            item_id: product.id.toString(),
            item_name: product.name,
            category: 'Electronics',
            price: product.price,
            quantity: quantity
          }]
        }
      });
    }

    // Meta Pixel add to cart
    if (window.fbq) {
      window.fbq('track', 'AddToCart', {
        content_type: 'product',
        content_ids: [product.id.toString()],
        content_name: product.name,
        value: value,
        currency: 'BDT'
      });
    }
  }

  // Track remove from cart events
  static trackRemoveFromCart(product: Product, quantity: number = 1) {
    const value = product.price * quantity;

    // GTM Enhanced Ecommerce
    if (window.dataLayer) {
      window.dataLayer.push({
        event: 'remove_from_cart',
        ecommerce: {
          currency: 'BDT',
          value: value,
          items: [{
            item_id: product.id.toString(),
            item_name: product.name,
            category: 'Electronics',
            price: product.price,
            quantity: quantity
          }]
        }
      });
    }
  }

  // Track checkout initiation
  static trackBeginCheckout(items: Array<{product: Product, quantity: number}>) {
    const totalValue = items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    
    const ecommerceItems = items.map(item => ({
      item_id: item.product.id.toString(),
      item_name: item.product.name,
      category: 'Electronics',
      price: item.product.price,
      quantity: item.quantity
    }));

    // GTM Enhanced Ecommerce
    if (window.dataLayer) {
      window.dataLayer.push({
        event: 'begin_checkout',
        ecommerce: {
          currency: 'BDT',
          value: totalValue,
          items: ecommerceItems
        }
      });
    }

    // Meta Pixel checkout
    if (window.fbq) {
      window.fbq('track', 'InitiateCheckout', {
        content_type: 'product',
        content_ids: items.map(item => item.product.id.toString()),
        value: totalValue,
        currency: 'BDT',
        num_items: items.length
      });
    }
  }

  // Track purchase completion
  static trackPurchase(
    orderId: string, 
    items: Array<{product: Product, quantity: number}>,
    total: number,
    shipping: number = 0,
    tax: number = 0
  ) {
    const ecommerceItems = items.map(item => ({
      item_id: item.product.id.toString(),
      item_name: item.product.name,
      category: 'Electronics',
      price: item.product.price,
      quantity: item.quantity
    }));

    // GTM Enhanced Ecommerce
    if (window.dataLayer) {
      window.dataLayer.push({
        event: 'purchase',
        ecommerce: {
          transaction_id: orderId,
          currency: 'BDT',
          value: total,
          shipping: shipping,
          tax: tax,
          items: ecommerceItems
        }
      });
    }

    // Meta Pixel purchase
    if (window.fbq) {
      window.fbq('track', 'Purchase', {
        content_type: 'product',
        content_ids: items.map(item => item.product.id.toString()),
        value: total,
        currency: 'BDT',
        num_items: items.length
      });
    }
  }

  // Track search events
  static trackSearch(searchTerm: string, resultCount: number = 0) {
    // GTM search event
    if (window.dataLayer) {
      window.dataLayer.push({
        event: 'search',
        search_term: searchTerm,
        search_results: resultCount
      });
    }

    // Meta Pixel search
    if (window.fbq) {
      window.fbq('track', 'Search', {
        search_string: searchTerm
      });
    }
  }

  // Track user registration
  static trackRegistration(method: string = 'email') {
    // GTM sign up event
    if (window.dataLayer) {
      window.dataLayer.push({
        event: 'sign_up',
        method: method
      });
    }

    // Meta Pixel registration
    if (window.fbq) {
      window.fbq('track', 'CompleteRegistration');
    }
  }

  // Track user login
  static trackLogin(method: string = 'email') {
    // GTM login event
    if (window.dataLayer) {
      window.dataLayer.push({
        event: 'login',
        method: method
      });
    }
  }

  // Track custom events
  static trackCustomEvent(eventName: string, parameters: any = {}) {
    // GTM custom event
    if (window.dataLayer) {
      window.dataLayer.push({
        event: eventName,
        ...parameters
      });
    }

    // Meta Pixel custom event
    if (window.fbq) {
      window.fbq('trackCustom', eventName, parameters);
    }
  }



  // Track AI search usage
  static trackAISearch(query: string, resultCount: number, hasRecommendations: boolean) {
    this.trackCustomEvent('ai_search', {
      query_type: 'intelligent',
      search_term: query,
      result_count: resultCount,
      has_recommendations: hasRecommendations
    });
  }
}

// Environment-based configuration
export const analyticsConfig = {
  // These would typically come from environment variables
  GTM_CONTAINER_ID: import.meta.env.VITE_GTM_CONTAINER_ID || '',
  META_PIXEL_ID: import.meta.env.VITE_META_PIXEL_ID || '',
  
  // Initialize analytics if IDs are provided
  init() {
    if (this.GTM_CONTAINER_ID) {
      Analytics.initGTM(this.GTM_CONTAINER_ID);
    }
    
    if (this.META_PIXEL_ID) {
      Analytics.initMetaPixel(this.META_PIXEL_ID);
    }
  }
};