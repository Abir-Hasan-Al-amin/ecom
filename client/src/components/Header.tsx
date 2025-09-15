import { useState, useRef } from 'react';
import { Link, useLocation } from 'wouter';
import { useAuth } from '@/hooks/use-auth';
import { useCart } from '@/contexts/cart-context';
import { 
  User, 
  Search, 
  ShoppingCart, 
  Menu, 
  X,
  Sparkles,
  Heart,
  ChevronDown,
  MessageSquare
} from 'lucide-react';
import MegaMenu from './MegaMenu';
import { SupportTicketDialog } from './SupportTicketDialog';
import airConditionerIcon from '@assets/air-conditioner_1751233865728.png';
import foxyLogo from '@assets/WhatsApp Image 2025-06-29 at 15.21.35_1751234790240.jpeg';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';

export default function Header({ 
  setCartOpen 
}: { 
  setCartOpen: (open: boolean) => void 
}) {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  const { totalItems } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [, navigate] = useLocation();
  
  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };
  
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Navigate to intelligent search results page
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };
  
  const handleLogout = () => {
    logoutMutation.mutate();
  };
  
  const handleCartClick = () => {
    setCartOpen(true);
  };
  
  const getInitials = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`;
    }
    if (user?.username) {
      return user.username[0].toUpperCase();
    }
    return 'U';
  };
  
  // Categories for side menu
  const categories = [
    { icon: <img src={airConditionerIcon} alt="Air Conditioners" className="w-4 h-4 mr-2 object-contain" />, name: 'Air Conditioners', slug: 'air-conditioners' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm header-container">
      {/* Top banner with promotions - iPhone optimized */}
      <div className="bg-gray-100 py-2 px-3 text-center text-xs sm:text-sm">
        <p className="truncate">Special Offer: Free shipping on orders over ৳5,000! <span className="font-medium">Shop Now</span></p>
      </div>
      
      {/* Main header - iPhone optimized */}
      <div className="bg-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16 md:h-20">
            {/* Left section: Mobile menu + Logo */}
            <div className="flex items-center flex-shrink-0">
              {/* Mobile menu button - iPhone touch-friendly */}
              <div className="md:hidden mr-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleMobileMenu}
                  className="text-white hover:bg-blue-700 p-3 min-w-[44px] min-h-[44px] flex items-center justify-center"
                >
                  {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </Button>
              </div>

              {/* Logo - iPhone optimized sizing */}
              <Link href="/" className="flex items-center">
                <img 
                  src={foxyLogo} 
                  alt="FOXYBD" 
                  className="h-8 sm:h-10 md:h-12 w-8 sm:w-10 md:w-12 rounded-full object-cover cursor-pointer hover:scale-105 transition-transform duration-300"
                />
              </Link>
              
              {/* Desktop Navigation Menu - closer to logo */}
              <div className="hidden md:flex items-center ml-6">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setMegaMenuOpen(!megaMenuOpen)}
                  className="text-white hover:bg-blue-700 px-4 py-2 font-medium"
                >
                  <Menu className="h-4 w-4 mr-2" />
                  All Categories
                  <ChevronDown className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </div>
            
            {/* Right section: My Account + Cart - prominently positioned */}
            <div className="flex items-center space-x-4 flex-shrink-0">
              {/* My Account button */}
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="text-white hover:bg-blue-700 px-3 py-2 flex items-center gap-2 min-w-[44px] min-h-[44px] font-medium">
                      <User className="h-5 w-5" />
                      <span className="hidden sm:inline">My Account</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem>
                      <Link href="/account" className="flex items-center w-full">
                        <User className="h-4 w-4 mr-2" />
                        Account
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Link href="/dashboard/orders" className="flex items-center w-full">
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        Orders
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Link href="/dashboard/settings" className="flex items-center w-full">
                        <User className="h-4 w-4 mr-2" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                    {user?.role === "admin" && (
                      <DropdownMenuItem>
                        <Link href="/admin" className="flex items-center w-full">
                          <Sparkles className="h-4 w-4 mr-2 text-blue-600" />
                          <span className="text-blue-600 font-medium">Admin Panel</span>
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout}>
                      <User className="h-4 w-4 mr-2" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link href="/auth">
                  <Button variant="ghost" className="text-white hover:bg-blue-700 px-3 py-2 flex items-center gap-2 min-w-[44px] min-h-[44px] font-medium">
                    <User className="h-5 w-5" />
                    <span className="hidden sm:inline">My Account</span>
                  </Button>
                </Link>
              )}
              
              {/* Cart button */}
              <Button 
                variant="ghost" 
                className="text-white hover:bg-blue-700 relative px-3 py-2 flex items-center min-w-[44px] min-h-[44px]"
                onClick={handleCartClick}
              >
                <ShoppingCart className="h-6 w-6" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white transform bg-red-500 rounded-full min-w-[18px] h-[18px]">
                    {totalItems}
                  </span>
                )}
              </Button>
            </div>
          </div>

          {/* Desktop search bar - positioned below header */}
          <div className="hidden md:block px-4 pb-4">
            <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto">
              <div className="flex h-12 bg-white rounded-lg shadow-sm overflow-hidden">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 h-full px-4 border-0 text-gray-900 focus:outline-none focus:ring-0 bg-white rounded-l-lg text-base"
                />
                <button 
                  type="submit"
                  className="w-12 h-full bg-yellow-500 hover:bg-yellow-600 text-white flex items-center justify-center border-0 rounded-r-lg transition-colors"
                >
                  <Search className="h-5 w-5" />
                </button>
              </div>
            </form>
          </div>

          {/* Mobile search bar - iPhone optimized */}
          <div className="md:hidden px-3 pb-3">
            <form onSubmit={handleSearch} className="relative w-full">
              <div className="flex h-12 bg-white rounded-lg shadow-sm overflow-hidden">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 h-full px-4 border-0 text-gray-900 focus:outline-none focus:ring-0 bg-white rounded-l-lg text-base touch-target"
                />
                <button 
                  type="submit"
                  className="w-12 h-full bg-yellow-500 hover:bg-yellow-600 text-white flex items-center justify-center border-0 rounded-r-lg transition-colors touch-target"
                >
                  <Search className="h-5 w-5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Mobile navigation overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black bg-opacity-50" onClick={() => setMobileMenuOpen(false)}>
          <div className="fixed inset-y-0 left-0 w-80 bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-lg font-semibold">Menu</h2>
              <Button variant="ghost" size="sm" onClick={() => setMobileMenuOpen(false)}>
                <X className="h-6 w-6" />
              </Button>
            </div>
            
            <div className="p-4 space-y-4">
              {/* Categories */}
              <div className="space-y-2">
                <h3 className="font-medium text-gray-900 mb-3">Categories</h3>
                {categories.map((category) => (
                  <Link key={category.slug} href={`/categories/${category.slug}`}>
                    <div className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors" onClick={() => setMobileMenuOpen(false)}>
                      {category.icon}
                      <span className="text-gray-700">{category.name}</span>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="border-t pt-4 space-y-2">
                <Link href="/products?feature=new">
                  <div className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors" onClick={() => setMobileMenuOpen(false)}>
                    <Sparkles className="w-4 h-4 mr-2 text-blue-500" />
                    <span className="text-gray-700">New Arrivals</span>
                  </div>
                </Link>
                <Link href="/products?feature=sale">
                  <div className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors" onClick={() => setMobileMenuOpen(false)}>
                    <span className="w-4 h-4 mr-2 bg-red-500 rounded-full"></span>
                    <span className="text-red-600 font-medium">Sale</span>
                  </div>
                </Link>
              </div>

              <div className="border-t pt-4 space-y-2">
                <Link href="/track-order">
                  <div className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors" onClick={() => setMobileMenuOpen(false)}>
                    <span className="text-gray-700">Track Order</span>
                  </div>
                </Link>
                <div className="p-3">
                  <SupportTicketDialog>
                    <div className="flex items-center text-left rounded-lg hover:bg-gray-50 transition-colors w-full">
                      <MessageSquare className="w-4 h-4 mr-2 text-blue-500" />
                      <span className="text-gray-700">Support</span>
                    </div>
                  </SupportTicketDialog>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Secondary navigation - Minimalist */}
      <nav className="hidden md:block bg-white/95 backdrop-blur-sm border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-14">
            {/* Desktop categories - Clean minimal */}
            <div className="flex space-x-10 items-center">
              {categories.map((category) => (
                <Link key={category.slug} href={`/categories/${category.slug}`}>
                  <span className="text-muted-foreground hover:text-primary flex items-center text-sm font-light cursor-pointer transition-colors duration-200">
                    {category.icon}
                    {category.name}
                  </span>
                </Link>
              ))}
              <Link href="/products?feature=new">
                <span className="text-muted-foreground hover:text-primary flex items-center text-sm font-light cursor-pointer transition-colors duration-200">
                  New Arrivals
                </span>
              </Link>
              <Link href="/products?feature=sale">
                <span className="text-accent hover:text-accent/80 flex items-center text-sm font-medium cursor-pointer transition-colors duration-200">
                  Sale
                </span>
              </Link>
            </div>
            
            {/* Order tracking and support links - Minimal */}
            <div className="hidden md:flex items-center space-x-6 text-sm">
              <Link href="/track-order">
                <span className="text-muted-foreground hover:text-primary cursor-pointer font-light transition-colors duration-200">Track Order</span>
              </Link>
              <Link href="/support">
                <span className="text-muted-foreground hover:text-primary cursor-pointer font-light transition-colors duration-200">Support</span>
              </Link>
            </div>
          </div>
        </div>
      </nav>
      
      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="sm:hidden bg-white shadow-lg">
          <div className="py-2 space-y-1">
            <div className="px-4 py-2 font-medium text-gray-900 border-b">Categories</div>
            {categories.map((category) => (
              <Link key={category.slug} href={`/categories/${category.slug}`}>
                <div className="block px-4 py-2 text-gray-700 hover:bg-gray-100 flex items-center" onClick={() => setMobileMenuOpen(false)}>
                  {category.icon}
                  {category.name}
                </div>
              </Link>
            ))}
            <Link href="/products?feature=new">
              <div className="block px-4 py-2 text-gray-700 hover:bg-gray-100" onClick={() => setMobileMenuOpen(false)}>
                New Arrivals
              </div>
            </Link>
            <Link href="/products?feature=sale">
              <div className="block px-4 py-2 text-red-600 hover:bg-gray-100" onClick={() => setMobileMenuOpen(false)}>
                Sale
              </div>
            </Link>
            <div className="border-t border-gray-200"></div>
            <Link href="/track-order">
              <div className="block px-4 py-2 text-gray-700 hover:bg-gray-100" onClick={() => setMobileMenuOpen(false)}>
                Track Order
              </div>
            </Link>
            <Link href="/support">
              <div className="block px-4 py-2 text-gray-700 hover:bg-gray-100" onClick={() => setMobileMenuOpen(false)}>
                Help & Support
              </div>
            </Link>
          </div>
        </div>
      )}
      
      {/* Mega Menu */}
      <MegaMenu isOpen={megaMenuOpen} onClose={() => setMegaMenuOpen(false)} />
    </header>
  );
}
