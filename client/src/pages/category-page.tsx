import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { ProductWithImageUrls, Category } from '@shared/schema';
import { 
  ChevronRight, 
  Loader,
  ChevronDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import ProductCard from '@/components/ProductCard';
import { Skeleton } from '@/components/ui/skeleton';

interface CategoryPageProps {
  slug: string;
}

export default function CategoryPage({ slug }: CategoryPageProps) {
  // Fetch category
  const { data: category, isLoading: isCategoryLoading } = useQuery<Category>({
    queryKey: [`/api/categories/${slug}`],
    queryFn: async () => {
      const res = await fetch(`/api/categories/${slug}`);
      if (!res.ok) {
        throw new Error('Failed to fetch category');
      }
      return res.json();
    },
  });
  
  // Fetch products for the category with image URLs
  const { data: products, isLoading: isProductsLoading } = useQuery<ProductWithImageUrls[]>({
    queryKey: ['/api/products', { categoryId: category?.id }],
    queryFn: async () => {
      if (!category) return [];
      const res = await fetch(`/api/products?categoryId=${category.id}`, {
        cache: 'no-cache',
        headers: {
          'Cache-Control': 'no-cache'
        }
      });
      if (!res.ok) {
        throw new Error('Failed to fetch products');
      }
      return res.json();
    },
    enabled: !!category,
    cacheTime: 0,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
  
  const isLoading = isCategoryLoading || isProductsLoading;
  
  if (isLoading) {
    return (
      <div className="bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Skeleton className="h-12 w-64" />
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array(8).fill(0).map((_, index) => (
              <div key={index} className="group relative bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-all">
                <div className="aspect-w-4 aspect-h-3 sm:aspect-none bg-gray-100 group-hover:opacity-75">
                  <Skeleton className="w-full h-60" />
                </div>
                <div className="p-4">
                  <Skeleton className="h-5 w-4/5 mb-2" />
                  <Skeleton className="h-4 w-1/3 mb-2" />
                  <Skeleton className="h-4 w-2/3 mb-3" />
                  <div className="flex justify-between items-center">
                    <Skeleton className="h-6 w-16" />
                    <Skeleton className="h-8 w-8 rounded-full" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
  
  if (!category) {
    return (
      <div className="bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Category Not Found</h2>
          <p className="mb-6">The category you're looking for doesn't exist or has been removed.</p>
          <Button asChild>
            <Link href="/categories">Browse Categories</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <nav className="flex mb-4" aria-label="Breadcrumb">
          <ol className="flex items-center space-x-2">
            <li>
              <Link href="/" className="text-gray-400 hover:text-gray-500">
                Home
              </Link>
            </li>
            <li className="flex items-center">
              <ChevronRight className="text-gray-400 h-4 w-4 mx-1" />
              <Link href="/categories" className="text-gray-400 hover:text-gray-500">
                Categories
              </Link>
            </li>
            <li className="flex items-center">
              <ChevronRight className="text-gray-400 h-4 w-4 mx-1" />
              <span className="text-gray-700" aria-current="page">{category.name}</span>
            </li>
          </ol>
        </nav>
        
        {/* Category Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">{category.name}</h1>
            <p className="mt-2 text-gray-500">
              Explore our selection of premium {category.name.toLowerCase()} products
            </p>
          </div>
          
          {/* Sort dropdown */}
          <div className="relative inline-block text-left">
            <select className="block appearance-none bg-white border border-gray-300 hover:border-gray-400 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:ring-primary focus:border-primary">
              <option>Latest</option>
              <option>Price: Low to High</option>
              <option>Price: High to Low</option>
              <option>Most Popular</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
              <ChevronDown className="h-4 w-4" />
            </div>
          </div>
        </div>
        
        {/* Product Grid */}
        {products && products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="py-12 text-center">
            <Loader className="mx-auto h-12 w-12 text-gray-400 animate-spin" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">No Products Found</h3>
            <p className="mt-1 text-gray-500">We couldn't find any products in this category.</p>
          </div>
        )}
      </div>
    </div>
  );
}
