import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useLocation } from 'wouter';
import { Product, ProductWithImageUrls, Category } from '@shared/schema';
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
import SwipeableImageCarousel from '@/components/SwipeableImageCarousel';
import PickabooImageGallery from '@/components/PickabooImageGallery';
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
import AuthPopup from './auth-page-popup';

interface ProductDetailPageProps {
  slug: string;
}

export default function ProductDetailPage({ slug }: ProductDetailPageProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState('black');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [showEMIDetails, setShowEMIDetails] = useState(false);
  const [selectedEMIMonths, setSelectedEMIMonths] = useState(12);
  const { addToCart } = useCart();
  const [, navigate] = useLocation();
  const { toast } = useToast();
const [open, setOpen] = useState(false);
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
  
  // Fetch product details with images
  const { data: product, isLoading, error } = useQuery<ProductWithImageUrls>({
    queryKey: [`/api/products/${slug}`],
    queryFn: async () => {
      const res = await fetch(`/api/products/${slug}`);
      if (!res.ok) {
        throw new Error('Failed to fetch product');
      }
      const productData = await res.json();
      console.log('ProductDetailPage: Product data received:', productData);
      console.log('ProductDetailPage: ImageUrls:', productData.imageUrls);
      return productData;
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
    if(!user){
setOpen(true);
    }else {
      if (product) {
      addToCart({ productId: product.id, quantity });
      toast({
        title: "Added to Cart",
        description: `${product.name} has been added to your cart.`,
        className: "border-green-200 bg-green-50",
      });
    }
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
      stars.push(<Star key={`star-${i}`} className="text-yellow-400 h-4 w-4 fill-current" />);
    }
    
    if (hasHalfStar) {
      stars.push(<StarHalf key="half-star" className="text-yellow-400 h-4 w-4 fill-current" />);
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
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="mb-6">
            <Skeleton className="h-6 w-64" />
          </div>
          
          <div className="bg-white rounded-lg shadow-sm">
            <div className="lg:grid lg:grid-cols-12 lg:gap-8 p-6">
              <div className="lg:col-span-6">
                <Skeleton className="aspect-square w-full rounded-lg" />
                <div className="mt-4 grid grid-cols-4 gap-2">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="aspect-square w-full rounded-md" />
                  ))}
                </div>
              </div>
              
              <div className="lg:col-span-6 mt-8 lg:mt-0 space-y-6">
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-6 w-1/2" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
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

  // Create image gallery array - prioritize multi-image system over main product image
  const imageGallery = product.imageUrls && product.imageUrls.length > 0 
    ? product.imageUrls
    : product.image 
      ? [product.image]
      : []; // NO FALLBACK IMAGES - ONLY AUTHENTIC UPLOADS

  // Handle image selection
  const handleImageSelect = (index: number) => {
    setSelectedImageIndex(index);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Breadcrumbs */}
        <nav className="flex mb-6" aria-label="Breadcrumb">
          <ol className="flex items-center space-x-2 text-sm">
            <li>
              <Link href="/" className="text-gray-500 hover:text-gray-700">
                Home
              </Link>
            </li>
            <li className="flex items-center">
              <ChevronRight className="text-gray-400 h-4 w-4 mx-1" />
              <Link href="/products" className="text-gray-500 hover:text-gray-700">
                Products
              </Link>
            </li>
            {product.categoryId && getCategoryName(product.categoryId) && (
              <li className="flex items-center">
                <ChevronRight className="text-gray-400 h-4 w-4 mx-1" />
                <Link href={`/categories/${product.categoryId}`} className="text-gray-500 hover:text-gray-700">
                  {getCategoryName(product.categoryId)}
                </Link>
              </li>
            )}
            <li className="flex items-center">
              <ChevronRight className="text-gray-400 h-4 w-4 mx-1" />
              <span className="text-gray-900 font-medium">{product.name}</span>
            </li>
          </ol>
        </nav>

        <div className="bg-white rounded-lg shadow-sm">
          <div className="lg:grid lg:grid-cols-12 lg:gap-8 p-6">
            {/* Product Images - Pickaboo Style Gallery */}
            <div className="lg:col-span-6">
              <div className="relative">
                <PickabooImageGallery 
                  images={product.imageUrls && product.imageUrls.length > 0 
                    ? product.imageUrls.map((imageUrl: string, index: number) => ({
                        id: index,
                        imageUrl: imageUrl,
                        altText: product.name,
                        isPrimary: index === 0
                      }))
                    : product.image 
                      ? [{
                          id: 0,
                          imageUrl: product.image,
                          altText: product.name,
                          isPrimary: true
                        }]
                      : []
                  }
                />
                
                {/* Product badges overlay */}
                <div className="absolute top-4 left-4 flex flex-col space-y-2 z-10">
                  {product.isNew && (
                    <Badge className="bg-blue-600 text-white">New</Badge>
                  )}
                  {product.isSale && (
                    <Badge className="bg-red-600 text-white">Sale</Badge>
                  )}
                  {discountPercentage > 0 && (
                    <Badge className="bg-green-600 text-white">{discountPercentage}% OFF</Badge>
                  )}
                </div>

                  {/* Action buttons */}
                  <div className="absolute top-4 right-4 flex flex-col space-y-2 z-20">
                    <Button 
                      variant="secondary" 
                      size="icon" 
                      className="bg-white/90 hover:bg-white shadow-md"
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
                      <Heart className={`h-5 w-5 ${isInWishlist ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} />
                    </Button>
                    <Button 
                      variant="secondary" 
                      size="icon" 
                      className="bg-white/90 hover:bg-white shadow-md"
                    >
                      <Share2 className="h-5 w-5 text-gray-600" />
                    </Button>
                  </div>
                
              </div>
            </div>
            
            {/* Product Details */}
            <div className="lg:col-span-6 mt-8 lg:mt-0">
              <div className="space-y-6">
                {/* Title and Rating */}
                <div>
                  <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
                    {product.name}
                  </h1>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center">
                      <div className="flex items-center">
                        {renderRating(product.rating || 4.5)}
                      </div>
                      <span className="ml-2 text-sm text-gray-600">
                        {product.rating || 4.5} ({product.reviewCount || 23} reviews)
                      </span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Eye className="h-4 w-4 mr-1" />
                      <span>1.2k views</span>
                    </div>
                  </div>
                </div>

                {/* Price */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-3xl font-bold text-gray-900">
                      {formatCurrency(product.price)}
                    </span>
                    {product.compareAtPrice && (
                      <>
                        <span className="text-lg text-gray-500 line-through">
                          {formatCurrency(product.compareAtPrice)}
                        </span>
                        <Badge className="bg-green-100 text-green-800">
                          {discountPercentage}% OFF
                        </Badge>
                      </>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">Price inclusive of all taxes</p>
                </div>

                {/* EMI Options - Clean Pickaboo Style */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-10 h-10 bg-blue-100 rounded-lg">
                        <CreditCard className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="text-xl font-bold text-gray-900">
                          EMI ({selectedEMIMonths} {selectedEMIMonths === 1 ? 'Month' : 'Months'}):
                        </div>
                        <div className="text-2xl font-bold text-gray-900">
                          {formatCurrency(Math.round(product.price / selectedEMIMonths))}/month
                        </div>
                        <div className="text-sm text-gray-600">0% processing fee available</div>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowEMIDetails(true)}
                      className="inline-flex items-center gap-1 text-blue-500 hover:text-blue-600 transition-colors duration-200 font-medium text-base cursor-pointer"
                    >
                      Know More
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* EMI Details Modal/Overlay */}
                {showEMIDetails && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                      <div className="p-6">
                        {/* Header */}
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg">
                              <CreditCard className="h-6 w-6 text-blue-600" />
                            </div>
                            <div>
                              <h2 className="text-2xl font-bold text-gray-900">
                                EMI ({selectedEMIMonths} {selectedEMIMonths === 1 ? 'Month' : 'Months'}):
                              </h2>
                              <div className="text-3xl font-bold text-blue-600">
                                {formatCurrency(Math.round(product.price / selectedEMIMonths))}/month
                              </div>
                              <div className="text-sm text-gray-600">0% processing fee available</div>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setShowEMIDetails(false)}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            <Plus className="h-6 w-6 rotate-45" />
                          </Button>
                        </div>

                        {/* EMI Calculator Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mb-6">
                          {[
                            { months: 3, label: '3\nMonths' },
                            { months: 6, label: '6\nMonths' },
                            { months: 9, label: '9\nMonths' },
                            { months: 12, label: '12\nMonths' },
                            { months: 18, label: '18\nMonths' },
                            { months: 24, label: '24\nMonths' },
                            { months: 36, label: '36\nMonths' }
                          ].map((option) => {
                            const monthlyAmount = Math.round(product.price / option.months);
                            const isSelected = selectedEMIMonths === option.months;
                            return (
                              <div 
                                key={option.months}
                                onClick={() => setSelectedEMIMonths(option.months)}
                                className={`text-center p-4 rounded-lg border-2 transition-all duration-200 hover:shadow-lg cursor-pointer ${
                                  isSelected 
                                    ? 'bg-blue-600 text-white border-blue-600 shadow-lg transform scale-105' 
                                    : 'bg-white text-gray-900 border-gray-200 hover:border-blue-300'
                                }`}
                              >
                                <div className={`text-sm font-bold mb-2 whitespace-pre-line ${isSelected ? 'text-blue-100' : 'text-gray-700'}`}>
                                  {option.label}
                                </div>
                                <div className={`font-bold text-lg ${isSelected ? 'text-white' : 'text-gray-900'}`}>
                                  {formatCurrency(monthlyAmount)}
                                </div>
                                <div className={`text-xs mt-1 ${isSelected ? 'text-blue-100' : 'text-gray-500'}`}>
                                  per month
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        
                        {/* EMI Benefits */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                          <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                            <CheckCircle className="h-5 w-5 text-green-500" />
                            <span className="text-sm font-medium text-gray-700">0% Processing Fee</span>
                          </div>
                          <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                            <CheckCircle className="h-5 w-5 text-green-500" />
                            <span className="text-sm font-medium text-gray-700">Instant Approval</span>
                          </div>
                          <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                            <CheckCircle className="h-5 w-5 text-green-500" />
                            <span className="text-sm font-medium text-gray-700">Multiple Bank Options</span>
                          </div>
                        </div>
                        
                        {/* Bank Partners */}
                        <div className="border-t pt-6">
                          <h3 className="text-lg font-semibold text-gray-900 mb-3">EMI Partners:</h3>
                          <p className="text-gray-700 mb-4">
                            BRAC Bank, Dutch-Bangla Bank, Eastern Bank, City Bank, Prime Bank
                          </p>
                          <p className="text-sm text-gray-500">
                            * EMI facility subject to bank approval. Terms and conditions apply.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Key Features */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Key Features</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-sm text-gray-600">Premium Quality</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-sm text-gray-600">Fast Delivery</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-sm text-gray-600">2 Year Warranty</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-sm text-gray-600">Easy Returns</span>
                    </div>
                  </div>
                </div>

                {/* Color Selection */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Color</h3>
                  <div className="flex items-center gap-3">
                    {['black', 'white', 'blue'].map((color) => (
                      <button
                        key={color}
                        onClick={() => handleColorSelect(color)}
                        className={`w-8 h-8 rounded-full border-2 transition-all duration-200 ${
                          selectedColor === color ? 'ring-2 ring-blue-500 ring-offset-2' : 'border-gray-300'
                        }`}
                        style={{ backgroundColor: color === 'black' ? '#000' : color === 'white' ? '#fff' : '#3b82f6' }}
                      />
                    ))}
                  </div>
                </div>

                {/* Quantity */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Quantity</h3>
                  <div className="flex items-center border border-gray-300 rounded-md w-fit">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleQuantityChange(-1)}
                      disabled={quantity <= 1}
                      className="px-3 py-2 h-10"
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="px-4 py-2 text-lg font-medium min-w-[3rem] text-center">{quantity}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleQuantityChange(1)}
                      className="px-3 py-2 h-10"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Purchase Buttons */}
                <div className="space-y-3">
                  <Button
                    onClick={handleBuyNow}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg"
                    size="lg"
                  >
                    <Zap className="h-5 w-5 mr-2" />
                    Buy Now
                  </Button>
                  <Button
                    onClick={handleAddToCart}
                    variant="outline"
                    className="w-full border-2 border-orange-500 text-orange-600 hover:bg-orange-50 font-semibold py-3 px-6 rounded-lg transition-all duration-200"
                    size="lg"
                  >
                    <ShoppingCart className="h-5 w-5 mr-2" />
                    Add to Cart
                  </Button>
                </div>

                {/* Delivery & Services */}
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Delivery & Services</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-10 h-10 bg-green-100 rounded-full">
                        <Truck className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Free Delivery</p>
                        <p className="text-sm text-gray-600">Delivery within 2-3 business days</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-10 h-10 bg-blue-100 rounded-full">
                        <ShieldCheck className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">2 Year Warranty</p>
                        <p className="text-sm text-gray-600">Comprehensive manufacturer warranty</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-10 h-10 bg-purple-100 rounded-full">
                        <RotateCcw className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Easy Returns</p>
                        <p className="text-sm text-gray-600">30-day hassle-free returns</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-10 h-10 bg-yellow-100 rounded-full">
                        <CreditCard className="h-5 w-5 text-yellow-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Secure Payment</p>
                        <p className="text-sm text-gray-600">100% secure payment gateway</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Information Tabs */}
        <div className="mt-8 bg-white rounded-lg shadow-sm">
          <Tabs defaultValue="description" className="w-full">
            <TabsList className="grid w-full grid-cols-4 bg-gray-50 p-1 rounded-t-lg">
              <TabsTrigger value="description" className="text-sm font-medium">Description</TabsTrigger>
              <TabsTrigger value="specifications" className="text-sm font-medium">Specifications</TabsTrigger>
              <TabsTrigger value="reviews" className="text-sm font-medium">Reviews</TabsTrigger>
              <TabsTrigger value="support" className="text-sm font-medium">Support</TabsTrigger>
            </TabsList>
            
            <TabsContent value="description" className="p-6">
              <div className="prose max-w-none">
                <h3 className="text-lg font-semibold mb-4">Product Description</h3>
                <p className="text-gray-600 leading-relaxed mb-4">
                  {product.description || `Experience the premium quality and exceptional performance of the ${product.name}. This product combines cutting-edge technology with elegant design to deliver an unmatched user experience.`}
                </p>
                <h4 className="font-semibold mb-2">Key Features:</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li>Premium build quality with attention to detail</li>
                  <li>Advanced technology for optimal performance</li>
                  <li>User-friendly interface and easy operation</li>
                  <li>Energy-efficient design for cost savings</li>
                  <li>Comprehensive warranty and support</li>
                </ul>
              </div>
            </TabsContent>
            
            <TabsContent value="specifications" className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Technical Specifications</h3>
                  <dl className="space-y-3">
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <dt className="text-gray-600">Model</dt>
                      <dd className="font-medium">SE-{product.id}-{product.slug?.slice(0, 4).toUpperCase() || 'PROD'}</dd>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <dt className="text-gray-600">Brand</dt>
                      <dd className="font-medium">FOXYBD</dd>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <dt className="text-gray-600">Weight</dt>
                      <dd className="font-medium">2.5 kg</dd>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <dt className="text-gray-600">Dimensions</dt>
                      <dd className="font-medium">45 x 30 x 15 cm</dd>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <dt className="text-gray-600">Material</dt>
                      <dd className="font-medium">Premium Aluminum</dd>
                    </div>
                  </dl>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-4">Package Contents</h3>
                  <ul className="space-y-2 text-gray-600">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>{product.name} x1</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>User Manual x1</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Warranty Card x1</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Power Cable x1</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Accessories Kit x1</span>
                    </li>
                  </ul>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="reviews" className="p-6">
              <ProductReviews productId={product.id} />
            </TabsContent>
            
            <TabsContent value="support" className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Customer Support</h3>
                  <div className="space-y-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3 mb-2">
                        <MessageCircle className="h-5 w-5 text-blue-600" />
                        <span className="font-medium">Live Chat</span>
                      </div>
                      <p className="text-sm text-gray-600">Available 24/7 for instant support</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3 mb-2">
                        <Clock className="h-5 w-5 text-green-600" />
                        <span className="font-medium">Phone Support</span>
                      </div>
                      <p className="text-sm text-gray-600">Mon-Fri, 9AM-6PM: +880-123-456-789</p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-4">Warranty Information</h3>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <ShieldCheck className="h-5 w-5 text-green-600 mt-0.5" />
                      <div>
                        <p className="font-medium">2 Year Manufacturer Warranty</p>
                        <p className="text-sm text-gray-600">Covers manufacturing defects and hardware issues</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Gift className="h-5 w-5 text-purple-600 mt-0.5" />
                      <div>
                        <p className="font-medium">Extended Warranty Available</p>
                        <p className="text-sm text-gray-600">Purchase additional coverage for peace of mind</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
          <AuthPopup open={open} onOpenChange={setOpen} />
        </div>
      </div>
    </div>
  );
}