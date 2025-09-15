import { Link, useLocation } from 'wouter';
import { Home, ShoppingCart, Heart, User } from 'lucide-react';
import { useCart } from '@/contexts/cart-context';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';

export default function MobileBottomNav() {
  const [location] = useLocation();
  const { totalItems } = useCart();
  const { user } = useAuth();

  const navItems = [
    {
      icon: Home,
      label: 'Home',
      href: '/',
      active: location === '/'
    },
    {
      icon: ShoppingCart,
      label: 'Cart',
      href: '/cart',
      active: location === '/cart',
      badge: totalItems > 0 ? totalItems : null
    },
    {
      icon: Heart,
      label: 'Wishlist',
      href: '/wishlist',
      active: location === '/wishlist'
    },
    {
      icon: User,
      label: user ? 'Account' : 'Sign In',
      href: user ? '/account' : '/auth',
      active: location === '/account' || (!user && location === '/auth')
    }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 md:hidden">
      <div className="grid grid-cols-4 h-16 safe-area-bottom">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <div className={cn(
                "flex flex-col items-center justify-center h-full min-w-[44px] relative transition-colors duration-200",
                item.active 
                  ? "text-blue-600 bg-blue-50" 
                  : "text-gray-600 hover:text-blue-600 hover:bg-gray-50"
              )}>
                <div className="relative">
                  <Icon className="h-5 w-5 mb-1" />
                  {item.badge && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </div>
                <span className="text-xs font-medium truncate">{item.label}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}