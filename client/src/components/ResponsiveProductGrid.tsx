import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface ResponsiveProductGridProps {
  children: ReactNode;
  className?: string;
}

export default function ResponsiveProductGrid({ 
  children, 
  className 
}: ResponsiveProductGridProps) {
  return (
    <div className={cn(
      // Mobile-first responsive grid with scroll optimization
      "grid gap-3 px-3 sm:px-4 lg:px-8",
      // Mobile scroll optimization and overflow protection
      "scroll-smooth overscroll-contain overflow-x-hidden max-w-screen-xl mx-auto",
      // Breakpoint-specific columns optimized for real devices:
      // 320px-359px: 1 column (small phones, high zoom)
      "grid-cols-1",
      // 360px-374px: 2 columns (Samsung Galaxy S21, standard Android)
      "min-[360px]:grid-cols-2 min-[360px]:gap-3",
      // 375px-413px: 2 columns with better spacing (iPhone SE, iPhone 12/13/14)  
      "min-[375px]:gap-4",
      // 414px-639px: 2 columns optimized (large phones)
      "min-[414px]:gap-4",
      // 640px-767px: 3 columns (small tablets)
      "sm:grid-cols-3 sm:gap-6",
      // 768px+: 3 columns (tablets)
      "md:grid-cols-3 md:gap-6",
      // 1024px+: 4 columns (desktop)
      "lg:grid-cols-4",
      className
    )}>
      {children}
    </div>
  );
}

// Alternative grid for category pages with denser layout
export function DenseProductGrid({ 
  children, 
  className 
}: ResponsiveProductGridProps) {
  return (
    <div className={cn(
      // Denser mobile layout for category pages
      "grid gap-2 px-3 sm:px-4 lg:px-8",
      // Dense grid for categories and compact layouts:
      // 320px-359px: 2 columns (small phones)
      "grid-cols-2 gap-2",
      // 360px-374px: 2 columns (Samsung Galaxy, standard Android)
      "min-[360px]:gap-3",
      // 375px-413px: 2 columns with better spacing (iPhone SE, iPhone 12/13/14)  
      "min-[375px]:gap-4",
      // 414px-639px: 2 columns optimized (large phones)
      "min-[414px]:gap-4",
      // 640px-767px: 3 columns (small tablets)
      "sm:grid-cols-3 sm:gap-6",
      // 768px+: 3 columns (tablets)
      "md:grid-cols-3 md:gap-6",
      // 1024px+: 4 columns (desktop)
      "lg:grid-cols-4",
      // 1280px+: 5 columns for very wide screens
      "xl:grid-cols-5",
      className
    )}>
      {children}
    </div>
  );
}

// Grid for featured/hero products (larger cards)
export function FeaturedProductGrid({ 
  children, 
  className 
}: ResponsiveProductGridProps) {
  return (
    <div className={cn(
      // Large featured cards
      "grid gap-4 px-3 sm:px-4 lg:px-8",
      // Single column on mobile for featured products
      "grid-cols-1",
      // 414px+: 2 columns for larger phones
      "min-[414px]:grid-cols-2",
      // 768px+: 2 columns with more spacing
      "sm:grid-cols-2 sm:gap-6",
      // 1024px+: 3 columns
      "lg:grid-cols-3",
      className
    )}>
      {children}
    </div>
  );
}