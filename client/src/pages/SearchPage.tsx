import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Filter, Star, Heart, TrendingUp, Zap, DollarSign, Award, CheckCircle, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Product } from '@shared/schema';
import { Link } from 'wouter';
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
  benchmarks?: {
    topPerformers?: Product[];
    bestValue?: Product[];
    bestPrice?: Product;
    bestFeature?: Product;
  };
  analysis?: {
    price?: {
      lowest?: number;
      highest?: number;
      average?: number;
      bestValue?: Product[];
      priceRanges?: Array<{
        range: string;
        min: number;
        max: number;
        count: number;
      }>;
    };
    features?: {
      topRated?: Product[];
      mostReviewed?: Product[];
      featuredProducts?: Product[];
      brandDistribution?: Record<string, number>;
    };
  };
}

export default function SearchPage() {
  const [intelligentSearchQuery, setIntelligentSearchQuery] = useState('');
  const [budget, setBudget] = useState('');
  const [minRating, setMinRating] = useState('');
  
  // Get search query from URL (header search)
  const urlParams = new URLSearchParams(window.location.search);
  const headerSearchQuery = urlParams.get('q') || '';
  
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
  };
  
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
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="Search for products (e.g., 'air conditioner 1.5 ton')"
                  value={intelligentSearchQuery}
                  onChange={(e) => setIntelligentSearchQuery(e.target.value)}
                  className="w-full"
                />
              </div>
              <Button type="submit" className="sm:w-auto">
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
            </div>
            
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
              <div className="flex-1">
                <Select value={budget} onValueChange={setBudget}>
                  <SelectTrigger>
                    <SelectValue placeholder="Budget Range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any Budget</SelectItem>
                    <SelectItem value="under-30000">Under ৳30,000</SelectItem>
                    <SelectItem value="30000-50000">৳30,000 - ৳50,000</SelectItem>
                    <SelectItem value="50000-100000">৳50,000 - ৳100,000</SelectItem>
                    <SelectItem value="above-100000">Above ৳100,000</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex-1">
                <Select value={minRating} onValueChange={setMinRating}>
                  <SelectTrigger>
                    <SelectValue placeholder="Minimum Rating" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any Rating</SelectItem>
                    <SelectItem value="4">4+ Stars</SelectItem>
                    <SelectItem value="4.5">4.5+ Stars</SelectItem>
                    <SelectItem value="5">5 Stars Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Search Results */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="border-gray-200">
              <CardContent className="p-4">
                <Skeleton className="aspect-square rounded-lg mb-3" />
                <Skeleton className="h-4 w-3/4 mb-2" />
                <Skeleton className="h-3 w-1/2 mb-2" />
                <Skeleton className="h-4 w-1/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <Search className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            Search Error
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            There was an error processing your search. Please try again.
          </p>
        </div>
      ) : searchResults && searchResults.results.length > 0 ? (
        <div className="space-y-8">
          {/* Search Results Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Search Results for "{activeSearchQuery}"
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                {searchResults.totalResults} products found
              </p>
            </div>
          </div>

          {/* Best Price & Best Feature Highlights */}
          {searchResults.benchmarks && searchResults.benchmarks.bestPrice && searchResults.benchmarks.bestFeature && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* Best Price Product */}
              <Card className="border-2 border-green-500 bg-green-50">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center space-x-2 text-green-700">
                    <DollarSign className="h-5 w-5" />
                    <span>Best Price</span>
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      ৳{searchResults.benchmarks.bestPrice.price.toLocaleString()}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ProductCard product={searchResults.benchmarks.bestPrice} />
                  <p className="text-sm text-green-600 mt-2">
                    Lowest price in search results - Great value for money
                  </p>
                </CardContent>
              </Card>

              {/* Best Feature Product */}
              <Card className="border-2 border-blue-500 bg-blue-50">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center space-x-2 text-blue-700">
                    <Star className="h-5 w-5" />
                    <span>Best Features</span>
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                      {searchResults.benchmarks.bestFeature.rating || 0}★
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ProductCard product={searchResults.benchmarks.bestFeature} />
                  <p className="text-sm text-blue-600 mt-2">
                    Highest rated product with best features and quality
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Price Analysis */}
          {searchResults.analysis && searchResults.analysis.price && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                  <span>Price Analysis</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">৳{searchResults.analysis.price.lowest?.toLocaleString() || '0'}</div>
                    <div className="text-sm text-gray-600">Lowest Price</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">৳{Math.round(searchResults.analysis.price.average || 0).toLocaleString()}</div>
                    <div className="text-sm text-gray-600">Average Price</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-600">৳{searchResults.analysis.price.highest?.toLocaleString() || '0'}</div>
                    <div className="text-sm text-gray-600">Highest Price</div>
                  </div>
                </div>

                {searchResults.analysis.price.priceRanges && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {searchResults.analysis.price.priceRanges.map((range) => (
                      <div key={range.range} className="text-center p-3 bg-gray-50 rounded-lg">
                        <div className="font-semibold text-gray-800">{range.range}</div>
                        <div className="text-sm text-gray-600">
                          ৳{range.min?.toLocaleString() || '0'} - {range.max === Infinity ? '∞' : '৳' + (range.max?.toLocaleString() || '0')}
                        </div>
                        <div className="text-lg font-bold text-blue-600">{range.count || 0} products</div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Search Results Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {searchResults.results.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Smart Recommendations */}
          {searchResults.smartRecommendations && (
            <div className="space-y-8">
              <Separator />
              <h2 className="text-xl font-semibold text-gray-900">
                Smart Recommendations
              </h2>
              
              {searchResults.smartRecommendations.similarBudget && searchResults.smartRecommendations.similarBudget.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <DollarSign className="h-5 w-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Similar Budget Options</h3>
                  </div>
                  <p className="text-sm text-gray-600">Products within your budget range with similar features</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {searchResults.smartRecommendations.similarBudget.slice(0, 3).map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                </div>
              )}
              
              {searchResults.smartRecommendations.betterOptions && searchResults.smartRecommendations.betterOptions.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Premium Upgrades</h3>
                  </div>
                  <p className="text-sm text-gray-600">Higher-end options with better features and quality</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {searchResults.smartRecommendations.betterOptions.slice(0, 3).map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                </div>
              )}
              
              {searchResults.smartRecommendations.valuePicks && searchResults.smartRecommendations.valuePicks.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Zap className="h-5 w-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Best Value Picks</h3>
                  </div>
                  <p className="text-sm text-gray-600">Great features at competitive prices</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {searchResults.smartRecommendations.valuePicks.slice(0, 3).map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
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
  );
}