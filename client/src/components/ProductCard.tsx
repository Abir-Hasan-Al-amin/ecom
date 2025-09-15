import { Heart, Star, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency, addCacheBuster } from '@/lib/utils';
import { ProductWithImageUrls } from '@shared/schema';
import { useCart } from '@/contexts/cart-context';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from 'wouter';

interface ProductCardProps {
  product: ProductWithImageUrls;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const { toast } = useToast();
  const { user } = useAuth();
  const [location, setLocation] = useLocation();
  const [isInWishlist, setIsInWishlist] = useState(false);
  const heartButtonRef = useRef<HTMLDivElement>(null);

  // Check wishlist status
  useEffect(() => {
    if (user) {
      fetch(`/api/wishlist/check?productId=${product.id}`, {
        credentials: 'include'
      })
      .then(res => {
        if (res.ok) {
          return res.json();
        }
        return { inWishlist: false };
      })
      .then(data => setIsInWishlist(data.inWishlist || false))
      .catch(() => setIsInWishlist(false));
    } else {
      setIsInWishlist(false);
    }
  }, [product.id, user]);



  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart({
      productId: product.id,
      quantity: 1
    });
    toast({
      title: "Added to Cart",
      description: `${product.name} has been added to your cart.`,
    });
  };



  const navigateToProduct = () => {
    setLocation(`/products/${product.slug}`);
  };

  return (
    <Card 
      className="group hover:shadow-lg transition-all duration-300 h-full relative overflow-hidden product-card bg-white border border-gray-200 cursor-pointer" 
      style={{ minHeight: '400px', display: 'block' }}
      onClick={navigateToProduct}
    >
      <CardContent className="p-0 relative overflow-hidden">
        {/* Product Image */}
        <div className="relative overflow-hidden rounded-t-lg bg-gray-100">
          {(product.imageUrls && product.imageUrls.length > 0) || product.image ? (
            <img
              src={
                (product.imageUrls && product.imageUrls.length > 0) 
                  ? addCacheBuster(product.imageUrls[0])
                  : addCacheBuster(product.image || '')
              }
              alt={product.name}
              className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500 ease-in-out admin-product-image cursor-pointer"
              style={{ imageRendering: 'crisp-edges' }}
              onLoad={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.opacity = '1';
              }}
            />
          ) : (
            <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
              <div className="text-center">
                <div className="text-gray-400 text-sm">No Image Available</div>
                <div className="text-gray-300 text-xs mt-1">Ready for upload</div>
              </div>
            </div>
          )}
          
          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1 pointer-events-none">
            {product.isNew && (
              <Badge variant="default" className="bg-green-500 hover:bg-green-600">
                New
              </Badge>
            )}
            {product.isSale && (
              <Badge variant="destructive">
                Sale
              </Badge>
            )}
            {product.isFeatured && (
              <Badge variant="default" className="bg-blue-500 hover:bg-blue-600">
                Featured
              </Badge>
            )}
          </div>

          {/* Heart Wishlist Button - Absolute Top Position */}
          <button
            className={`heart-button absolute top-2 right-2 min-w-[40px] min-h-[40px] w-10 h-10 rounded-full shadow-xl border-2 flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-110 active:scale-95 z-30 ${
              isInWishlist 
                ? 'bg-red-500 border-red-500 text-white shadow-red-300' 
                : 'bg-white border-gray-400 text-gray-700 hover:border-red-400 hover:text-red-600 hover:bg-red-50'
            }`}
            onClick={async (e) => {
                e.preventDefault();
                e.stopPropagation();
                
                if (!user) {
                  toast({
                    title: "Login Required",
                    description: "Please login to add items to your wishlist.",
                    variant: "destructive"
                  });
                  return;
                }

                const newState = !isInWishlist;
                setIsInWishlist(newState);
                
                toast({
                  title: newState ? "Added to Wishlist" : "Removed from Wishlist",
                  description: `${product.name} has been ${newState ? 'added to' : 'removed from'} your wishlist.`,
                  className: "border-red-200 bg-red-50",
                });

                try {
                  const endpoint = newState ? '/api/wishlist/add' : '/api/wishlist/remove';
                  await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({ productId: product.id })
                  });
                } catch (error) {
                  console.error('Wishlist error:', error);
                  setIsInWishlist(!newState);
                }
              }}
            >
              <Heart 
                className={`h-4 w-4 ${isInWishlist ? 'fill-current' : ''}`} 
              />
            </button>


        </div>

        {/* Product Details */}
        <div className="p-4">
          <h3 className="font-semibold text-lg mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
            {product.name}
          </h3>

          {/* Rating with Add to Cart Button */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.floor(product.rating || 0)
                        ? 'text-yellow-400 fill-current'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-600">
                ({product.rating || 0}) · {product.reviewCount || 0} reviews
              </span>
            </div>
            
            {/* Add to Cart Button - Right side of reviews */}
            <button
              onClick={handleAddToCart}
              className="min-w-[32px] min-h-[32px] w-8 h-8 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg border-2 border-blue-600 flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-110 active:scale-95 z-10"
            >
              <ShoppingCart className="h-3 w-3" />
            </button>
          </div>

          {/* Price */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-blue-600">
                {formatCurrency(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="text-sm text-gray-500 line-through">
                  {formatCurrency(product.compareAtPrice)}
                </span>
              )}
            </div>
            
            {/* Stock Status */}
            <div className="text-sm">
              {product.inStock ? (
                <span className="text-green-600 font-medium">In Stock</span>
              ) : (
                <span className="text-red-600 font-medium">Out of Stock</span>
              )}
            </div>
          </div>

          {/* Savings Badge */}
          {product.compareAtPrice && (
            <div className="mt-2">
              <Badge variant="outline" className="text-green-600 border-green-600">
                Save {formatCurrency(product.compareAtPrice - product.price)}
              </Badge>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}