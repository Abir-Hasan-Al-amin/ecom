import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { Category } from '@shared/schema';
import { 
  Phone, 
  Laptop, 
  Headphones, 
  Home, 
  Monitor, 
  Camera, 
  Watch, 
  Tv 
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import airConditionerIcon from '@assets/air-conditioner_1751233865728.png';

// Map category slugs to icons
const categoryIcons: Record<string, JSX.Element> = {
  'air-conditioners': <img src={airConditionerIcon} alt="Air Conditioners" className="h-5 w-5 mr-3 object-contain" />,
  'smartphones': <Phone className="h-5 w-5 mr-3 text-blue-600" />,
  'laptops': <Laptop className="h-5 w-5 mr-3 text-blue-600" />,
  'audio': <Headphones className="h-5 w-5 mr-3 text-blue-600" />,
  'smart-home': <Home className="h-5 w-5 mr-3 text-blue-600" />,
  'monitors': <Monitor className="h-5 w-5 mr-3 text-blue-600" />,
  'cameras': <Camera className="h-5 w-5 mr-3 text-blue-600" />,
  'wearables': <Watch className="h-5 w-5 mr-3 text-blue-600" />,
  'televisions': <Tv className="h-5 w-5 mr-3 text-blue-600" />,
  // Add more mappings as needed
};

// Get icon for a category
const getCategoryIcon = (slug: string) => {
  return categoryIcons[slug] || <Monitor className="h-5 w-5 mr-3 text-blue-600" />; // Default icon
};

function CategorySkeleton() {
  return (
    <div className="flex items-center py-3 px-4 border-b border-gray-100">
      <Skeleton className="h-5 w-5 mr-3" />
      <Skeleton className="h-4 w-32" />
    </div>
  );
}

export default function CategorySidebar() {
  // Fetch categories
  const { data: categories, isLoading } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
    queryFn: async () => {
      const res = await fetch('/api/categories');
      if (!res.ok) {
        throw new Error('Failed to fetch categories');
      }
      return res.json();
    },
  });

  return (
    <div className="bg-white rounded-md shadow-sm border">
      <div className="p-4 border-b font-medium text-gray-900 bg-blue-50">
        Categories
      </div>
      <div className="py-1">
        {isLoading ? (
          Array(8).fill(0).map((_, index) => <CategorySkeleton key={index} />)
        ) : (
          <>
            {categories?.filter(category => 
              !['smartphones', 'laptops', 'audio', 'smart-home'].includes(category.slug)
            ).map((category) => (
              <Link key={category.id} href={`/categories/${category.slug}`}>
                <div className="flex items-center py-3 px-4 hover:bg-blue-50 transition-colors border-b border-gray-100 cursor-pointer">
                  {getCategoryIcon(category.slug)}
                  <span className="text-sm">{category.name}</span>
                </div>
              </Link>
            ))}
            <Link href="/products?feature=new">
              <div className="flex items-center py-3 px-4 hover:bg-blue-50 transition-colors border-b border-gray-100 cursor-pointer">
                <span className="h-5 w-5 mr-3 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-bold">N</span>
                <span className="text-sm">New Arrivals</span>
              </div>
            </Link>
            <Link href="/products?feature=sale">
              <div className="flex items-center py-3 px-4 hover:bg-blue-50 transition-colors text-red-600 cursor-pointer">
                <span className="h-5 w-5 mr-3 rounded-full bg-red-100 flex items-center justify-center text-red-600 text-xs font-bold">%</span>
                <span className="text-sm font-medium">Sale Items</span>
              </div>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}