import { useState, useEffect } from 'react';
import { useLocation, Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { Search, Filter, Star, Heart, TrendingUp, Zap, DollarSign, Award, CheckCircle, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Product } from '@shared/schema';
import ProductCard from '@/components/ProductCard';
import { addCacheBuster } from '@/lib/utils';

interface SearchResults {
  query: any;
  results: Product[];
  smartRecommendations: {
    similarBudget: Product[];
    betterOptions: Product[];
    valuePicks: Product[];
  };
  suggestions: string[];
  totalResults: number;
}

export default function SearchPage() {
  const [location, navigate] = useLocation();
  const [intelligentSearchQuery, setIntelligentSearchQuery] = useState('');
  const [budget, setBudget] = useState('');
  const [minRating, setMinRating] = useState('');
  
  // Get search query from URL (header search)
  const urlParams = new URLSearchParams(window.location.search);
  const headerSearchQuery = urlParams.get('q') || '';
  
  // No automatic synchronization - header and intelligent search are independent
  
  // Determine which search query to use for API calls
  const activeSearchQuery = intelligentSearchQuery || headerSearchQuery;
  
  // Fetch search results
  const { data: searchResults, isLoading, error } = useQuery<SearchResults>({
    queryKey: ['/api/search', activeSearchQuery, budget, minRating],
    enabled: !!activeSearchQuery,
    queryFn: async () => {
      const params = new URLSearchParams({ q: activeSearchQuery });
      if (budget && budget !== 'any') params.set('budget', budget);
      if (minRating && minRating !== 'any') params.set('minRating', minRating);
      
      console.log(`Searching for: "${activeSearchQuery}" with filters:`, { budget, minRating });
      
      const response = await fetch(`/api/search?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Search failed');
      }
      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
  
  const handleIntelligentSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Intelligent search doesn't change URL - just updates local state
    if (intelligentSearchQuery.trim()) {
      // The query will automatically refetch due to the dependency
      console.log('Intelligent search triggered:', intelligentSearchQuery);
    }
  };
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-BD', {
      style: 'currency',
      currency: 'BDT',
      minimumFractionDigits: 0,
    }).format(price).replace('BDT', '৳');
  };
  
  const ProductCard = ({ product }: { product: Product }) => {
    // Use imageUrls for admin-uploaded images, fallback to image field, then default placeholder
    const primaryImage = (product as any).imageUrls?.[0] || product.image || 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop&crop=center&auto=format&q=80';
    
    return (
      <Card className="group hover:shadow-lg transition-all duration-300 border-gray-200">
        <CardContent className="p-4">
          <div className="relative">
            <Link href={`/products/${product.slug}`}>
              <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-3">
                <img
                  src={addCacheBuster(primaryImage)}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = addCacheBuster('https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop&crop=center&auto=format&q=80');
                  }}
                />
              </div>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 bg-white/80 hover:bg-white shadow-sm"
            >
              <Heart className="h-4 w-4" />
            </Button>
          </div>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-3 w-3 ${
                    i < Math.floor(product.rating || 0)
                      ? 'text-yellow-400 fill-current'
                      : 'text-gray-300'
                  }`}
                />
              ))}
              <span className="text-xs text-gray-500">
                ({product.reviewCount || 0})
              </span>
            </div>
            {product.isFeatured && (
              <Badge variant="secondary" className="text-xs">
                Featured
              </Badge>
            )}
          </div>
          
          <h3 className="font-medium text-sm line-clamp-2 text-gray-900">
            {product.name}
          </h3>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-lg font-bold text-primary">
                {formatPrice(product.price)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-sm text-gray-500 line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
            </div>
            {product.isSale && (
              <Badge variant="destructive" className="text-xs">
                Sale
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
  
  // Enhanced Comparison Table Component
  const ComparisonTable = ({ products }: { products: Product[] }) => {
    if (!products || products.length === 0) return null;
    
    const topProducts = products.slice(0, 5);
    const bestPriceProduct = topProducts.reduce((prev, current) => 
      prev.price < current.price ? prev : current
    );
    
    // Find best feature product (highest rating + most features)
    const bestFeatureProduct = topProducts.reduce((prev, current) => {
      const prevRating = typeof prev.rating === 'number' ? prev.rating : 0;
      const currentRating = typeof current.rating === 'number' ? current.rating : 0;
      const prevScore = prevRating + (prev.description?.length || 0) / 100;
      const currentScore = currentRating + (current.description?.length || 0) / 100;
      return currentScore > prevScore ? current : prev;
    });
    
    const extractSpecs = (product: Product) => {
      const description = product.description || '';
      const name = product.name || '';
      
      // Extract key specifications from description and name
      const specs = {
        brand: product.name.split(' ')[0] || 'N/A',
        capacity: description.match(/(\d+(?:\.\d+)?\s*(?:ton|kg|l|inch|gb|mp))/i)?.[1] || 
                 name.match(/(\d+(?:\.\d+)?\s*(?:ton|kg|l|inch|gb|mp))/i)?.[1] || 'N/A',
        warranty: description.match(/(\d+\s*year(?:s)?\s*warranty)/i)?.[1] || 
                 name.match(/(\d+\s*year(?:s)?)/i)?.[1] || '1 year',
        energyRating: description.match(/(5\s*star|4\s*star|3\s*star|inverter)/i)?.[1] || 'Standard'
      };
      
      return specs;
    };

    return (
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Award className="h-5 w-5 text-blue-600" />
            <span>Product Comparison</span>
            <Badge variant="secondary" className="ml-2">Top {topProducts.length} Results</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Mobile Card View */}
          <div className="block lg:hidden space-y-4">
            {topProducts.map((product) => {
              const specs = extractSpecs(product);
              const isBestPrice = product.id === bestPriceProduct.id;
              const isBestFeature = product.id === bestFeatureProduct.id;
              
              return (
                <Card key={product.id} className={`${isBestPrice ? 'ring-2 ring-green-500 bg-green-50' : isBestFeature ? 'ring-2 ring-blue-500 bg-blue-50' : ''}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start space-x-3">
                      <img 
                        src={addCacheBuster((product as any).imageUrls?.[0] || product.image || 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=100&h=100&fit=crop')}
                        alt={product.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="font-medium text-sm truncate">{product.name}</h4>
                          {isBestPrice && (
                            <Badge variant="default" className="bg-green-600 text-xs">
                              Best Price
                            </Badge>
                          )}
                          {isBestFeature && !isBestPrice && (
                            <Badge variant="default" className="bg-blue-600 text-xs">
                              Best Features
                            </Badge>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                          <div><span className="font-medium">Brand:</span> {specs.brand}</div>
                          <div><span className="font-medium">Capacity:</span> {specs.capacity}</div>
                          <div><span className="font-medium">Warranty:</span> {specs.warranty}</div>
                          <div><span className="font-medium">Rating:</span> {product.rating}★</div>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-lg font-bold text-blue-600">{formatPrice(product.price)}</span>
                          <Link href={`/products/${product.slug}`}>
                            <Button size="sm" variant="outline">
                              <Eye className="h-3 w-3 mr-1" />
                              View
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Desktop Table View */}
          <div className="hidden lg:block overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12"></TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Brand</TableHead>
                  <TableHead>Capacity</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Warranty</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead className="text-center">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topProducts.map((product, index) => {
                  const specs = extractSpecs(product);
                  const isBestPrice = product.id === bestPriceProduct.id;
                  const isBestFeature = product.id === bestFeatureProduct.id;
                  
                  return (
                    <TableRow key={product.id} className={`${isBestPrice ? 'bg-green-50 border-green-200' : isBestFeature ? 'bg-blue-50 border-blue-200' : ''}`}>
                      <TableCell>
                        <div className="relative">
                          <img 
                            src={product.image || 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=60&h=60&fit=crop'}
                            alt={product.name}
                            className="w-12 h-12 object-cover rounded-lg"
                          />
                          {index === 0 && (
                            <Badge variant="default" className="absolute -top-2 -right-2 text-xs bg-blue-600">
                              #1
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs">
                          <div className="font-medium text-sm truncate">{product.name}</div>
                          <div className="text-xs text-gray-500 mt-1">{specs.energyRating}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {specs.brand}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{specs.capacity}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-medium">{product.rating}</span>
                        </div>
                      </TableCell>
                      <TableCell>{specs.warranty}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <span className="text-lg font-bold text-blue-600">{formatPrice(product.price)}</span>
                          {isBestPrice && (
                            <Badge variant="default" className="bg-green-600 text-xs">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Best Price
                            </Badge>
                          )}
                          {isBestFeature && !isBestPrice && (
                            <Badge variant="default" className="bg-blue-600 text-xs">
                              <Star className="h-3 w-3 mr-1" />
                              Best Features
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Link href={`/products/${product.slug}`}>
                          <Button size="sm" variant={isBestPrice ? "default" : "outline"}>
                            <Eye className="h-3 w-3 mr-1" />
                            View Details
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          
          <div className="mt-4 text-center text-sm text-gray-600">
            <div className="flex items-center justify-center space-x-4">
              <div className="flex items-center">
                <CheckCircle className="inline h-4 w-4 text-green-600 mr-1" />
                <span>Best Price</span>
              </div>
              <div className="flex items-center">
                <Star className="inline h-4 w-4 text-blue-600 mr-1" />
                <span>Best Features</span>
              </div>
              <span className="text-gray-500">•</span>
              <span>Smart specification extraction</span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const RecommendationSection = ({ 
    title, 
    products, 
    icon: Icon, 
    description 
  }: { 
    title: string; 
    products: Product[]; 
    icon: any; 
    description: string; 
  }) => (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <Icon className="h-5 w-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      </div>
      <p className="text-sm text-gray-600">{description}</p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.slice(0, 3).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
  
  // Handle empty query case
  if (!headerSearchQuery && !intelligentSearchQuery) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <Search className="mx-auto h-12 w-12 text-gray-400" />
          <h2 className="mt-2 text-lg font-medium text-gray-900">
            Start your search
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Use the search bar above to find products with intelligent recommendations.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Enhanced Search Bar */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Search className="h-5 w-5" />
            <span>Intelligent Search</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleIntelligentSearch} className="space-y-4">
            <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="Search for products, brands, or specifications..."
                  value={intelligentSearchQuery}
                  onChange={(e) => setIntelligentSearchQuery(e.target.value)}
                  className="w-full"
                />
              </div>
              <div className="flex space-x-2">
                <Select value={budget} onValueChange={setBudget}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Budget" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any Budget</SelectItem>
                    <SelectItem value="50000">Under ৳50K</SelectItem>
                    <SelectItem value="100000">Under ৳1L</SelectItem>
                    <SelectItem value="200000">Under ৳2L</SelectItem>
                    <SelectItem value="500000">Under ৳5L</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={minRating} onValueChange={setMinRating}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Rating" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any Rating</SelectItem>
                    <SelectItem value="4">4+ Stars</SelectItem>
                    <SelectItem value="4.5">4.5+ Stars</SelectItem>
                  </SelectContent>
                </Select>
                <Button type="submit" className="px-6">
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
      
      {isLoading ? (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array(6).fill(0).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <Skeleton className="aspect-square rounded-lg mb-3" />
                  <Skeleton className="h-4 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <div className="text-red-500 mb-4">Search failed</div>
          <p className="text-gray-600">Please try again with different terms.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Search Results Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Search Results for "{activeSearchQuery}"
              </h1>
              <p className="text-gray-600">
                {searchResults?.totalResults || 0} products found
              </p>
            </div>
          </div>
          
          {/* Main Search Results */}
          {searchResults?.results && searchResults.results.length > 0 ? (
            <div className="space-y-6">
              {/* Comparison Table - Top of Search Results */}
              <ComparisonTable products={searchResults.results} />
              
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  All Results ({searchResults.results.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {searchResults.results.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </div>
              
              <Separator />
              
              {/* Smart Recommendations */}
              <div className="space-y-8">
                <h2 className="text-xl font-semibold text-gray-900">
                  Smart Recommendations
                </h2>
                
                {searchResults.smartRecommendations?.similarBudget && searchResults.smartRecommendations.similarBudget.length > 0 && (
                  <RecommendationSection
                    title="Similar Budget Options"
                    products={searchResults.smartRecommendations.similarBudget}
                    icon={DollarSign}
                    description="Products within your budget range with similar features"
                  />
                )}
                
                {searchResults.smartRecommendations?.betterOptions && searchResults.smartRecommendations.betterOptions.length > 0 && (
                  <RecommendationSection
                    title="Premium Upgrades"
                    products={searchResults.smartRecommendations.betterOptions}
                    icon={TrendingUp}
                    description="Higher-end options with better features and quality"
                  />
                )}
                
                {searchResults.smartRecommendations?.valuePicks && searchResults.smartRecommendations.valuePicks.length > 0 && (
                  <RecommendationSection
                    title="Best Value Picks"
                    products={searchResults.smartRecommendations.valuePicks}
                    icon={Zap}
                    description="Great features at competitive prices"
                  />
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <Search className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                No products found for "{activeSearchQuery}"
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Try different search terms or adjust your filters.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}