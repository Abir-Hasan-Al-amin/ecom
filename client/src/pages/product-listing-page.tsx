import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useLocation } from 'wouter';
import { Product, Category, ProductWithImageUrls } from '@shared/schema';
import { 
  ChevronDown, 
  ShoppingCart, 
  Star, 
  StarHalf, 
  Filter,
  Sliders,
  X 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { formatCurrency } from '@/lib/utils';
import { useCart } from '@/contexts/cart-context';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';

// Product skeleton component
function ProductSkeleton() {
  return (
    <div className="group relative bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-all">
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
  );
}

export default function ProductListingPage() {
  const [location, setLocation] = useLocation();
  const { addToCart } = useCart();
  
  // Parse query parameters from URL
  const queryParams = new URLSearchParams(location.split('?')[1] || '');
  const initialCategoryId = queryParams.get('category') 
    ? Number(queryParams.get('category')) 
    : undefined;
  const initialSort = queryParams.get('sort') || 'latest';
  const initialFeature = queryParams.get('feature') || '';
  const initialSearch = queryParams.get('search') || '';
  
  // State for filters
  const [categoryId, setCategoryId] = useState<number | undefined>(initialCategoryId);
  const [sortBy, setSortBy] = useState(initialSort);
  const [featureFilter, setFeatureFilter] = useState(initialFeature);
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  
  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (categoryId) params.set('category', categoryId.toString());
    if (sortBy !== 'latest') params.set('sort', sortBy);
    if (featureFilter) params.set('feature', featureFilter);
    if (searchQuery) params.set('search', searchQuery);
    
    const newLocation = params.toString() 
      ? `/products?${params.toString()}` 
      : '/products';
    
    setLocation(newLocation);
  }, [categoryId, sortBy, featureFilter, searchQuery, setLocation]);
  
  // Fetch categories
  const { data: categories } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
    queryFn: async () => {
      const res = await fetch('/api/categories');
      if (!res.ok) {
        throw new Error('Failed to fetch categories');
      }
      return res.json();
    },
    cacheTime: 0,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
  
  // Fetch products
  const { data: products, isLoading } = useQuery<ProductWithImageUrls[]>({
    queryKey: ['/api/products', { categoryId, featured: featureFilter === 'featured' }],
    queryFn: async () => {
      let url = '/api/products';
      const params = new URLSearchParams();
      
      if (categoryId) params.set('categoryId', categoryId.toString());
      if (featureFilter === 'featured') params.set('featured', 'true');
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error('Failed to fetch products');
      }
      return res.json();
    },
    cacheTime: 0,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
  
  // Filter and sort products
  const filteredAndSortedProducts = products
    ? [...products]
        .filter(product => {
          // Apply search query filter FIRST - if there's a search, only show matching products
          if (searchQuery) {
            const query = searchQuery.toLowerCase();
            const matchesName = product.name.toLowerCase().includes(query);
            const matchesDescription = product.description && product.description.toLowerCase().includes(query);
            
            // If search query exists, product must match to be included
            if (!matchesName && !matchesDescription) {
              return false;
            }
          }
          
          // Apply price filter if set
          if (minPrice && product.price < parseFloat(minPrice)) return false;
          if (maxPrice && product.price > parseFloat(maxPrice)) return false;
          
          // Apply feature filters
          if (featureFilter === 'new' && !product.isNew) return false;
          if (featureFilter === 'sale' && !product.isSale) return false;
          
          return true;
        })
        .sort((a, b) => {
          // Apply sorting
          switch (sortBy) {
            case 'price-low':
              return a.price - b.price;
            case 'price-high':
              return b.price - a.price;
            case 'rating':
              return (b.rating || 0) - (a.rating || 0);
            default:
              // Latest - could use createdAt if available
              return b.id - a.id;
          }
        })
    : [];
  
  const handleAddToCart = (product: ProductWithImageUrls) => {
    addToCart({ productId: product.id, quantity: 1 });
  };
  
  // Clear all filters
  const clearFilters = () => {
    setCategoryId(undefined);
    setSortBy('latest');
    setFeatureFilter('');
    setMinPrice('');
    setMaxPrice('');
    setSearchQuery('');
  };
  
  // Render star ratings
  const renderRating = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const stars = [];
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={`star-${i}`} className="text-yellow-400 h-4 w-4 fill-current" />);
    }
    
    if (hasHalfStar) {
      stars.push(<StarHalf key="half-star" className="text-yellow-400 h-4 w-4 fill-current" />);
    }
    
    return stars;
  };

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div className="flex-1 mb-4 md:mb-0">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {searchQuery ? `Search Results for "${searchQuery}"` : 'All Products'}
            </h1>
            {searchQuery && filteredAndSortedProducts && (
              <p className="text-sm text-gray-600">
                {filteredAndSortedProducts.length} product{filteredAndSortedProducts.length !== 1 ? 's' : ''} found
              </p>
            )}
          </div>
          
          <div className="w-full md:w-auto flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
            {/* Mobile filter button */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="md:hidden flex items-center">
                  <Filter className="h-4 w-4 mr-2" />
                  Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                  <SheetDescription>
                    Narrow down products by applying filters
                  </SheetDescription>
                </SheetHeader>
                
                <div className="py-4 space-y-6">
                  {/* Categories */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 mb-3">Categories</h3>
                    <div className="space-y-2">
                      <div key="all" className="flex items-center">
                        <Checkbox 
                          id="category-all-mobile" 
                          checked={!categoryId}
                          onCheckedChange={() => setCategoryId(undefined)}
                        />
                        <label htmlFor="category-all-mobile" className="ml-2 text-sm text-gray-700">
                          All Categories
                        </label>
                      </div>
                      
                      {categories?.map(category => (
                        <div key={category.id} className="flex items-center">
                          <Checkbox 
                            id={`category-${category.id}-mobile`} 
                            checked={categoryId === category.id}
                            onCheckedChange={() => setCategoryId(category.id)}
                          />
                          <label htmlFor={`category-${category.id}-mobile`} className="ml-2 text-sm text-gray-700">
                            {category.name}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Price range */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 mb-3">Price Range</h3>
                    <div className="flex space-x-2">
                      <div className="flex-1">
                        <Input
                          type="number"
                          placeholder="Min"
                          value={minPrice}
                          onChange={(e) => setMinPrice(e.target.value)}
                          className="w-full"
                        />
                      </div>
                      <div className="flex-1">
                        <Input
                          type="number"
                          placeholder="Max"
                          value={maxPrice}
                          onChange={(e) => setMaxPrice(e.target.value)}
                          className="w-full"
                        />
                      </div>
                    </div>
                  </div>
                  
                  {/* Features */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 mb-3">Features</h3>
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <Checkbox 
                          id="feature-all-mobile" 
                          checked={featureFilter === ''}
                          onCheckedChange={() => setFeatureFilter('')}
                        />
                        <label htmlFor="feature-all-mobile" className="ml-2 text-sm text-gray-700">
                          All Products
                        </label>
                      </div>
                      <div className="flex items-center">
                        <Checkbox 
                          id="feature-new-mobile" 
                          checked={featureFilter === 'new'}
                          onCheckedChange={() => setFeatureFilter(featureFilter === 'new' ? '' : 'new')}
                        />
                        <label htmlFor="feature-new-mobile" className="ml-2 text-sm text-gray-700">
                          New Arrivals
                        </label>
                      </div>
                      <div className="flex items-center">
                        <Checkbox 
                          id="feature-featured-mobile" 
                          checked={featureFilter === 'featured'}
                          onCheckedChange={() => setFeatureFilter(featureFilter === 'featured' ? '' : 'featured')}
                        />
                        <label htmlFor="feature-featured-mobile" className="ml-2 text-sm text-gray-700">
                          Featured
                        </label>
                      </div>
                      <div className="flex items-center">
                        <Checkbox 
                          id="feature-sale-mobile" 
                          checked={featureFilter === 'sale'}
                          onCheckedChange={() => setFeatureFilter(featureFilter === 'sale' ? '' : 'sale')}
                        />
                        <label htmlFor="feature-sale-mobile" className="ml-2 text-sm text-gray-700">
                          On Sale
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
                
                <SheetFooter>
                  <SheetClose asChild>
                    <Button type="submit">Apply Filters</Button>
                  </SheetClose>
                  <Button variant="outline" onClick={clearFilters}>Clear All</Button>
                </SheetFooter>
              </SheetContent>
            </Sheet>
            
            {/* Search bar */}
            <div className="relative flex-1">
              <Input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pr-10"
              />
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full"
                  onClick={() => setSearchQuery('')}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
            
            {/* Sort dropdown */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="latest">Latest</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="rating">Highest Rated</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row gap-8">
          {/* Filters - Desktop */}
          <div className="hidden md:block w-64 space-y-8">
            {/* Categories */}
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-3">Categories</h3>
              <div className="space-y-2">
                <div key="all" className="flex items-center">
                  <Checkbox 
                    id="category-all" 
                    checked={!categoryId}
                    onCheckedChange={() => setCategoryId(undefined)}
                  />
                  <label htmlFor="category-all" className="ml-2 text-sm text-gray-700">
                    All Categories
                  </label>
                </div>
                
                {categories?.map(category => (
                  <div key={category.id} className="flex items-center">
                    <Checkbox 
                      id={`category-${category.id}`} 
                      checked={categoryId === category.id}
                      onCheckedChange={() => setCategoryId(category.id)}
                    />
                    <label htmlFor={`category-${category.id}`} className="ml-2 text-sm text-gray-700">
                      {category.name}
                    </label>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Price range */}
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-3">Price Range</h3>
              <div className="flex space-x-2">
                <div className="flex-1">
                  <Input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full"
                  />
                </div>
                <div className="flex-1">
                  <Input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
            
            {/* Features */}
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-3">Features</h3>
              <div className="space-y-2">
                <div className="flex items-center">
                  <Checkbox 
                    id="feature-all" 
                    checked={featureFilter === ''}
                    onCheckedChange={() => setFeatureFilter('')}
                  />
                  <label htmlFor="feature-all" className="ml-2 text-sm text-gray-700">
                    All Products
                  </label>
                </div>
                <div className="flex items-center">
                  <Checkbox 
                    id="feature-new" 
                    checked={featureFilter === 'new'}
                    onCheckedChange={() => setFeatureFilter(featureFilter === 'new' ? '' : 'new')}
                  />
                  <label htmlFor="feature-new" className="ml-2 text-sm text-gray-700">
                    New Arrivals
                  </label>
                </div>
                <div className="flex items-center">
                  <Checkbox 
                    id="feature-featured" 
                    checked={featureFilter === 'featured'}
                    onCheckedChange={() => setFeatureFilter(featureFilter === 'featured' ? '' : 'featured')}
                  />
                  <label htmlFor="feature-featured" className="ml-2 text-sm text-gray-700">
                    Featured
                  </label>
                </div>
                <div className="flex items-center">
                  <Checkbox 
                    id="feature-sale" 
                    checked={featureFilter === 'sale'}
                    onCheckedChange={() => setFeatureFilter(featureFilter === 'sale' ? '' : 'sale')}
                  />
                  <label htmlFor="feature-sale" className="ml-2 text-sm text-gray-700">
                    On Sale
                  </label>
                </div>
              </div>
            </div>
            
            {/* Clear filters button */}
            <Button variant="outline" onClick={clearFilters} className="w-full">
              Clear All Filters
            </Button>
          </div>
          
          {/* Product Grid */}
          <div className="flex-1">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array(6).fill(0).map((_, index) => (
                  <ProductSkeleton key={index} />
                ))}
              </div>
            ) : filteredAndSortedProducts.length === 0 ? (
              <div className="text-center py-12">
                <Sliders className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">
                  {searchQuery ? `No products found for "${searchQuery}"` : 'No products found'}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {searchQuery 
                    ? 'Try different search terms or browse our categories.' 
                    : 'Try changing your filters.'}
                </p>
                <div className="mt-6">
                  <Button onClick={clearFilters}>
                    Clear Filters
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAndSortedProducts.map((product) => (
                  <div key={product.id} className="group relative bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-all">
                    <Link href={`/products/${product.slug}`}>
                      <div className="absolute inset-0 z-10" aria-hidden="true"></div>
                    </Link>
                    <div className="aspect-w-4 aspect-h-3 sm:aspect-none bg-gray-200 group-hover:opacity-75">
                      <img 
                        src={product.imageUrls?.[0] || 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop&crop=center&auto=format&q=80'} 
                        alt={product.name} 
                        className="w-full h-full object-center object-cover sm:w-full sm:h-60"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop&crop=center&auto=format&q=80';
                        }}
                      />
                      <div className="absolute top-0 right-0 m-2">
                        {product.isNew && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary text-white">
                            New
                          </span>
                        )}
                        {product.isSale && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-500 text-white ml-1">
                            Sale
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="text-sm font-medium text-gray-900">
                        {product.name}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {product.categoryId === 1 ? 'Smartphone' : 
                          product.categoryId === 2 ? 'Laptop' : 
                          product.categoryId === 3 ? 'Audio' : 
                          product.categoryId === 4 ? 'Smart Home' : 
                          product.categoryId === 5 ? 'Gaming' : 'Accessory'}
                      </p>
                      <div className="mt-2 flex items-center">
                        <div className="flex items-center">
                          {renderRating(product.rating || 0)}
                        </div>
                        <p className="ml-2 text-sm text-gray-500">
                          {product.rating || 0} ({product.reviewCount} reviews)
                        </p>
                      </div>
                      <div className="mt-3 flex justify-between items-center">
                        <div>
                          <p className="text-base font-medium text-gray-900">{formatCurrency(product.price)}</p>
                          {product.compareAtPrice && (
                            <p className="text-sm text-gray-500 line-through">{formatCurrency(product.compareAtPrice)}</p>
                          )}
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="inline-flex items-center justify-center p-2 rounded-full text-primary bg-primary bg-opacity-10 hover:bg-opacity-20 relative z-20"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleAddToCart(product);
                          }}
                        >
                          <ShoppingCart className="h-5 w-5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
