import { useRoute } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import ProductCard from '@/components/ProductCard';
import { Skeleton } from '@/components/ui/skeleton';
import { ProductWithImageUrls, Category } from '@shared/schema';

function ProductSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-sm border p-4">
      <Skeleton className="w-full h-48 mb-4" />
      <Skeleton className="h-4 w-3/4 mb-2" />
      <Skeleton className="h-4 w-1/2 mb-2" />
      <Skeleton className="h-6 w-1/3" />
    </div>
  );
}

export default function BrandPage() {
  const [, params] = useRoute('/brand/:brandSlug');
  const brandSlug = params?.brandSlug;
  
  // Get category from URL parameters for context-aware filtering
  const urlParams = new URLSearchParams(window.location.search);
  const categoryId = urlParams.get('category');

  const { data: products, isLoading, error } = useQuery<ProductWithImageUrls[]>({
    queryKey: ['/api/products', { 
      brand: brandSlug,
      ...(categoryId && { categoryId: parseInt(categoryId) })
    }],
    enabled: !!brandSlug,
    cacheTime: 0,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  // Fetch categories for breadcrumb display
  const { data: categories } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
    cacheTime: 0,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  const category = categoryId ? categories?.find(c => c.id === parseInt(categoryId)) : null;

  const brandName = brandSlug 
    ? brandSlug.charAt(0).toUpperCase() + brandSlug.slice(1).replace('-', ' ')
    : 'Brand';

  // Products are already filtered by backend API
  const filteredProducts = products || [];
  
  console.log('Brand page debug:', {
    brandSlug,
    categoryId,
    isLoading,
    error,
    products,
    filteredProducts,
    queryKey: ['/api/products', { 
      brand: brandSlug,
      ...(categoryId && { categoryId: parseInt(categoryId) })
    }]
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-2 text-sm text-gray-500 mb-4">
            <span>Home</span>
            <span>/</span>
            {category ? (
              <>
                <span>{category.name}</span>
                <span>/</span>
                <span>Brands</span>
                <span>/</span>
                <span className="text-gray-900 font-medium">{brandName}</span>
              </>
            ) : (
              <>
                <span>Brands</span>
                <span>/</span>
                <span className="text-gray-900 font-medium">{brandName}</span>
              </>
            )}
          </div>
          <h1 className="text-3xl font-bold text-gray-900">
            {category ? `${brandName} ${category.name}` : `${brandName} Products`}
          </h1>
          <p className="text-gray-600 mt-2">
            {category 
              ? `Discover our complete collection of ${brandName} ${category.name.toLowerCase()}` 
              : `Discover our complete collection of ${brandName} products`
            }
          </p>
        </div>

        {/* Products Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <>
            <div className="flex justify-between items-center mb-6">
              <p className="text-gray-600">
                Found {filteredProducts.length} products from {brandName}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-12">
            <div className="max-w-md mx-auto">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No {brandName} products found
              </h3>
              <p className="text-gray-600">
                We don't have any products from {brandName} in stock at the moment. 
                Please check back later or browse other brands.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}