import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/contexts/cart-context";
import {
  User,
  Search,
  ShoppingCart,
  Menu,
  X,
  Sparkles,
  Heart,
  ChevronDown,
  MessageSquare,
} from "lucide-react";
import MegaMenu from "./MegaMenu";
import { SupportTicketDialog } from "./SupportTicketDialog";
import airConditionerIcon from "@assets/air-conditioner_1751233865728.png";
import foxyLogo from "@assets/WhatsApp Image 2025-06-29 at 15.21.35_1751234790240.jpeg";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Category } from "@shared/schema";
import { CategorySkeleton } from "@/pages/home-page";

export default function Header({
  setCartOpen,
}: {
  setCartOpen: (open: boolean) => void;
}) {

    const { data: categories, isLoading: isLoadingCategories } = useQuery<
      Category[]
    >({
      queryKey: ["/api/categories"],
      queryFn: async () => {
        const res = await fetch("/api/categories");
        if (!res.ok) {
          throw new Error("Failed to fetch categories");
        }
        return res.json();
      },
      cacheTime: 0,
      staleTime: 0,
      refetchOnWindowFocus: true,
    });
    
  const [location, navigate] = useLocation();
  const { user, logoutMutation } = useAuth();
  const { totalItems } = useCart();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const toggleMobileMenu = () => setMobileMenuOpen((prev) => !prev);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const handleCartClick = () => {
    setCartOpen(true);
  };

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      {/* Top banner */}
      <div className="bg-gray-100 py-2 px-3 text-center text-xs sm:text-sm">
        <p className="truncate">
          Special Offer: Free shipping on orders over ৳5,000!{" "}
          <span className="font-medium">Shop Now</span>
        </p>
      </div>

      {/* Main header */}
      <div className="bg-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16 md:h-20">
            {/* Left: Mobile menu + Logo */}
            <div className="flex items-center flex-shrink-0">
              <div className="md:hidden mr-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleMobileMenu}
                  className="text-white hover:bg-blue-700 p-3 min-w-[44px] min-h-[44px]"
                >
                  {mobileMenuOpen ? (
                    <X className="h-5 w-5" />
                  ) : (
                    <Menu className="h-5 w-5" />
                  )}
                </Button>
              </div>

              <Link href="/" className="flex items-center">
                <img
                  src={foxyLogo}
                  alt="FOXYBD"
                  className="h-8 sm:h-10 md:h-12 w-8 sm:w-10 md:w-12 rounded-full object-cover cursor-pointer hover:scale-105 transition-transform duration-300"
                />
              </Link>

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

            {/* Right: Account + Cart */}
            <div className="flex items-center space-x-4 flex-shrink-0">
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="text-white hover:bg-blue-700 px-3 py-2 flex items-center gap-2 min-w-[44px] min-h-[44px] font-medium"
                    >
                      <User className="h-5 w-5" />
                      <span className="hidden sm:inline">My Account</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem asChild>
                      <Link href="/account">
                        <User className="h-4 w-4 mr-2" />
                        Account
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard/orders">
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        Orders
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard/settings">
                        <User className="h-4 w-4 mr-2" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                    {user?.role === "admin" && (
                      <DropdownMenuItem asChild>
                        <Link href="/admin">
                          <Sparkles className="h-4 w-4 mr-2 text-blue-600" />
                          <span className="text-blue-600 font-medium">
                            Admin Panel
                          </span>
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
                  <Button
                    variant="ghost"
                    className="text-white hover:bg-blue-700 px-3 py-2 flex items-center gap-2 min-w-[44px] min-h-[44px] font-medium"
                  >
                    <User className="h-5 w-5" />
                    <span className="hidden sm:inline">My Account</span>
                  </Button>
                </Link>
              )}

              <Button
                variant="ghost"
                className="text-white hover:bg-blue-700 relative px-3 py-2 flex items-center min-w-[44px] min-h-[44px]"
                onClick={handleCartClick}
              >
                <ShoppingCart className="h-6 w-6" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold text-white bg-red-500 rounded-full min-w-[18px] h-[18px]">
                    {totalItems}
                  </span>
                )}
              </Button>
            </div>
          </div>

          {/* Desktop search */}
          <div className="hidden md:block px-4 pb-4">
            <form
              onSubmit={handleSearch}
              className="relative max-w-2xl mx-auto"
            >
              <div className="flex h-12 bg-white rounded-lg shadow-sm overflow-hidden">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 h-full px-4 border-0 text-gray-900 focus:outline-none bg-white text-base"
                />
                <button
                  type="submit"
                  className="w-12 h-full bg-yellow-500 hover:bg-yellow-600 text-white flex items-center justify-center rounded-r-lg"
                >
                  <Search className="h-5 w-5" />
                </button>
              </div>
            </form>
          </div>

          {/* Mobile search */}
          <div className="md:hidden px-3 pb-3">
            <form onSubmit={handleSearch} className="relative w-full">
              <div className="flex h-12 bg-white rounded-lg shadow-sm overflow-hidden">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 h-full px-4 border-0 text-gray-900 focus:outline-none bg-white text-base"
                />
                <button
                  type="submit"
                  className="w-12 h-full bg-yellow-500 hover:bg-yellow-600 text-white flex items-center justify-center rounded-r-lg"
                >
                  <Search className="h-5 w-5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Mobile overlay menu */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black bg-opacity-50"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="fixed inset-y-0 left-0 w-80 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-lg font-semibold">Menu</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(false)}
              >
                <X className="h-6 w-6" />
              </Button>
            </div>

            <div className="p-4 space-y-4">
              <div className="space-y-2">
                <h3 className="font-medium text-gray-900 mb-3">Categories</h3>
                {isLoadingCategories ? (
                            Array(6).fill(0).map((_, index) => (
                              <CategorySkeleton key={index} />
                            ))
                          ) : (
                <div>
                {(Array.isArray(categories) ? categories : []).map(
                  (category) => (
                    <Link
                      key={category.slug}
                      href={`/categories/${category.slug}`}
                    >
                      <div
                        className="flex items-center py-2 rounded-lg hover:bg-gray-50"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <div className="w-8 h-8 bg-blue-50 flex items-center justify-center  rounded-full p-2">
                          {category.name === "Air Conditioners" ? (
                            <img
                              src={airConditionerIcon}
                              alt={category.name}
                              className="w-6 h-6 object-contain"
                            />
                          ) : (
                            <img
                              src={
                                category.image ||
                                "https://cdn.pixabay.com/photo/2017/03/25/23/32/air-conditioning-2174174_1280.jpg"
                              }
                              alt={category.name}
                              className="w-6 h-6 object-cover rounded-lg"
                              onError={(e) => {
                                e.currentTarget.src =
                                  "https://cdn.pixabay.com/photo/2017/03/25/23/32/air-conditioning-2174174_1280.jpg";
                              }}
                            />
                          )}
                        </div>
                        <span className="text-gray-700 pl-2">{category.name}</span>
                      </div>
                    </Link>
                  )
                )}
                </div>
                          )}
              </div>

              <div className="border-t pt-4 space-y-2">
                <Link href="/products?feature=new">
                  <div
                    className="flex items-center p-3 rounded-lg hover:bg-gray-50"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Sparkles className="w-4 h-4 mr-2 text-blue-500" />
                    <span className="text-gray-700">New Arrivals</span>
                  </div>
                </Link>
                <Link href="/products?feature=sale">
                  <div
                    className="flex items-center p-3 rounded-lg hover:bg-gray-50"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <span className="w-4 h-4 mr-2 bg-red-500 rounded-full"></span>
                    <span className="text-red-600 font-medium">Sale</span>
                  </div>
                </Link>
              </div>

              <div className="border-t pt-4 space-y-2">
                <Link href="/track-order">
                  <div
                    className="flex items-center p-3 rounded-lg hover:bg-gray-50"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <span className="text-gray-700">Track Order</span>
                  </div>
                </Link>
                <div className="p-3">
                  <SupportTicketDialog>
                    <div className="flex items-center text-left rounded-lg hover:bg-gray-50 w-full">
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

      {/* Secondary nav */}
      {/* <nav className="hidden md:block bg-white/95 backdrop-blur-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-14">
            <div className="flex space-x-10 items-center">
              {categories?.map((category) => (
                <Link key={category.slug} href={`/categories/${category.slug}`}>
                  <span className="text-muted-foreground hover:text-primary flex items-center text-sm font-light cursor-pointer">
                    {category.icon}
                    {category.name}
                  </span>
                </Link>
              ))}
              <Link href="/products?feature=new">
                <span className="text-muted-foreground hover:text-primary text-sm font-light cursor-pointer">
                  New Arrivals
                </span>
              </Link>
              <Link href="/products?feature=sale">
                <span className="text-accent hover:text-accent/80 text-sm font-medium cursor-pointer">
                  Sale
                </span>
              </Link>
            </div>

            <div className="hidden md:flex items-center space-x-6 text-sm">
              <Link href="/track-order">
                <span className="text-muted-foreground hover:text-primary cursor-pointer font-light">
                  Track Order
                </span>
              </Link>
              <Link href="/support">
                <span className="text-muted-foreground hover:text-primary cursor-pointer font-light">
                  Support
                </span>
              </Link>
            </div>
          </div>
        </div>
      </nav> */}

      <MegaMenu isOpen={megaMenuOpen} onClose={() => setMegaMenuOpen(false)} />
    </header>
  );
}
