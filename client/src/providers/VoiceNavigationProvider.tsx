import React, { createContext, useContext, useEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import { useVoiceGuidance } from '@/hooks/use-voice-guidance';
import { useCart } from '@/contexts/cart-context';
import { useToast } from '@/hooks/use-toast';

interface VoiceNavigationContextType {
  announceNavigation: (message: string) => void;
  announceProduct: (name: string, price: string, rating?: number) => void;
  announceCartAction: (action: string, productName?: string) => void;
}

const VoiceNavigationContext = createContext<VoiceNavigationContextType | null>(null);

export function useVoiceNavigation() {
  const context = useContext(VoiceNavigationContext);
  if (!context) {
    throw new Error('useVoiceNavigation must be used within VoiceNavigationProvider');
  }
  return context;
}

export function VoiceNavigationProvider({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const navigate = (path: string) => {
    window.location.href = path;
  };
  const { toast } = useToast();
  const { addToCart } = useCart();
  const {
    speak,
    registerCommand,
    unregisterCommand,
    announcePageContent,
    announceProduct: voiceAnnounceProduct,
    announceNavigation: voiceAnnounceNavigation
  } = useVoiceGuidance();

  const lastAnnouncementRef = useRef<string>('');
  const currentProductRef = useRef<any>(null);

  // Register voice commands
  useEffect(() => {
    const commands = [
      // Navigation Commands
      {
        command: 'go-home',
        description: 'Navigate to home page',
        keywords: ['go home', 'home page', 'main page'],
        action: () => {
          navigate('/');
          speak('Navigating to home page');
        }
      },
      {
        command: 'show-products',
        description: 'View all products',
        keywords: ['show products', 'product page', 'all products', 'browse products'],
        action: () => {
          navigate('/products');
          speak('Showing all products');
        }
      },
      {
        command: 'go-to-cart',
        description: 'View shopping cart',
        keywords: ['go to cart', 'shopping cart', 'view cart', 'my cart'],
        action: () => {
          navigate('/checkout');
          speak('Opening shopping cart');
        }
      },
      {
        command: 'my-account',
        description: 'Access account page',
        keywords: ['my account', 'account page', 'profile'],
        action: () => {
          navigate('/account');
          speak('Opening your account');
        }
      },
      {
        command: 'search-product',
        description: 'Search for products',
        keywords: ['search for', 'find product', 'look for'],
        action: () => {
          // Extract search term from voice command
          const searchTerm = extractSearchTerm();
          if (searchTerm) {
            navigate(`/search?q=${encodeURIComponent(searchTerm)}`);
            speak(`Searching for ${searchTerm}`);
          } else {
            speak('Please specify what you want to search for');
          }
        }
      },

      // Product Commands
      {
        command: 'add-to-cart',
        description: 'Add current product to cart',
        keywords: ['add to cart', 'buy this', 'purchase this'],
        action: () => {
          if (currentProductRef.current) {
            addToCart(currentProductRef.current, 1);
            speak(`Added ${currentProductRef.current.name} to cart`);
            toast({
              title: 'Added to Cart',
              description: `${currentProductRef.current.name} has been added to your cart.`
            });
          } else {
            speak('No product selected. Please navigate to a product page first.');
          }
        }
      },
      {
        command: 'read-description',
        description: 'Read product description',
        keywords: ['read description', 'product details', 'tell me about this'],
        action: () => {
          if (currentProductRef.current?.description) {
            speak(currentProductRef.current.description, 'high');
          } else {
            speak('No product description available');
          }
        }
      },
      {
        command: 'show-price',
        description: 'Announce product price',
        keywords: ['show price', 'how much', 'what price', 'cost'],
        action: () => {
          if (currentProductRef.current) {
            const price = formatPrice(currentProductRef.current.price);
            speak(`The price is ${price}`, 'high');
          } else {
            speak('No product selected');
          }
        }
      },

      // General Commands
      {
        command: 'repeat',
        description: 'Repeat last announcement',
        keywords: ['repeat', 'say again', 'repeat that'],
        action: () => {
          if (lastAnnouncementRef.current) {
            speak(lastAnnouncementRef.current, 'high');
          } else {
            speak('Nothing to repeat');
          }
        }
      },
      {
        command: 'scroll-down',
        description: 'Scroll down the page',
        keywords: ['scroll down', 'go down', 'next section'],
        action: () => {
          window.scrollBy({ top: window.innerHeight * 0.7, behavior: 'smooth' });
          speak('Scrolling down');
        }
      },
      {
        command: 'scroll-up',
        description: 'Scroll up the page',
        keywords: ['scroll up', 'go up', 'previous section'],
        action: () => {
          window.scrollBy({ top: -window.innerHeight * 0.7, behavior: 'smooth' });
          speak('Scrolling up');
        }
      },
      {
        command: 'go-to-top',
        description: 'Go to top of page',
        keywords: ['go to top', 'top of page', 'scroll to top'],
        action: () => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          speak('Going to top of page');
        }
      }
    ];

    // Register all commands
    commands.forEach(command => registerCommand(command));

    // Cleanup function
    return () => {
      commands.forEach(command => unregisterCommand(command.command));
    };
  }, [navigate, speak, registerCommand, unregisterCommand, addToCart, toast]);

  // Announce page changes
  useEffect(() => {
    const pageAnnouncements: Record<string, string> = {
      '/': 'Welcome to FOXYBD home page. Browse featured products and categories.',
      '/products': 'Product listing page. Browse all available products.',
      '/search': 'Search results page. Review found products and recommendations.',
      '/checkout': 'Shopping cart page. Review items and proceed to checkout.',
      '/account': 'Account page. Manage your profile, orders, and wishlist.',
      '/auth': 'Authentication page. Sign in or create new account.'
    };

    const announcement = pageAnnouncements[location] || `Navigated to ${location}`;
    announcePageContent(announcement);
    lastAnnouncementRef.current = announcement;
  }, [location, announcePageContent]);

  // Helper functions
  const extractSearchTerm = (): string | null => {
    // This would extract search terms from the voice command
    // For now, we'll prompt for search terms
    return null;
  };

  const formatPrice = (price: number): string => {
    return new Intl.NumberFormat('en-BD', {
      style: 'currency',
      currency: 'BDT',
      minimumFractionDigits: 0
    }).format(price);
  };

  const announceNavigation = (message: string) => {
    voiceAnnounceNavigation(message);
    lastAnnouncementRef.current = message;
  };

  const announceProduct = (name: string, price: string, rating?: number) => {
    voiceAnnounceProduct(name, price, rating);
    const announcement = `Product: ${name}, Price: ${price}${rating ? `, Rating: ${rating} stars` : ''}`;
    lastAnnouncementRef.current = announcement;
  };

  const announceCartAction = (action: string, productName?: string) => {
    const message = productName ? `${action} ${productName}` : action;
    speak(message);
    lastAnnouncementRef.current = message;
  };

  // Set current product for voice commands
  const setCurrentProduct = (product: any) => {
    currentProductRef.current = product;
  };

  // Expose setCurrentProduct globally for product pages
  useEffect(() => {
    (window as any).setCurrentVoiceProduct = setCurrentProduct;
    return () => {
      delete (window as any).setCurrentVoiceProduct;
    };
  }, []);

  const contextValue: VoiceNavigationContextType = {
    announceNavigation,
    announceProduct,
    announceCartAction
  };

  return (
    <VoiceNavigationContext.Provider value={contextValue}>
      {children}
    </VoiceNavigationContext.Provider>
  );
}