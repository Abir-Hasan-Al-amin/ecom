import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Heart, 
  ArrowLeft,
  Trash2,
  ShoppingCart
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";

interface WishlistItemWithProduct {
  id: number;
  userId: number;
  productId: number;
  createdAt: string;
  product: {
    id: number;
    name: string;
    slug: string;
    price: number;
    compareAtPrice?: number;
    image: string;
    brand: string;
    rating: number;
    reviewCount: number;
  };
}

interface User {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
}

export default function WishlistPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch user data
  const { data: user, isLoading: userLoading, error: userError } = useQuery<User>({
    queryKey: ['/api/user'],
    retry: false,
  });

  // Redirect to login if not authenticated
  if (userError && !userLoading) {
    setLocation('/auth');
    return null;
  }

  // Show loading state
  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your wishlist...</p>
        </div>
      </div>
    );
  }

  // Fetch wishlist
  const { data: wishlist = [], isLoading: wishlistLoading } = useQuery<WishlistItemWithProduct[]>({
    queryKey: ['/api/wishlist/products'],
    enabled: !!user,
    queryFn: async () => {
      try {
        const res = await fetch('/api/wishlist/products', {
          credentials: 'include'
        });
        if (!res.ok) {
          if (res.status === 401) {
            return [];
          }
          throw new Error('Failed to fetch wishlist');
        }
        const data = await res.json();
        return data;
      } catch (error) {
        console.error('Wishlist fetch error:', error);
        return [];
      }
    },
    retry: false,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  // Remove from wishlist mutation
  const removeFromWishlistMutation = useMutation({
    mutationFn: (productId: number) => 
      apiRequest('/api/wishlist/remove', 'POST', { productId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wishlist/products'] });
      toast({
        title: "Item Removed",
        description: "Product removed from your wishlist.",
        className: "border-red-200 bg-red-50",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove item from wishlist.",
        variant: "destructive"
      });
    }
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-red-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Shopping
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                <Heart className="h-8 w-8 text-red-500" />
                Your Wishlist
              </h1>
              <p className="text-gray-600 mt-1">Products you've saved for later</p>
            </div>
          </div>
          <Badge variant="secondary" className="text-lg px-4 py-2">
            {wishlist?.length || 0} items
            {wishlistLoading && " (Loading...)"}
          </Badge>
        </div>

        {/* Wishlist Content */}
        {wishlistLoading ? (
          <Card className="bg-white/60 backdrop-blur-md border-white/20">
            <CardContent className="text-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600 text-lg">Loading your wishlist...</p>
            </CardContent>
          </Card>
        ) : !wishlist || wishlist.length === 0 ? (
          <Card className="bg-white/60 backdrop-blur-md border-white/20">
            <CardContent className="text-center py-16">
              <Heart className="w-24 h-24 mx-auto text-gray-400 mb-6" />
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">Your wishlist is empty</h2>
              <p className="text-gray-600 mb-8 text-lg">Discover amazing products and save your favorites!</p>
              <Link href="/">
                <Button className="bg-gradient-to-r from-blue-600 to-red-600 hover:from-blue-700 hover:to-red-700 px-8 py-3 text-lg">
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  Explore Products
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {wishlist.map((item: WishlistItemWithProduct) => (
              <Card key={item.id} className="bg-white/80 backdrop-blur-md border-white/20 hover:bg-white/95 transition-all duration-300 group overflow-hidden">
                <div className="relative">
                  {/* Product Image */}
                  <div className="aspect-square bg-gray-100 relative overflow-hidden">
                    <Link href={`/products/${item.product.slug}`}>
                      <img
                        src={item.product.image || "/placeholder-product.png"}
                        alt={item.product.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 cursor-pointer"
                      />
                    </Link>
                    
                    {/* Remove button */}
                    <button
                      onClick={() => removeFromWishlistMutation.mutate(item.product.id)}
                      disabled={removeFromWishlistMutation.isPending}
                      className="absolute top-3 right-3 w-10 h-10 bg-white/90 hover:bg-white rounded-full shadow-md flex items-center justify-center text-red-600 hover:text-red-700 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  
                  {/* Product Details */}
                  <div className="p-4">
                    <Link href={`/products/${item.product.slug}`}>
                      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 hover:text-blue-600 transition-colors cursor-pointer">
                        {item.product.name}
                      </h3>
                    </Link>
                    
                    {item.product.brand && (
                      <p className="text-sm text-gray-500 mb-2">{item.product.brand}</p>
                    )}
                    
                    {/* Price */}
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-xl font-bold text-blue-600">
                        {formatCurrency(item.product.price)}
                      </span>
                      {item.product.compareAtPrice && (
                        <span className="text-sm text-gray-500 line-through">
                          {formatCurrency(item.product.compareAtPrice)}
                        </span>
                      )}
                    </div>
                    
                    {/* Rating */}
                    {item.product.rating > 0 && (
                      <div className="flex items-center gap-1 mb-3">
                        <div className="flex text-yellow-400">
                          {"★".repeat(Math.floor(item.product.rating))}
                          {"☆".repeat(5 - Math.floor(item.product.rating))}
                        </div>
                        <span className="text-sm text-gray-500">
                          ({item.product.reviewCount} reviews)
                        </span>
                      </div>
                    )}
                    
                    {/* Added date */}
                    <p className="text-xs text-gray-500 mb-4">
                      Added {format(new Date(item.createdAt), 'MMM d, yyyy')}
                    </p>
                    
                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button 
                        asChild
                        className="flex-1 bg-blue-600 hover:bg-blue-700"
                      >
                        <Link href={`/products/${item.product.slug}`}>
                          View Product
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}