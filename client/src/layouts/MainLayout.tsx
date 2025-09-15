import { useState, ReactNode } from 'react';
import { useLocation } from 'wouter';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartSidebar from '@/components/CartSidebar';
import CategorySidebar from '@/components/CategorySidebar';
import MobileBottomNav from '@/components/MobileBottomNav';

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [location] = useLocation();
  
  // Only show the sidebar on certain pages
  const showSidebar = !['/auth', '/checkout', '/dashboard'].some(path => 
    location.startsWith(path)
  );

  return (
    <div className="flex flex-col min-h-screen scroll-smooth">
      <Header setCartOpen={setIsCartOpen} />
      <CartSidebar isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      
      <div className="flex-grow bg-gray-50 overflow-x-hidden pb-16 md:pb-0">
        {showSidebar ? (
          <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-4">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Left sidebar - hidden on mobile */}
              <div className="hidden md:block md:w-60 flex-shrink-0">
                <div className="sticky top-4">
                  <CategorySidebar />
                </div>
              </div>
              
              {/* Main content */}
              <div className="flex-1 min-w-0">
                {children}
              </div>
            </div>
          </div>
        ) : (
          <main className="pb-16 md:pb-0">
            {children}
          </main>
        )}
      </div>
      
      <Footer />
      
      {/* Mobile Bottom Navigation - Hidden on desktop */}
      <MobileBottomNav />
      
      {/* Mobile bottom spacing to account for fixed bottom nav */}
      <div className="h-16 md:hidden" />
    </div>
  );
}
