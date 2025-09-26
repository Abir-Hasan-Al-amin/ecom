import { HeroBannerSlider } from "@/components/HeroBannerSlider";
import ResponsiveProductGrid from "@/components/ResponsiveProductGrid";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/contexts/cart-context";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/utils";
import airConditionerIcon from "@assets/air-conditioner_1751233865728.png";
import { Category, ProductWithImageUrls } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";
import {
  Badge,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  Heart,
  ShieldCheck,
  ShoppingCart,
  Star,
  StarHalf,
  Truck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import AuthPopup from "./auth-page-popup";
import CategoryProductsSlider from "./CategoryProductsSlider";
import ProductCard from "./ProductCard"; // Import your ProductCard component

// Category skeleton component
export function CategorySkeleton() {
  return (
    <div className="group">
      <div className="aspect-w-1 aspect-h-1 rounded-lg overflow-hidden bg-white shadow-sm">
        <Skeleton className="h-48 w-full" />
      </div>
      <Skeleton className="mt-4 h-4 w-24 mx-auto" />
    </div>
  );
}

// Product skeleton component
function ProductSkeleton() {
  return (
    <div className="group relative bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-all">
      <div className="aspect-w-4 aspect-h-3 sm:aspect-none bg-gray-100 group-hover:opacity-75">
        <Skeleton className="w-full h-32 md:h-60" />
      </div>
      <div className="p-2 md:p-4">
        <Skeleton className="h-4 md:h-5 w-4/5 mb-1 md:mb-2" />
        <Skeleton className="h-3 md:h-4 w-1/3 mb-1 md:mb-2" />
        <Skeleton className="h-3 md:h-4 w-2/3 mb-2 md:mb-3" />
        <div className="flex justify-between items-center">
          <Skeleton className="h-5 md:h-6 w-12 md:w-16" />
          <Skeleton className="h-6 w-6 md:h-8 md:w-8 rounded-full" />
        </div>
      </div>
    </div>
  );
}

// Slider Component for Featured and Sales Sections
function ProductsSlider({
  title,
  products,
  viewAllLink,
  wishlistItems,
  handleWishlistToggle,
  handleAddToCart,
}: {
  title: string;
  products: ProductWithImageUrls[];
  viewAllLink: string;
  wishlistItems: Set<number>;
  handleWishlistToggle: (product: ProductWithImageUrls) => void;
  handleAddToCart: (product: ProductWithImageUrls) => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleItems, setVisibleItems] = useState(4);

  useEffect(() => {
    const updateVisibleItems = () => {
      const width = window.innerWidth;
      if (width < 640) {
        setVisibleItems(2);
      } else if (width < 768) {
        setVisibleItems(3);
      } else {
        setVisibleItems(4);
      }
    };

    updateVisibleItems();
    window.addEventListener("resize", updateVisibleItems);
    return () => window.removeEventListener("resize", updateVisibleItems);
  }, []);

  const totalPages = Math.ceil(products.length / visibleItems);
  const canGoNext = currentIndex < totalPages - 1;
  const canGoPrev = currentIndex > 0;

  const handleNext = () => {
    if (canGoNext) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (canGoPrev) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const startIndex = currentIndex * visibleItems;
  const visibleProducts = products.slice(startIndex, startIndex + visibleItems);

  if (!products.length) return null;

  // Get grid columns class based on visible items
  const getGridColumnsClass = () => {
    switch (visibleItems) {
      case 2:
        return "grid-cols-2";
      case 3:
        return "grid-cols-3";
      case 4:
        return "grid-cols-4";
      default:
        return "grid-cols-4";
    }
  };

  return (
    <section className="py-6 sm:py-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="pickaboo-section-title text-lg sm:text-xl">{title}</h2>
        <Button variant="outline" size="sm" asChild>
          <Link href={viewAllLink}>View All ({products.length})</Link>
        </Button>
      </div>

      <div className="relative">
        <div className={`grid gap-3 sm:gap-4 ${getGridColumnsClass()}`}>
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isInWishlist={wishlistItems.has(product.id)}
              onWishlistToggle={handleWishlistToggle}
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>

        {/* Navigation Buttons */}
        {totalPages > 1 && (
          <>
            <button
              onClick={handlePrev}
              disabled={!canGoPrev}
              className={`absolute top-1/2 -left-4 md:-left-5 -translate-y-1/2 bg-blue-500 border-2 border-white shadow-xl rounded-full p-2 md:p-3 transition-all duration-200 z-30 min-w-[44px] min-h-[44px] ${
                canGoPrev
                  ? "hover:bg-blue-600 hover:scale-110 cursor-pointer"
                  : "opacity-50 cursor-not-allowed"
              }`}
            >
              <ChevronLeft className="h-5 w-5 text-white" />
            </button>
            <button
              onClick={handleNext}
              disabled={!canGoNext}
              className={`absolute top-1/2 -right-4 md:-right-5 -translate-y-1/2 bg-blue-500 border-2 border-white shadow-xl rounded-full p-2 md:p-3 transition-all duration-200 z-30 min-w-[44px] min-h-[44px] ${
                canGoNext
                  ? "hover:bg-blue-600 hover:scale-110 cursor-pointer"
                  : "opacity-50 cursor-not-allowed"
              }`}
            >
              <ChevronRight className="h-5 w-5 text-white" />
            </button>
          </>
        )}
      </div>
    </section>
  );
}

export default function HomePage() {
  const [open, setOpen] = useState(false);
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { toast } = useToast();
  const [wishlistItems, setWishlistItems] = useState<Set<number>>(new Set());

  // Fetch featured products
  const { data: featuredProducts, isLoading: isLoadingProducts } = useQuery<
    ProductWithImageUrls[]
  >({
    queryKey: ["/api/products", { featured: true }],
    queryFn: async () => {
      const res = await fetch("/api/products?featured=true");
      if (!res.ok) {
        throw new Error("Failed to fetch products");
      }
      return res.json();
    },
    cacheTime: 0,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  // Fetch categories
  const { data: categories, isLoading: isLoadingCategories } = useQuery<
    Category[]
  >({
    queryKey: ["/api/categories"],
    queryFn: async () => {
      const res = await fetch("/api/categories");
      if (!res.ok) {
        throw new Error("Failed to fetch categories");
      }
      return res.json();
    },
    cacheTime: 0,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  // Also fetch products on sale
  const { data: saleProducts } = useQuery<ProductWithImageUrls[]>({
    queryKey: ["/api/products", { sale: true }],
    queryFn: async () => {
      const res = await fetch("/api/products?sale=true");
      if (!res.ok) {
        throw new Error("Failed to fetch sale products");
      }
      return res.json();
    },
    cacheTime: 0,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  // Load wishlist status for all products
  useEffect(() => {
    if (user && (featuredProducts || saleProducts)) {
      const allProducts = [
        ...(featuredProducts || []),
        ...(saleProducts || []),
      ];
      allProducts.forEach((product) => {
        fetch(`/api/wishlist/check?productId=${product.id}`, {
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        })
          .then((res) => {
            if (!res.ok) {
              console.warn(
                `Wishlist check failed for product ${product.id}: ${res.status}`
              );
              return null;
            }
            return res.json();
          })
          .then((data) => {
            if (data && data.inWishlist) {
              setWishlistItems(
                (prev) => new Set([...Array.from(prev), product.id])
              );
            }
          })
          .catch((error) => {
            console.warn(
              `Wishlist check error for product ${product.id}:`,
              error
            );
          });
      });
    }
  }, [user, featuredProducts, saleProducts]);

  const handleAddToCart = (product: ProductWithImageUrls) => {
    if (!user) {
      setOpen(true);
    } else {
      addToCart({ productId: product.id, quantity: 1 });
    }
  };

  const handleWishlistToggle = async (product: ProductWithImageUrls) => {
    if (!user) {
      setOpen(true);
      toast({
        title: "Login Required",
        description: "Please login to add items to your wishlist.",
        variant: "destructive",
      });
      return;
    }

    const isInWishlist = wishlistItems.has(product.id);
    const newState = !isInWishlist;

    // Optimistic update
    setWishlistItems((prev) => {
      const newSet = new Set(prev);
      if (newState) {
        newSet.add(product.id);
      } else {
        newSet.delete(product.id);
      }
      return newSet;
    });

    toast({
      title: newState ? "Added to Wishlist" : "Removed from Wishlist",
      description: `${product.name} has been ${
        newState ? "added to" : "removed from"
      } your wishlist.`,
      className: "border-red-200 bg-red-50",
    });

    try {
      const endpoint = newState ? "/api/wishlist/add" : "/api/wishlist/remove";
      await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ productId: product.id }),
      });
    } catch (error) {
      console.error("Wishlist error:", error);
      // Revert on error
      setWishlistItems((prev) => {
        const newSet = new Set(prev);
        if (isInWishlist) {
          newSet.add(product.id);
        } else {
          newSet.delete(product.id);
        }
        return newSet;
      });
    }
  };

  console.log("whats going on", categories);

  return (
    <div>
      {/* Hero Banner Slider */}
      <HeroBannerSlider />

      {/* Service benefits - iPhone optimized */}
      <section className="py-4 sm:py-6 border-b mx-2 sm:mx-0">
        <div className="grid grid-cols-2 min-[360px]:grid-cols-3 min-[375px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 sm:gap-4 max-w-screen-xl mx-auto overflow-x-hidden">
          <div className="flex items-center justify-center text-center bg-white p-3 rounded-lg shadow-sm min-h-[80px] sm:min-h-[90px]">
            <div>
              <Truck className="h-8 w-8 sm:h-10 sm:w-10 text-blue-600 mx-auto mb-2" />
              <p className="text-xs sm:text-sm font-medium leading-tight">
                3 Hours Delivery
              </p>
            </div>
          </div>
          <div className="flex items-center justify-center text-center bg-white p-3 rounded-lg shadow-sm min-h-[80px] sm:min-h-[90px]">
            <div>
              <CreditCard className="h-8 w-8 sm:h-10 sm:w-10 text-red-500 mx-auto mb-2" />
              <p className="text-xs sm:text-sm font-medium leading-tight">
                0% EMI Facility
              </p>
            </div>
          </div>
          <div className="flex items-center justify-center text-center bg-white p-3 rounded-lg shadow-sm min-h-[80px] sm:min-h-[90px]">
            <div>
              <Badge className="h-8 w-8 sm:h-10 sm:w-10 text-purple-600 mx-auto mb-2" />
              <p className="text-xs sm:text-sm font-medium leading-tight">
                Up to 50% Discount
              </p>
            </div>
          </div>
          <div className="flex items-center justify-center text-center bg-white p-3 rounded-lg shadow-sm min-h-[80px] sm:min-h-[90px]">
            <div>
              <ShieldCheck className="h-8 w-8 sm:h-10 sm:w-10 text-green-600 mx-auto mb-2" />
              <p className="text-xs sm:text-sm font-medium leading-tight">
                Best Price Guarantee
              </p>
            </div>
          </div>
          <div className="flex items-center justify-center text-center bg-white p-3 rounded-lg shadow-sm min-h-[80px] sm:min-h-[90px] col-span-2 sm:col-span-1">
            <div>
              <Star className="h-8 w-8 sm:h-10 sm:w-10 text-yellow-500 mx-auto mb-2 fill-current" />
              <p className="text-xs sm:text-sm font-medium leading-tight">
                100% Genuine Products
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories section - iPhone optimized */}
      <section className="py-6 sm:py-8 mx-2 sm:mx-0">
        <h2 className="pickaboo-section-title text-lg sm:text-xl mb-4">
          Top Categories
        </h2>
        <div className="grid grid-cols-2 min-[360px]:grid-cols-2 min-[375px]:grid-cols-3 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4 max-w-screen-xl mx-auto overflow-x-hidden">
          {isLoadingCategories
            ? Array(6)
                .fill(0)
                .map((_, index) => <CategorySkeleton key={index} />)
            : categories?.map((category) => (
                <Link key={category.id} href={`/categories/${category.slug}`}>
                  <div className="pickaboo-card group bg-white p-4 flex flex-col items-center justify-center cursor-pointer min-h-[120px] touch-manipulation">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center bg-blue-50 rounded-full p-2 sm:p-3 mb-2 sm:mb-3">
                      {category.name === "Air Conditioners" ? (
                        <img
                          src={airConditionerIcon}
                          alt={category.name}
                          className="w-10 h-10 sm:w-12 sm:h-12 object-contain"
                        />
                      ) : (
                        <img
                          src={
                            category.image ||
                            "https://cdn.pixabay.com/photo/2017/03/25/23/32/air-conditioning-2174174_1280.jpg"
                          }
                          alt={category.name}
                          className="w-10 h-10 sm:w-12 sm:h-12 object-cover rounded-lg"
                          onError={(e) => {
                            e.currentTarget.src =
                              "https://cdn.pixabay.com/photo/2017/03/25/23/32/air-conditioning-2174174_1280.jpg";
                          }}
                        />
                      )}
                    </div>
                    <h3 className="text-xs sm:text-sm text-center font-medium leading-tight px-1">
                      {category.name}
                    </h3>
                  </div>
                </Link>
              ))}
        </div>
      </section>

      {/* Flash Sale Slider */}
      {saleProducts && saleProducts.length > 0 && (
        <ProductsSlider
          title="Flash Sale"
          products={saleProducts}
          viewAllLink="/products?sale=true"
          wishlistItems={wishlistItems}
          handleWishlistToggle={handleWishlistToggle}
          handleAddToCart={handleAddToCart}
        />
      )}

      {/* Featured Products Slider */}
      {featuredProducts && featuredProducts.length > 0 && (
        <ProductsSlider
          title="Featured Products"
          products={featuredProducts}
          viewAllLink="/products?featured=true"
          wishlistItems={wishlistItems}
          handleWishlistToggle={handleWishlistToggle}
          handleAddToCart={handleAddToCart}
        />
      )}

      <CategoryProductsSlider
        handleWishlistToggle={handleWishlistToggle}
        handleAddToCart={handleAddToCart}
        wishlistItems={wishlistItems}
      />
      <AuthPopup open={open} onOpenChange={setOpen} />
    </div>
  );
}


// import { HeroBannerSlider } from "@/components/HeroBannerSlider";
// import ResponsiveProductGrid from "@/components/ResponsiveProductGrid";
// import { Button } from "@/components/ui/button";
// import { Skeleton } from "@/components/ui/skeleton";
// import { useCart } from "@/contexts/cart-context";
// import { useAuth } from "@/hooks/use-auth";
// import { useToast } from "@/hooks/use-toast";
// import { formatCurrency } from "@/lib/utils";
// import airConditionerIcon from "@assets/air-conditioner_1751233865728.png";
// import { Category, ProductWithImageUrls } from "@shared/schema";
// import { useQuery } from "@tanstack/react-query";
// import {
//   Badge,
//   CreditCard,
//   Heart,
//   ShieldCheck,
//   ShoppingCart,
//   Star,
//   StarHalf,
//   Truck,
// } from "lucide-react";
// import { useEffect, useState } from "react";
// import { Link } from "wouter";
// import AuthPopup from "./auth-page-popup";
// import CategoryProductsSlider from "./CategoryProductsSlider";

// // Category skeleton component
// export function CategorySkeleton() {
//   return (
//     <div className="group">
//       <div className="aspect-w-1 aspect-h-1 rounded-lg overflow-hidden bg-white shadow-sm">
//         <Skeleton className="h-48 w-full" />
//       </div>
//       <Skeleton className="mt-4 h-4 w-24 mx-auto" />
//     </div>
//   );
// }

// // Product skeleton component
// function ProductSkeleton() {
//   return (
//     <div className="group relative bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-all">
//       <div className="aspect-w-4 aspect-h-3 sm:aspect-none bg-gray-100 group-hover:opacity-75">
//         <Skeleton className="w-full h-32 md:h-60" />
//       </div>
//       <div className="p-2 md:p-4">
//         <Skeleton className="h-4 md:h-5 w-4/5 mb-1 md:mb-2" />
//         <Skeleton className="h-3 md:h-4 w-1/3 mb-1 md:mb-2" />
//         <Skeleton className="h-3 md:h-4 w-2/3 mb-2 md:mb-3" />
//         <div className="flex justify-between items-center">
//           <Skeleton className="h-5 md:h-6 w-12 md:w-16" />
//           <Skeleton className="h-6 w-6 md:h-8 md:w-8 rounded-full" />
//         </div>
//       </div>
//     </div>
//   );
// }

// export default function HomePage() {
//   const [open, setOpen] = useState(false);
//   const { addToCart } = useCart();
//   const { user } = useAuth();
//   const { toast } = useToast();
//   const [wishlistItems, setWishlistItems] = useState<Set<number>>(new Set());

//   // Fetch featured products
//   const { data: featuredProducts, isLoading: isLoadingProducts } = useQuery<
//     ProductWithImageUrls[]
//   >({
//     queryKey: ["/api/products", { featured: true }],
//     queryFn: async () => {
//       const res = await fetch("/api/products?featured=true");
//       if (!res.ok) {
//         throw new Error("Failed to fetch products");
//       }
//       return res.json();
//     },
//     cacheTime: 0,
//     staleTime: 0,
//     refetchOnWindowFocus: true,
//   });

//   // Fetch categories
//   const { data: categories, isLoading: isLoadingCategories } = useQuery<
//     Category[]
//   >({
//     queryKey: ["/api/categories"],
//     queryFn: async () => {
//       const res = await fetch("/api/categories");
//       if (!res.ok) {
//         throw new Error("Failed to fetch categories");
//       }
//       return res.json();
//     },
//     cacheTime: 0,
//     staleTime: 0,
//     refetchOnWindowFocus: true,
//   });

//   // Also fetch products on sale
//   const { data: saleProducts } = useQuery<ProductWithImageUrls[]>({
//     queryKey: ["/api/products", { sale: true }],
//     queryFn: async () => {
//       const res = await fetch("/api/products?sale=true");
//       if (!res.ok) {
//         throw new Error("Failed to fetch sale products");
//       }
//       return res.json();
//     },
//     cacheTime: 0,
//     staleTime: 0,
//     refetchOnWindowFocus: true,
//   });

//   // Load wishlist status for all products
//   useEffect(() => {
//     if (user && (featuredProducts || saleProducts)) {
//       const allProducts = [
//         ...(featuredProducts || []),
//         ...(saleProducts || []),
//       ];
//       allProducts.forEach((product) => {
//         fetch(`/api/wishlist/check?productId=${product.id}`, {
//           credentials: "include",
//           headers: {
//             "Content-Type": "application/json",
//           },
//         })
//           .then((res) => {
//             if (!res.ok) {
//               console.warn(
//                 `Wishlist check failed for product ${product.id}: ${res.status}`
//               );
//               return null;
//             }
//             return res.json();
//           })
//           .then((data) => {
//             if (data && data.inWishlist) {
//               setWishlistItems(
//                 (prev) => new Set([...Array.from(prev), product.id])
//               );
//             }
//           })
//           .catch((error) => {
//             console.warn(
//               `Wishlist check error for product ${product.id}:`,
//               error
//             );
//           });
//       });
//     }
//   }, [user, featuredProducts, saleProducts]);

//   const handleAddToCart = (product: ProductWithImageUrls) => {
//     if (!user) {
//       setOpen(true);
//     } else {
//       addToCart({ productId: product.id, quantity: 1 });
//     }
//   };

//   const handleWishlistToggle = async (product: ProductWithImageUrls) => {
//     if (!user) {
//       setOpen(true);
//       toast({
//         title: "Login Required",
//         description: "Please login to add items to your wishlist.",
//         variant: "destructive",
//       });
//       return;
//     }

//     const isInWishlist = wishlistItems.has(product.id);
//     const newState = !isInWishlist;

//     // Optimistic update
//     setWishlistItems((prev) => {
//       const newSet = new Set(prev);
//       if (newState) {
//         newSet.add(product.id);
//       } else {
//         newSet.delete(product.id);
//       }
//       return newSet;
//     });

//     toast({
//       title: newState ? "Added to Wishlist" : "Removed from Wishlist",
//       description: `${product.name} has been ${
//         newState ? "added to" : "removed from"
//       } your wishlist.`,
//       className: "border-red-200 bg-red-50",
//     });

//     try {
//       const endpoint = newState ? "/api/wishlist/add" : "/api/wishlist/remove";
//       await fetch(endpoint, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         credentials: "include",
//         body: JSON.stringify({ productId: product.id }),
//       });
//     } catch (error) {
//       console.error("Wishlist error:", error);
//       // Revert on error
//       setWishlistItems((prev) => {
//         const newSet = new Set(prev);
//         if (isInWishlist) {
//           newSet.add(product.id);
//         } else {
//           newSet.delete(product.id);
//         }
//         return newSet;
//       });
//     }
//   };

//   // Render star ratings
//   const renderRating = (rating: number) => {
//     const fullStars = Math.floor(rating);
//     const hasHalfStar = rating % 1 >= 0.5;
//     const stars = [];

//     for (let i = 0; i < fullStars; i++) {
//       stars.push(
//         <Star
//           key={`star-${i}`}
//           className="text-yellow-400 h-4 w-4 fill-current"
//         />
//       );
//     }

//     if (hasHalfStar) {
//       stars.push(
//         <StarHalf
//           key="half-star"
//           className="text-yellow-400 h-4 w-4 fill-current"
//         />
//       );
//     }

//     return stars;
//   };

//   // Calculate discount percentage
//   const calculateDiscount = (original: number, discounted: number): number => {
//     if (!original || !discounted || original <= discounted) return 0;
//     return Math.round(((original - discounted) / original) * 100);
//   };
//   console.log("whats going on", categories);

//   return (
//     <div>
//       {/* Hero Banner Slider */}
//       <HeroBannerSlider />

//       {/* Service benefits - iPhone optimized */}
//       <section className="py-4 sm:py-6 border-b mx-2 sm:mx-0">
//         <div className="grid grid-cols-2 min-[360px]:grid-cols-3 min-[375px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 sm:gap-4 max-w-screen-xl mx-auto overflow-x-hidden">
//           <div className="flex items-center justify-center text-center bg-white p-3 rounded-lg shadow-sm min-h-[80px] sm:min-h-[90px]">
//             <div>
//               <Truck className="h-8 w-8 sm:h-10 sm:w-10 text-blue-600 mx-auto mb-2" />
//               <p className="text-xs sm:text-sm font-medium leading-tight">
//                 3 Hours Delivery
//               </p>
//             </div>
//           </div>
//           <div className="flex items-center justify-center text-center bg-white p-3 rounded-lg shadow-sm min-h-[80px] sm:min-h-[90px]">
//             <div>
//               <CreditCard className="h-8 w-8 sm:h-10 sm:w-10 text-red-500 mx-auto mb-2" />
//               <p className="text-xs sm:text-sm font-medium leading-tight">
//                 0% EMI Facility
//               </p>
//             </div>
//           </div>
//           <div className="flex items-center justify-center text-center bg-white p-3 rounded-lg shadow-sm min-h-[80px] sm:min-h-[90px]">
//             <div>
//               <Badge className="h-8 w-8 sm:h-10 sm:w-10 text-purple-600 mx-auto mb-2" />
//               <p className="text-xs sm:text-sm font-medium leading-tight">
//                 Up to 50% Discount
//               </p>
//             </div>
//           </div>
//           <div className="flex items-center justify-center text-center bg-white p-3 rounded-lg shadow-sm min-h-[80px] sm:min-h-[90px]">
//             <div>
//               <ShieldCheck className="h-8 w-8 sm:h-10 sm:w-10 text-green-600 mx-auto mb-2" />
//               <p className="text-xs sm:text-sm font-medium leading-tight">
//                 Best Price Guarantee
//               </p>
//             </div>
//           </div>
//           <div className="flex items-center justify-center text-center bg-white p-3 rounded-lg shadow-sm min-h-[80px] sm:min-h-[90px] col-span-2 sm:col-span-1">
//             <div>
//               <Star className="h-8 w-8 sm:h-10 sm:w-10 text-yellow-500 mx-auto mb-2 fill-current" />
//               <p className="text-xs sm:text-sm font-medium leading-tight">
//                 100% Genuine Products
//               </p>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Categories section - iPhone optimized */}
//       <section className="py-6 sm:py-8 mx-2 sm:mx-0">
//         <h2 className="pickaboo-section-title text-lg sm:text-xl mb-4">
//           Top Categories
//         </h2>
//         <div className="grid grid-cols-2 min-[360px]:grid-cols-2 min-[375px]:grid-cols-3 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4 max-w-screen-xl mx-auto overflow-x-hidden">
//           {isLoadingCategories
//             ? Array(6)
//                 .fill(0)
//                 .map((_, index) => <CategorySkeleton key={index} />)
//             : categories?.map((category) => (
//                 <Link key={category.id} href={`/categories/${category.slug}`}>
//                   <div className="pickaboo-card group bg-white p-4 flex flex-col items-center justify-center cursor-pointer min-h-[120px] touch-manipulation">
//                     <div className="w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center bg-blue-50 rounded-full p-2 sm:p-3 mb-2 sm:mb-3">
//                       {category.name === "Air Conditioners" ? (
//                         <img
//                           src={airConditionerIcon}
//                           alt={category.name}
//                           className="w-10 h-10 sm:w-12 sm:h-12 object-contain"
//                         />
//                       ) : (
//                         <img
//                           src={
//                             category.image ||
//                             "https://cdn.pixabay.com/photo/2017/03/25/23/32/air-conditioning-2174174_1280.jpg"
//                           }
//                           alt={category.name}
//                           className="w-10 h-10 sm:w-12 sm:h-12 object-cover rounded-lg"
//                           onError={(e) => {
//                             e.currentTarget.src =
//                               "https://cdn.pixabay.com/photo/2017/03/25/23/32/air-conditioning-2174174_1280.jpg";
//                           }}
//                         />
//                       )}
//                     </div>
//                     <h3 className="text-xs sm:text-sm text-center font-medium leading-tight px-1">
//                       {category.name}
//                     </h3>
//                   </div>
//                 </Link>
//               ))}
//         </div>
//       </section>

//       {/* Flash sale - iPhone optimized */}
//       <section className="py-6 sm:py-8 bg-white rounded-md mx-2 sm:mx-0">
//         <div className="flex items-center justify-between mb-4">
//           <div className="flex items-center">
//             <Badge className="h-4 w-4 sm:h-5 sm:w-5 text-red-500 mr-2" />
//             <h2 className="text-lg sm:text-xl font-bold">Flash Sale</h2>
//           </div>
//           <Button
//             variant="outline"
//             size="sm"
//             className="min-h-[44px] px-4"
//             asChild
//           >
//             <Link href="/products?sale=true">View All</Link>
//           </Button>
//         </div>

//         <ResponsiveProductGrid>
//           {saleProducts?.slice(0, 4).map((product) => (
//             <div
//               key={product.id}
//               className="pickaboo-card bg-white group relative"
//             >
//               <Link href={`/products/${product.slug}`}>
//                 <div className="absolute inset-0 z-10" aria-hidden="true"></div>
//               </Link>

//               <div className="relative">
//                 <img
//                   src={
//                     product.imageUrls?.[0] ||
//                     product.image ||
//                     "/placeholder-product.png"
//                   }
//                   alt={product.name}
//                   className="w-full h-32 md:h-40 object-contain p-2 md:p-4 group-hover:scale-105"
//                 />

//                 {/* Heart Wishlist Button - Mobile optimized */}
//                 <button
//                   className={`absolute top-3 right-3 min-w-[44px] min-h-[44px] w-10 h-10 rounded-full shadow-lg border-2 flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-110 active:scale-95 z-20 ${
//                     wishlistItems.has(product.id)
//                       ? "bg-red-500 border-red-500 text-white"
//                       : "bg-white border-gray-300 text-gray-600 hover:border-red-300 hover:text-red-500"
//                   }`}
//                   onClick={(e) => {
//                     e.preventDefault();
//                     e.stopPropagation();
//                     handleWishlistToggle(product);
//                   }}
//                 >
//                   <Heart
//                     className={`h-3 w-3 md:h-5 md:w-5 ${
//                       wishlistItems.has(product.id) ? "fill-current" : ""
//                     }`}
//                   />
//                 </button>

//                 {product.compareAtPrice && (
//                   <div className="absolute top-1 left-1 md:top-2 md:left-2 bg-red-500 text-white text-xs font-bold px-1 md:px-2 py-0.5 md:py-1 rounded">
//                     {calculateDiscount(product.compareAtPrice, product.price)}%
//                     OFF
//                   </div>
//                 )}
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   className="absolute bottom-2 right-2 min-w-[44px] min-h-[44px] bg-blue-50 hover:bg-blue-100 rounded-full z-20 touch-target transition-all duration-200 hover:scale-110"
//                   onClick={(e) => {
//                     e.preventDefault();
//                     e.stopPropagation();
//                     handleAddToCart(product);
//                   }}
//                 >
//                   <ShoppingCart className="h-4 w-4 text-blue-700" />
//                 </Button>
//               </div>

//               <div className="p-2 md:p-3 border-t">
//                 <h3 className="text-xs md:text-sm font-medium text-gray-900 line-clamp-2 h-8 md:h-10">
//                   {product.name}
//                 </h3>

//                 <div className="mt-1 md:mt-2">
//                   <span className="pickaboo-price text-sm md:text-base">
//                     {formatCurrency(product.price)}
//                   </span>
//                   {product.compareAtPrice && (
//                     <span className="ml-1 md:ml-2 text-xs md:text-sm line-through text-gray-500">
//                       {formatCurrency(product.compareAtPrice)}
//                     </span>
//                   )}
//                 </div>
//               </div>
//             </div>
//           ))}
//         </ResponsiveProductGrid>
//       </section>

//       {/* Featured Products section - Pickaboo style */}
//       <section className="py-8">
//         <div className="flex items-center justify-between mb-4">
//           <h2 className="pickaboo-section-title">Featured Products</h2>
//           <Button variant="outline" size="sm" asChild>
//             <Link href="/products?featured=true">View All</Link>
//           </Button>
//         </div>

//         <div className="grid grid-cols-2 min-[360px]:grid-cols-2 min-[375px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-4 max-w-screen-xl mx-auto overflow-x-hidden">
//           {isLoadingProducts
//             ? Array(8)
//                 .fill(0)
//                 .map((_, index) => <ProductSkeleton key={index} />)
//             : featuredProducts?.map((product) => (
//                 <div
//                   key={product.id}
//                   className="pickaboo-card bg-white group relative"
//                 >
//                   <Link href={`/products/${product.slug}`}>
//                     <div
//                       className="absolute inset-0 z-10"
//                       aria-hidden="true"
//                     ></div>
//                   </Link>

//                   <div className="relative">
//                     <img
//                       src={
//                         product.imageUrls?.[0] ||
//                         product.image ||
//                         "/placeholder-product.png"
//                       }
//                       alt={product.name}
//                       className="w-full h-32 md:h-40 object-contain p-2 md:p-4"
//                     />

//                     {/* Heart Wishlist Button */}
//                     <button
//                       className={`absolute top-3 right-3 min-w-[44px] min-h-[44px] w-10 h-10 rounded-full shadow-lg border-2 flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-110 active:scale-95 z-20 ${
//                         wishlistItems.has(product.id)
//                           ? "bg-red-500 border-red-500 text-white"
//                           : "bg-white border-gray-300 text-gray-600 hover:border-red-300 hover:text-red-500"
//                       }`}
//                       onClick={(e) => {
//                         e.preventDefault();
//                         e.stopPropagation();
//                         handleWishlistToggle(product);
//                       }}
//                     >
//                       <Heart
//                         className={`h-3 w-3 md:h-5 md:w-5 ${
//                           wishlistItems.has(product.id) ? "fill-current" : ""
//                         }`}
//                       />
//                     </button>

//                     {product.isNew && (
//                       <div className="absolute top-1 left-1 md:top-2 md:left-2 bg-blue-500 text-white text-xs font-bold px-1 md:px-2 py-0.5 md:py-1 rounded">
//                         NEW
//                       </div>
//                     )}

//                     <Button
//                       variant="ghost"
//                       size="icon"
//                       className="absolute bottom-0 right-1 md:right-2 bg-blue-50 hover:bg-blue-100 rounded-full p-1 md:p-2 z-20"
//                       onClick={(e) => {
//                         e.preventDefault();
//                         e.stopPropagation();
//                         handleAddToCart(product);
//                       }}
//                     >
//                       <ShoppingCart className="h-3 w-3 md:h-4 md:w-4 text-blue-700" />
//                     </Button>
//                   </div>

//                   <div className="p-2 md:p-3 border-t">
//                     <h3 className="text-xs md:text-sm font-medium text-gray-900 line-clamp-2 h-8 md:h-10">
//                       {product.name}
//                     </h3>

//                     {/* Rating */}
//                     <div className="flex items-center mt-1">
//                       <div className="flex">
//                         {renderRating(Number(product.rating) || 0)}
//                       </div>
//                       <span className="ml-1 text-xs text-gray-500">
//                         ({product.reviewCount})
//                       </span>
//                     </div>

//                     <div className="mt-1 md:mt-2">
//                       <span className="pickaboo-price text-sm md:text-base">
//                         {formatCurrency(product.price)}
//                       </span>
//                       {product.compareAtPrice && (
//                         <span className="ml-1 md:ml-2 text-xs md:text-sm line-through text-gray-500">
//                           {formatCurrency(product.compareAtPrice)}
//                         </span>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               ))}
//         </div>
//       </section>
//       <CategoryProductsSlider
//         handleWishlistToggle={handleWishlistToggle}
//         handleAddToCart={handleAddToCart}
//         wishlistItems={wishlistItems}
//       />
//       <AuthPopup open={open} onOpenChange={setOpen} />
//     </div>
//   );
// }
