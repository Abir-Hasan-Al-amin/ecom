import { Link } from 'wouter';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
  Facebook, 
  Instagram, 
  Twitter, 
  Youtube 
} from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-muted/30 border-t border-border/50">
      <div className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:py-20 lg:px-8">
        <div className="xl:grid xl:grid-cols-3 xl:gap-8">
          <div className="grid grid-cols-2 gap-8 xl:col-span-2">
            <div className="space-y-8 md:grid md:grid-cols-2 md:gap-8 md:space-y-0">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground tracking-wide">
                  Shop
                </h3>
                <ul role="list" className="mt-4 space-y-4">
                  <li>
                    <Link href="/products">
                      <span className="text-sm text-muted-foreground hover:text-primary cursor-pointer font-light transition-colors duration-200">
                        All Products
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/products?new=true">
                      <span className="text-sm text-muted-foreground hover:text-primary cursor-pointer font-light transition-colors duration-200">
                        New Arrivals
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/products?featured=true">
                      <span className="text-sm text-muted-foreground hover:text-primary cursor-pointer font-light transition-colors duration-200">
                        Featured
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/products?sale=true">
                      <span className="text-sm text-accent hover:text-accent/80 cursor-pointer font-medium transition-colors duration-200">
                        Sale
                      </span>
                    </Link>
                  </li>
                </ul>
              </div>
              <div className="mt-12 md:mt-0">
                <h3 className="text-sm font-semibold text-gray-400 tracking-wider uppercase">
                  Categories
                </h3>
                <ul role="list" className="mt-4 space-y-4">
                  <li>
                    <Link href="/categories/air-conditioners">
                      <span className="text-sm text-muted-foreground hover:text-primary cursor-pointer font-light transition-colors duration-200">
                        Air Conditioners
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/categories/refrigerators">
                      <span className="text-sm text-muted-foreground hover:text-primary cursor-pointer font-light transition-colors duration-200">
                        Refrigerators
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/categories/televisions">
                      <span className="text-sm text-muted-foreground hover:text-primary cursor-pointer font-light transition-colors duration-200">
                        Televisions
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/categories/washing-machines">
                      <span className="text-sm text-muted-foreground hover:text-primary cursor-pointer font-light transition-colors duration-200">
                        Washing Machines
                      </span>
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
            <div className="space-y-8 md:grid md:grid-cols-2 md:gap-8 md:space-y-0">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground tracking-wide">
                  Company
                </h3>
                <ul role="list" className="mt-4 space-y-4">
                  <li>
                    <Link href="/about">
                      <span className="text-sm text-muted-foreground hover:text-primary cursor-pointer font-light transition-colors duration-200">
                        About
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/blog">
                      <span className="text-sm text-muted-foreground hover:text-primary cursor-pointer font-light transition-colors duration-200">
                        Blog
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/careers">
                      <span className="text-sm text-muted-foreground hover:text-primary cursor-pointer font-light transition-colors duration-200">
                        Careers
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact">
                      <span className="text-sm text-muted-foreground hover:text-primary cursor-pointer font-light transition-colors duration-200">
                        Contact
                      </span>
                    </Link>
                  </li>
                </ul>
              </div>
              <div className="mt-12 md:mt-0">
                <h3 className="text-sm font-medium text-muted-foreground tracking-wide">
                  Support
                </h3>
                <ul role="list" className="mt-4 space-y-4">
                  <li>
                    <Link href="/help">
                      <span className="text-sm text-muted-foreground hover:text-primary cursor-pointer font-light transition-colors duration-200">
                        Help Center
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/shipping">
                      <span className="text-sm text-muted-foreground hover:text-primary cursor-pointer font-light transition-colors duration-200">
                        Shipping
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/returns">
                      <span className="text-sm text-muted-foreground hover:text-primary cursor-pointer font-light transition-colors duration-200">
                        Returns
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/warranty">
                      <span className="text-sm text-muted-foreground hover:text-primary cursor-pointer font-light transition-colors duration-200">
                        Warranty
                      </span>
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-8 xl:mt-0">
            <h3 className="text-sm font-medium text-muted-foreground tracking-wide">
              Newsletter
            </h3>
            <p className="mt-4 text-sm text-muted-foreground font-light leading-relaxed">
              Stay updated with our latest products and exclusive offers.
            </p>
            <form className="mt-4 sm:flex sm:max-w-md">
              <Input
                type="email"
                id="email-address"
                placeholder="Email address"
                className="min-w-0 w-full bg-white border-0 rounded-xl py-3 px-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 font-light"
                required
              />
              <div className="mt-3 rounded-md sm:mt-0 sm:ml-3 sm:flex-shrink-0">
                <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl font-light px-6 py-3">
                  Subscribe
                </Button>
              </div>
            </form>
            <div className="mt-8 flex space-x-6">
              <a href="#" className="text-gray-400 hover:text-gray-500">
                <span className="sr-only">Facebook</span>
                <Facebook className="h-6 w-6" />
              </a>
              <a href="#" className="text-gray-400 hover:text-gray-500">
                <span className="sr-only">Instagram</span>
                <Instagram className="h-6 w-6" />
              </a>
              <a href="#" className="text-gray-400 hover:text-gray-500">
                <span className="sr-only">Twitter</span>
                <Twitter className="h-6 w-6" />
              </a>
              <a href="#" className="text-gray-400 hover:text-gray-500">
                <span className="sr-only">YouTube</span>
                <Youtube className="h-6 w-6" />
              </a>
            </div>
          </div>
        </div>
        <div className="mt-16 border-t border-border/50 pt-8">
          <p className="text-sm text-muted-foreground xl:text-center font-light">
            &copy; 2025 <span className="font-brand font-bold tracking-wide">
              <span className="bg-gradient-to-r from-blue-600 to-red-500 bg-clip-text text-transparent">FOXY</span>
              <span className="text-yellow-600">BD</span>
            </span>. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
