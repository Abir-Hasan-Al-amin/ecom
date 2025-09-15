import { useState, useEffect, useRef } from 'react';
import { Search, Loader2, Sparkles, Filter, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { formatCurrency } from '@/lib/utils';
import { Product } from '@shared/schema';
import { Analytics } from '@/lib/analytics';

interface SearchResult {
  query: {
    productType?: string;
    specifications?: { [key: string]: string };
    priceMax?: number;
    priceMin?: number;
    features?: string[];
    rating?: number;
  };
  results: Product[];
  recommendations: {
    similar: Product[];
    upgrade: Product[];
    valuePick: Product[];
  };
  suggestions: string[];
  totalResults: number;
}

interface IntelligentSearchProps {
  onProductSelect?: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
  initialQuery?: string;
}

export default function IntelligentSearch({ onProductSelect, onAddToCart, initialQuery = '' }: IntelligentSearchProps) {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Only set initial query on component mount, not on prop changes
  useEffect(() => {
    if (initialQuery && !searchQuery) {
      setSearchQuery(initialQuery);
      setDebouncedQuery(initialQuery);
    }
  }, []); // Empty dependency array - only runs on mount

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Search results query
  const { data: searchResults, isLoading: isSearching } = useQuery<SearchResult>({
    queryKey: ['/api/search', debouncedQuery],
    queryFn: async () => {
      const response = await fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}`);
      if (!response.ok) throw new Error('Search failed');
      const result = await response.json();
      
      // Track AI search usage
      Analytics.trackAISearch(
        debouncedQuery,
        result.totalResults || 0,
        (result.recommendations?.similar?.length > 0 || 
         result.recommendations?.upgrade?.length > 0 || 
         result.recommendations?.valuePick?.length > 0)
      );
      
      return result;
    },
    enabled: debouncedQuery.length > 2,
    cacheTime: 0,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  // Auto-suggestions query
  const { data: suggestions = [] } = useQuery<string[]>({
    queryKey: ['/api/search/suggestions', searchQuery],
    queryFn: async () => {
      const response = await fetch(`/api/search/suggestions?q=${encodeURIComponent(searchQuery)}`);
      if (!response.ok) throw new Error('Failed to get suggestions');
      return response.json();
    },
    enabled: searchQuery.length > 1 && isSearchFocused,
    cacheTime: 0,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearchFocused(false);
    searchInputRef.current?.blur();
    
    // Track search interaction
    if (searchResults) {
      Analytics.trackCustomEvent('search_submit', {
        query: searchQuery,
        hasResults: searchResults.totalResults > 0,
        totalResults: searchResults.totalResults
      });
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setSearchQuery(suggestion);
    setIsSearchFocused(false);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setDebouncedQuery('');
    setIsSearchFocused(false);
  };

  const renderProductCard = (product: Product, badgeText?: string, badgeVariant?: "default" | "secondary" | "destructive" | "outline") => (
    <Card key={product.id} className="cursor-pointer hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex gap-4">
          <div className="relative">
            <img
              src={product.image || '/placeholder-product.png'}
              alt={product.name}
              className="w-20 h-20 object-cover rounded-lg admin-product-image"
            />
            {badgeText && (
              <Badge 
                variant={badgeVariant || "default"} 
                className="absolute -top-2 -right-2 text-xs"
              >
                {badgeText}
              </Badge>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate">{product.name}</h3>
            <div className="flex items-center gap-2 mt-1">
              <div className="flex items-center">
                {'★'.repeat(Math.floor(product.rating))}
                {'☆'.repeat(5 - Math.floor(product.rating))}
                <span className="text-sm text-muted-foreground ml-1">
                  ({product.rating}) · {product.reviewCount} reviews
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg">{formatCurrency(product.price)}</span>
                {product.compareAtPrice && (
                  <span className="text-sm text-muted-foreground line-through">
                    {formatCurrency(product.compareAtPrice)}
                  </span>
                )}
              </div>
              <Button
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddToCart?.(product);
                }}
              >
                Add to Cart
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const renderBenchmarkComparison = (products: Product[], title: string) => {
    if (products.length === 0) return null;

    return (
      <div className="space-y-4">
        <h3 className="text-xl font-semibold">{title}</h3>
        <div className="overflow-x-auto">
          <div className="min-w-full bg-white rounded-lg border">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">Product</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-900">Price</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-900">Rating</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-900">Reviews</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-900">Value Score</th>
                  <th className="px-4 py-3 text-center text-sm font-medium text-gray-900">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {products.map((product, index) => {
                  const valueScore = (product.rating / (product.price / 10000)).toFixed(1);
                  const isTopRated = product.rating >= 4.5;
                  const isBestValue = parseFloat(valueScore) >= Math.max(...products.map(p => parseFloat((p.rating / (p.price / 10000)).toFixed(1)))) - 0.1;
                  
                  return (
                    <tr key={product.id} className={`hover:bg-gray-50 ${index === 0 ? 'bg-blue-25' : ''}`}>
                      <td className="px-4 py-4">
                        <div className="flex items-center space-x-3">
                          <img
                            src={product.image || '/placeholder-product.png'}
                            alt={product.name}
                            className="w-12 h-12 object-cover rounded-lg"
                          />
                          <div>
                            <div className="font-medium text-gray-900 text-sm">{product.name}</div>
                            <div className="flex gap-1 mt-1">
                              {index === 0 && <Badge variant="default" className="text-xs">Best Match</Badge>}
                              {isTopRated && <Badge variant="secondary" className="text-xs">Top Rated</Badge>}
                              {isBestValue && <Badge variant="outline" className="text-xs">Best Value</Badge>}
                              {product.isSale && <Badge variant="destructive" className="text-xs">Sale</Badge>}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <div className="text-sm font-semibold text-gray-900">
                          {formatCurrency(product.price)}
                        </div>
                        {product.compareAtPrice && (
                          <div className="text-xs text-gray-500 line-through">
                            {formatCurrency(product.compareAtPrice)}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <div className="flex items-center justify-center">
                          <span className="text-sm font-medium text-gray-900">{product.rating}</span>
                          <div className="flex ml-1">
                            {'★'.repeat(Math.floor(product.rating))}
                            {'☆'.repeat(5 - Math.floor(product.rating))}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className="text-sm text-gray-600">{product.reviewCount}</span>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <div className={`text-sm font-medium ${isBestValue ? 'text-green-600' : 'text-gray-900'}`}>
                          {valueScore}
                        </div>
                        <div className="text-xs text-gray-500">rating/price ratio</div>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <Button
                          size="sm"
                          onClick={() => onAddToCart?.(product)}
                          className="w-full"
                        >
                          Add to Cart
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Search Input */}
      <div className="relative">
        <form onSubmit={handleSearchSubmit}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              ref={searchInputRef}
              type="text"
              placeholder="Try: '1.5 ton AC under 50,000 BDT' or 'Quiet smartphone with good camera'"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              className="pl-10 pr-20 h-12 text-base"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2">
              {isSearching && <Loader2 className="h-4 w-4 animate-spin" />}
              {searchQuery && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearSearch}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
              <Sparkles className="h-4 w-4 text-blue-500" />
            </div>
          </div>
        </form>

        {/* Auto-suggestions dropdown */}
        {isSearchFocused && suggestions.length > 0 && (
          <Card className="absolute top-full left-0 right-0 z-50 mt-1 max-h-60 overflow-y-auto">
            <CardContent className="p-2">
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  className="w-full text-left px-3 py-2 hover:bg-muted rounded-md transition-colors"
                  onClick={() => handleSuggestionClick(suggestion)}
                >
                  <div className="flex items-center gap-2">
                    <Search className="h-3 w-3 text-muted-foreground" />
                    <span className="text-sm">{suggestion}</span>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Search Results */}
      {searchResults && debouncedQuery && (
        <div className="mt-6 space-y-6">
          {/* Query Understanding */}
          {searchResults.query && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Search Understanding</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {searchResults.query.productType && (
                    <Badge variant="outline">Product: {searchResults.query.productType}</Badge>
                  )}
                  {searchResults.query.priceMax && (
                    <Badge variant="outline">Max Price: {formatCurrency(searchResults.query.priceMax)}</Badge>
                  )}
                  {searchResults.query.specifications && Object.entries(searchResults.query.specifications).map(([key, value]) => (
                    <Badge key={key} variant="outline">{key}: {value}</Badge>
                  ))}
                  {searchResults.query.features?.map((feature) => (
                    <Badge key={feature} variant="outline">Feature: {feature}</Badge>
                  ))}
                  {searchResults.query.rating && (
                    <Badge variant="outline">Min Rating: {searchResults.query.rating}★</Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Top Results with Benchmark */}
          <div>
            <h2 className="text-2xl font-bold mb-4">
              Top Matches ({searchResults.totalResults} found)
            </h2>
            
            {/* Benchmark Comparison Table */}
            {renderBenchmarkComparison(searchResults.results.slice(0, 5), "Product Comparison")}
            
            {/* Card View for Mobile/Compact */}
            <div className="mt-6 lg:hidden space-y-4">
              <h3 className="text-lg font-semibold">Quick View</h3>
              {searchResults.results.slice(0, 3).map((product, index) => 
                renderProductCard(product, index === 0 ? "Best Match" : undefined, index === 0 ? "default" : undefined)
              )}
            </div>
          </div>

          {/* Recommendations */}
          {(searchResults.recommendations.similar.length > 0 || 
            searchResults.recommendations.upgrade.length > 0 || 
            searchResults.recommendations.valuePick.length > 0) && (
            <div className="space-y-6">
              <Separator />
              
              {/* Similar Products */}
              {searchResults.recommendations.similar.length > 0 && (
                <div>
                  <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    🔄 Similar Products
                    <span className="text-sm font-normal text-muted-foreground">
                      Comparable specs and price
                    </span>
                  </h3>
                  {renderBenchmarkComparison(searchResults.recommendations.similar, "")}
                </div>
              )}

              {/* Upgrade Options */}
              {searchResults.recommendations.upgrade.length > 0 && (
                <div>
                  <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    ⬆️ Upgrade Options
                    <span className="text-sm font-normal text-muted-foreground">
                      Better features for slightly higher price
                    </span>
                  </h3>
                  {renderBenchmarkComparison(searchResults.recommendations.upgrade, "")}
                  
                  {/* Budget Impact Summary */}
                  {searchResults.query.priceMax && (
                    <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-medium text-blue-900 mb-2">Budget Impact Analysis</h4>
                      <div className="space-y-2">
                        {searchResults.recommendations.upgrade.map((product) => {
                          const extraCost = product.price - (searchResults.query.priceMax || 0);
                          const extraPercent = ((extraCost / (searchResults.query.priceMax || 1)) * 100).toFixed(1);
                          return (
                            <div key={product.id} className="flex justify-between text-sm">
                              <span className="text-blue-800">{product.name}:</span>
                              <span className="text-blue-600 font-medium">
                                +{formatCurrency(extraCost)} ({extraPercent}% over budget)
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Value Picks */}
              {searchResults.recommendations.valuePick.length > 0 && (
                <div>
                  <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    💰 Value Picks
                    <span className="text-sm font-normal text-muted-foreground">
                      Great value for money
                    </span>
                  </h3>
                  {renderBenchmarkComparison(searchResults.recommendations.valuePick, "")}
                  
                  {/* Savings Summary */}
                  {searchResults.query.priceMax && (
                    <div className="mt-4 p-4 bg-green-50 rounded-lg">
                      <h4 className="font-medium text-green-900 mb-2">Savings Analysis</h4>
                      <div className="space-y-2">
                        {searchResults.recommendations.valuePick.map((product) => {
                          const savings = (searchResults.query.priceMax || 0) - product.price;
                          const savingsPercent = ((savings / (searchResults.query.priceMax || 1)) * 100).toFixed(1);
                          return (
                            <div key={product.id} className="flex justify-between text-sm">
                              <span className="text-green-800">{product.name}:</span>
                              <span className="text-green-600 font-medium">
                                Save {formatCurrency(savings)} ({savingsPercent}% under budget)
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* No Results */}
          {searchResults.results.length === 0 && (
            <Card>
              <CardContent className="text-center py-8">
                <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No exact matches found</h3>
                <p className="text-muted-foreground mb-4">
                  Try adjusting your search terms or browse our categories
                </p>
                <div className="flex flex-wrap gap-2 justify-center">
                  <Button variant="outline" size="sm">Browse All Products</Button>
                  <Button variant="outline" size="sm">View Categories</Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}