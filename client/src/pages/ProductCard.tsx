"use client";

import { Heart, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ProductWithImageUrls } from "@shared/schema";

interface ProductCardProps {
  product: ProductWithImageUrls;
  isInWishlist: boolean;
  onWishlistToggle: (product: ProductWithImageUrls) => void;
  onAddToCart: (product: ProductWithImageUrls) => void;
}

export default function ProductCard({
  product,
  isInWishlist,
  onWishlistToggle,
  onAddToCart,
}: ProductCardProps) {
  const calculateDiscount = (oldPrice: number, newPrice: number) =>
    Math.round(((oldPrice - newPrice) / oldPrice) * 100);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: "BDT",
    }).format(amount);

  return (
    <div className="bg-white group relative rounded-lg border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
      <Link href={`/products/${product.slug}`}>
        <div
          className="absolute inset-0 z-10 cursor-pointer"
          aria-hidden="true"
        ></div>
      </Link>

      <div className="relative">
        <img
          src={
            product.imageUrls?.[0] ||
            product.image ||
            "/placeholder-product.png"
          }
          alt={product.name}
          className="w-full h-40 md:h-48 object-contain p-4 transition-transform duration-300 group-hover:scale-105"
        />

        {/* Wishlist */}
        <button
          className={`absolute top-3 right-3 min-w-[44px] min-h-[44px] w-10 h-10 rounded-full shadow-lg border-2 flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-110 active:scale-95 z-20 ${
            isInWishlist
              ? "bg-red-500 border-red-500 text-white"
              : "bg-white border-gray-300 text-gray-600 hover:border-red-300 hover:text-red-500"
          }`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onWishlistToggle(product);
          }}
        >
          <Heart className={`h-4 w-4 ${isInWishlist ? "fill-current" : ""}`} />
        </button>

        {/* Discount */}
        {product.compareAtPrice && product.compareAtPrice > product.price && (
          <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            {calculateDiscount(product.compareAtPrice, product.price)}% OFF
          </div>
        )}

        {/* Add to Cart - Background Removed */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute bottom-3 right-3 min-w-[44px] min-h-[44px] hover:bg-gray-100 rounded-full z-20 transition-all duration-200 hover:scale-110"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onAddToCart(product);
          }}
        >
          <ShoppingCart className="h-4 w-4 text-gray-600" />
        </Button>
      </div>

      <div className="p-4 border-t border-gray-100">
        <h3 className="text-sm font-medium text-gray-900 line-clamp-2 h-10 mb-2">
          {product.name}
        </h3>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-base font-bold text-blue-700">
              {formatCurrency(product.price)}
            </span>
            {product.compareAtPrice &&
              product.compareAtPrice > product.price && (
                <span className="ml-2 text-sm line-through text-gray-500">
                  {formatCurrency(product.compareAtPrice)}
                </span>
              )}
          </div>
        </div>
      </div>
    </div>
  );
}
