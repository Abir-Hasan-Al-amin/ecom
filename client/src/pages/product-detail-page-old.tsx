import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useLocation } from 'wouter';
import { Product, Category } from '@shared/schema';
import { 
  ChevronRight, 
  Heart, 
  Star, 
  StarHalf, 
  Truck, 
  ShieldCheck, 
  RotateCcw, 
  Plus, 
  Minus,
  Loader2,
  Share2,
  MessageCircle,
  ThumbsUp,
  Eye,
  ShoppingCart,
  CheckCircle,
  AlertCircle,
  Clock,
  Gift,
  CreditCard,
  Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/contexts/cart-context';
import { formatCurrency } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { ProductReviews } from '@/components/ProductReviews';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface ProductDetailPageProps {
  slug: string;
}

export default function ProductDetailPage({ slug }: ProductDetailPageProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState('black');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const { addToCart } = useCart();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  // Get current user for reviews
  const { data: user } = useQuery({
    queryKey: ['/api/user'],
    queryFn: async () => {
      const res = await fetch('/api/user');
      if (!res.ok) {
        if (res.status === 401) return null;
        throw new Error('Failed to fetch user');
      }
      return res.json();
    },
    retry: false,
  });
  
  // Fetch product details
  const { data: product, isLoading, error } = useQuery<Product>({
    queryKey: [`/api/products/${slug}`],
    queryFn: async () => {
      const res = await fetch(`/api/products/${slug}`);
      if (!res.ok) {
        throw new Error('Failed to fetch product');
      }
      return res.json();
    },
  });
  
  // Fetch categories for breadcrumb
  const { data: categories } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
    queryFn: async () => {
      const res = await fetch('/api/categories');
      if (!res.ok) {
        throw new Error('Failed to fetch categories');
      }
      return res.json();
    },
  });

  // Check wishlist status when product is loaded
  useEffect(() => {
    if (product && user) {
      fetch(`/api/wishlist/check?productId=${product.id}`, {
        credentials: 'include'
      })
      .then(res => res.json())
      .then(data => setIsInWishlist(data.inWishlist))
      .catch(() => {});
    }
  }, [product?.id, user]);
  
  // Handle quantity change
  const handleQuantityChange = (change: number) => {
    const newQuantity = quantity + change;
    if (newQuantity >= 1) {
      setQuantity(newQuantity);
    }
  };
  
  // Handle add to cart
  const handleAddToCart = () => {
    if (product) {
      addToCart({ productId: product.id, quantity });
    }
  };
  
  // Handle buy now
  const handleBuyNow = () => {
    if (product) {
      addToCart({ productId: product.id, quantity });
      navigate('/checkout');
    }
  };
  
  // Handle color selection
  const handleColorSelect = (color: string) => {
    setSelectedColor(color);
  };
  
  // Render star ratings
  const renderRating = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const stars = [];
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={`star-${i}`} className="text-yellow-400 h-5 w-5 fill-current" />);
    }
    
    if (hasHalfStar) {
      stars.push(<StarHalf key="half-star" className="text-yellow-400 h-5 w-5 fill-current" />);
    }
    
    return stars;
  };
  
  // Find category name
  const getCategoryName = (categoryId: number | null) => {
    if (!categoryId || !categories) return null;
    const category = categories.find(cat => cat.id === categoryId);
    return category ? category.name : null;
  };
  
  // Loading skeleton
  if (isLoading) {
    return (
      <div className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Skeleton className="h-6 w-64" />
          </div>
          
          <div className="lg:grid lg:grid-cols-2 lg:gap-x-8">
            {/* Product images skeleton */}
            <div className="lg:col-span-1">
              <div className="mb-4 aspect-w-4 aspect-h-3 rounded-lg overflow-hidden">
                <Skeleton className="w-full h-full" />
              </div>
              <div className="grid grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="aspect-w-1 aspect-h-1 rounded-lg overflow-hidden">
                    <Skeleton className="w-full h-full" />
                  </div>
                ))}
              </div>
            </div>
            
            {/* Product info skeleton */}
            <div className="mt-10 lg:mt-0 lg:col-span-1">
              <div className="mb-4 flex justify-between">
                <Skeleton className="h-10 w-3/4" />
                <Skeleton className="h-8 w-8 rounded-full" />
              </div>
              
              <div className="mt-3">
                <Skeleton className="h-6 w-32 mb-4" />
              </div>
              
              <div className="mt-4">
                <Skeleton className="h-8 w-24 mb-2" />
                <Skeleton className="h-4 w-64 mb-4" />
              </div>
              
              <div className="mt-6">
                <Skeleton className="h-6 w-32 mb-4" />
                <div className="flex items-center space-x-3">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-8 w-8 rounded-full" />
                </div>
              </div>
              
              <div className="mt-6">
                <Skeleton className="h-6 w-32 mb-4" />
                <Skeleton className="h-10 w-32" />
              </div>
              
              <div className="mt-8">
                <Skeleton className="h-12 w-full mb-4" />
                <Skeleton className="h-12 w-full" />
              </div>
              
              <div className="mt-8 border-t border-gray-200 pt-6">
                <Skeleton className="h-6 w-48 mb-4" />
                <Skeleton className="h-20 w-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  // Error state
  if (error || !product) {
    return (
      <div className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-xl font-bold text-red-600 mb-4">Product Not Found</h2>
          <p className="mb-6">The product you're looking for doesn't exist or has been removed.</p>
          <Button asChild>
            <Link href="/products">Browse Products</Link>
          </Button>
        </div>
      </div>
    );
  }
  
  // Calculate discount percentage if there's a compare at price
  const discountPercentage = product.compareAtPrice 
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100) 
    : 0;

  // Create image gallery array
  const imageGallery = [
    product.image || 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=600&h=400&fit=crop&crop=center&auto=format&q=80',
    ...(product.images || []),
    // Add some additional angles for demonstration
    'https://images.unsplash.com/photo-1484704849700-f032a568e944?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1583394838336-acd977736f90?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1491927570842-0261e477d937?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80'
  ].filter((img, index, arr) => arr.indexOf(img) === index); // Remove duplicates

  // Handle image selection
  const handleImageSelect = (index: number) => {
    setSelectedImageIndex(index);
  };

  return (
    <section className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <nav className="flex mb-8" aria-label="Breadcrumb">
          <ol className="flex items-center space-x-2">
            <li>
              <Link href="/">
                <a className="text-gray-400 hover:text-gray-500">Home</a>
              </Link>
            </li>
            <li className="flex items-center">
              <ChevronRight className="text-gray-400 h-4 w-4 mx-1" />
              <Link href="/products">
                <a className="text-gray-400 hover:text-gray-500">Products</a>
              </Link>
            </li>
            {product.categoryId && getCategoryName(product.categoryId) && (
              <li className="flex items-center">
                <ChevronRight className="text-gray-400 h-4 w-4 mx-1" />
                <Link href={`/categories/${product.categoryId}`}>
                  <a className="text-gray-400 hover:text-gray-500">
                    {getCategoryName(product.categoryId)}
                  </a>
                </Link>
              </li>
            )}
            <li className="flex items-center">
              <ChevronRight className="text-gray-400 h-4 w-4 mx-1" />
              <span className="text-gray-700" aria-current="page">{product.name}</span>
            </li>
          </ol>
        </nav>
        
        <div className="lg:grid lg:grid-cols-2 lg:gap-x-8">
          {/* Product images */}
          <div className="lg:col-span-1">
            <div className="mb-4 aspect-w-4 aspect-h-3 rounded-lg overflow-hidden relative bg-gray-100">
              <img 
                src={imageGallery[selectedImageIndex]} 
                alt={product.name} 
                className="w-full h-full object-center object-cover transition-all duration-300"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=600&h=400&fit=crop&crop=center&auto=format&q=80';
                }}
              />
              
              {/* Product badges */}
              <div className="absolute top-4 left-4 flex flex-col space-y-2">
                {product.isNew && (
                  <Badge className="bg-primary">New</Badge>
                )}
                {product.isSale && (
                  <Badge className="bg-orange-500">Sale</Badge>
                )}
                {discountPercentage > 0 && (
                  <Badge className="bg-green-500">{discountPercentage}% OFF</Badge>
                )}
              </div>
            </div>
            
            {/* Image thumbnails */}
            <div className="grid grid-cols-4 gap-4">
              {imageGallery.slice(0, 4).map((image, index) => (
                <button
                  key={index}
                  onClick={() => handleImageSelect(index)}
                  className={`aspect-w-1 aspect-h-1 rounded-lg overflow-hidden bg-gray-100 transition-all duration-200 hover:opacity-80 ${
                    selectedImageIndex === index 
                      ? 'ring-2 ring-blue-500 ring-offset-2' 
                      : 'hover:ring-1 hover:ring-gray-300'
                  }`}
                >
                  <img 
                    src={image} 
                    alt={`${product.name} view ${index + 1}`} 
                    className="w-full h-full object-center object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=200&h=200&fit=crop&crop=center&auto=format&q=80';
                    }}
                  />
                </button>
              ))}
            </div>
          </div>
          
          {/* Product info */}
          <div className="mt-10 lg:mt-0 lg:col-span-1">
            <div className="mb-4 flex justify-between">
              <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl font-poppins">
                {product.name}
              </h1>
              <Button 
                variant="ghost" 
                size="icon" 
                className={`${
                  isInWishlist 
                    ? 'text-red-500 hover:text-red-600' 
                    : 'text-gray-400 hover:text-red-500'
                } transition-colors duration-200`}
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
                <Heart className={`h-6 w-6 ${isInWishlist ? 'fill-current' : ''}`} />
              </Button>
            </div>
            
            <div className="mt-3">
              <div className="flex items-center">
                <div className="flex items-center">
                  {renderRating(product.rating)}
                </div>
                <p className="ml-2 text-sm text-gray-500">{product.rating} ({product.reviewCount} reviews)</p>
              </div>
            </div>
            
            <div className="mt-4">
              <div className="flex items-center">
                <p className="text-3xl text-gray-900 font-bold">{formatCurrency(product.price)}</p>
                {product.compareAtPrice && (
                  <>
                    <p className="ml-4 text-lg text-gray-500 line-through">
                      {formatCurrency(product.compareAtPrice)}
                    </p>
                    <span className="ml-4 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      {discountPercentage}% OFF
                    </span>
                  </>
                )}
              </div>
              <p className="mt-2 text-sm text-gray-500">Price includes VAT. Free delivery on orders over $50.</p>
            </div>
            
            {/* Color selection */}
            <div className="mt-6">
              <h3 className="text-sm font-medium text-gray-900">Color</h3>
              <div className="mt-2">
                <div className="flex items-center space-x-3">
                  <button 
                    className={`relative p-0.5 rounded-full flex items-center justify-center focus:outline-none ${
                      selectedColor === 'black' ? 'ring-2 ring-offset-2 ring-primary' : ''
                    }`}
                    onClick={() => handleColorSelect('black')}
                  >
                    <span className="h-8 w-8 bg-black rounded-full border border-black"></span>
                  </button>
                  <button 
                    className={`relative p-0.5 rounded-full flex items-center justify-center focus:outline-none ${
                      selectedColor === 'white' ? 'ring-2 ring-offset-2 ring-primary' : ''
                    }`}
                    onClick={() => handleColorSelect('white')}
                  >
                    <span className="h-8 w-8 bg-white rounded-full border border-gray-300"></span>
                  </button>
                  <button 
                    className={`relative p-0.5 rounded-full flex items-center justify-center focus:outline-none ${
                      selectedColor === 'blue' ? 'ring-2 ring-offset-2 ring-primary' : ''
                    }`}
                    onClick={() => handleColorSelect('blue')}
                  >
                    <span className="h-8 w-8 bg-blue-800 rounded-full border border-blue-800"></span>
                  </button>
                </div>
              </div>
            </div>
            
            {/* Quantity selector */}
            <div className="mt-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-900">Quantity</h3>
                <p className="text-sm text-gray-500">{product.inStock ? 'In Stock' : 'Out of Stock'}</p>
              </div>
              <div className="mt-2 flex items-center border border-gray-300 rounded-md w-32">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="p-2 text-gray-500 hover:text-gray-600"
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1 || !product.inStock}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <input 
                  type="text" 
                  className="w-12 text-center border-0 focus:ring-0" 
                  value={quantity}
                  readOnly
                />
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="p-2 text-gray-500 hover:text-gray-600"
                  onClick={() => handleQuantityChange(1)}
                  disabled={!product.inStock}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            {/* Add to cart and buy now buttons */}
            <div className="mt-8">
              <Button 
                onClick={handleAddToCart} 
                className="w-full bg-primary border border-transparent rounded-md py-3 px-8 flex items-center justify-center text-base font-medium text-white hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                disabled={!product.inStock || useCart().isPending}
              >
                {useCart().isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  'Add to Cart'
                )}
              </Button>
              <Button 
                variant="outline"
                onClick={handleBuyNow} 
                className="mt-4 w-full border border-gray-300 rounded-md py-3 px-8 flex items-center justify-center text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                disabled={!product.inStock || useCart().isPending}
              >
                Buy Now
              </Button>
            </div>
            
            {/* Product description */}
            <div className="mt-8 border-t border-gray-200 pt-6">
              <h3 className="text-sm font-medium text-gray-900">Product Description</h3>
              <div className="mt-2 prose prose-sm text-gray-500">
                <p>{product.description || 'No description available for this product.'}</p>
                
                {/* Product features - could come from the API, using static content for now */}
                <ul className="list-disc pl-5 mt-2">
                  <li>Premium quality craftsmanship</li>
                  <li>Advanced technology integration</li>
                  <li>Intuitive user experience</li>
                  <li>Energy efficient design</li>
                  <li>Sleek, modern aesthetics</li>
                </ul>
              </div>
            </div>
            
            {/* Service details */}
            <div className="mt-6 flex items-center space-x-6">
              <div className="flex items-center">
                <Truck className="text-gray-400 mr-2 h-5 w-5" />
                <p className="text-sm text-gray-500">Free shipping</p>
              </div>
              <div className="flex items-center">
                <ShieldCheck className="text-gray-400 mr-2 h-5 w-5" />
                <p className="text-sm text-gray-500">2-year warranty</p>
              </div>
              <div className="flex items-center">
                <RotateCcw className="text-gray-400 mr-2 h-5 w-5" />
                <p className="text-sm text-gray-500">30-day returns</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Additional product information sections could go here */}
        <div className="mt-16">
          <Separator />
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Specifications</h3>
              <dl className="space-y-3">
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Model</dt>
                  <dd className="text-sm font-medium">SE-{product.id}-{product.slug.slice(0, 4).toUpperCase()}</dd>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Dimensions</dt>
                  <dd className="text-sm font-medium">6.7 x 3.1 x 0.4 inches</dd>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Weight</dt>
                  <dd className="text-sm font-medium">0.85 lbs</dd>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Materials</dt>
                  <dd className="text-sm font-medium">Aluminum, Glass</dd>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Compatibility</dt>
                  <dd className="text-sm font-medium">All devices</dd>
                </div>
              </dl>
            </div>
            
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Shipping</h3>
              <div className="prose prose-sm text-gray-500">
                <p>We offer fast and reliable shipping options to ensure your order reaches you promptly:</p>
                <ul className="mt-2">
                  <li>Standard shipping (3-5 business days): Free on orders over $50</li>
                  <li>Express shipping (1-2 business days): $12.99</li>
                  <li>International shipping available to select countries</li>
                </ul>
                <p className="mt-2">Orders are processed within 24 hours of payment confirmation.</p>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Returns</h3>
              <div className="prose prose-sm text-gray-500">
                <p>We stand behind our products with a hassle-free return policy:</p>
                <ul className="mt-2">
                  <li>30-day money-back guarantee</li>
                  <li>Free returns for defective items</li>
                  <li>Original packaging preferred but not required</li>
                </ul>
                <p className="mt-2">Contact our customer support team to initiate a return or exchange.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      {product && (
        <section className="py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ProductReviews productId={product.id} currentUser={user} />
          </div>
        </section>
      )}
    </section>
  );
}
