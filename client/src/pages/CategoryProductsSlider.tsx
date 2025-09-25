"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import ProductCard from "./ProductCard";
import { ProductWithImageUrls } from "@shared/schema";

interface Category {
  id: string;
  name: string;
  slug: string;
}

export default function CategoryProductsSlider({
  handleWishlistToggle,
  handleAddToCart,
  wishlistItems,
}: {
  handleWishlistToggle:(product: ProductWithImageUrls) => void;
  handleAddToCart: (product: ProductWithImageUrls) => void;
  wishlistItems: Set<number>;
}) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<
    Record<string, ProductWithImageUrls[]>
  >({});

  const [indexes, setIndexes] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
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

  // Fetch categories
  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => setCategories([]));
  }, []);

  // Fetch products by category
  useEffect(() => {
    if (categories.length === 0) return;

    setLoading(true);
    const fetchPromises = categories.map((cat) =>
      fetch(`/api/products?categoryId=${cat.id}`)
        .then((res) => res.json())
        .then((data) => ({
          categoryId: cat.id,
          products: Array.isArray(data) ? data : [],
        }))
        .catch(() => ({
          categoryId: cat.id,
          products: [],
        }))
    );

    Promise.all(fetchPromises).then((results) => {
      const productsMap: Record<string, ProductWithImageUrls[]> = {};
      const indexesMap: Record<string, number> = {};

      results.forEach(({ categoryId, products }) => {
        productsMap[categoryId] = products;
        indexesMap[categoryId] = 0;
      });

      setProducts(productsMap);
      setIndexes(indexesMap);
      setLoading(false);
    });
  }, [categories]);

  const handleNext = (catId: string) => {
    const prodList = products[catId];
    if (!Array.isArray(prodList)) return;

    const totalPages = Math.ceil(prodList.length / visibleItems);
    setIndexes((prev) => ({
      ...prev,
      [catId]: (prev[catId] + 1) % totalPages,
    }));
  };

  const handlePrev = (catId: string) => {
    const prodList = products[catId];
    if (!Array.isArray(prodList)) return;

    const totalPages = Math.ceil(prodList.length / visibleItems);
    setIndexes((prev) => ({
      ...prev,
      [catId]: (prev[catId] - 1 + totalPages) % totalPages,
    }));
  };

  // Safe array access utility function
  const getSafeProducts = (catId: string): ProductWithImageUrls[] => {
    const prodList = products[catId];
    return Array.isArray(prodList) ? prodList : [];
  };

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

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">Loading...</div>
    );
  }

  return (
    <div className="space-y-12">
      {categories?.map((cat) => {
        const prodList = getSafeProducts(cat.id);
        const start = (indexes[cat.id] || 0) * visibleItems;
        const visible = prodList.slice(start, start + visibleItems);
        const hasNavigation = prodList.length > visibleItems;

        if (prodList.length === 0) {
          return null;
        }

        return (
          <section key={cat.id}>
            {/* Section Header */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                {cat.name}
              </h2>
              <Link
                href={`/categories/${cat.slug}`}
                className="text-sm font-medium text-blue-600 hover:underline transition-colors"
              >
                View All ({prodList.length})
              </Link>
            </div>

            {/* Slider */}
            <div className="relative">
              <div className={`grid gap-4 ${getGridColumnsClass()}`}>
                {visible.map((product) => (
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
              {hasNavigation && (
                <>
                  <button
                    onClick={() => handlePrev(cat.id)}
                    className="absolute top-1/2 -left-4 md:-left-5 -translate-y-1/2 bg-blue-500 hover:bg-blue-600 border-2 border-white shadow-xl rounded-full p-2 md:p-3 transition-all duration-200 hover:scale-110 z-30 min-w-[44px] min-h-[44px]"
                  >
                    <ChevronLeft className="h-5 w-5 text-white" />
                  </button>
                  <button
                    onClick={() => handleNext(cat.id)}
                    className="absolute top-1/2 -right-4 md:-right-5 -translate-y-1/2 bg-blue-500 hover:bg-blue-600 border-2 border-white shadow-xl rounded-full p-2 md:p-3 transition-all duration-200 hover:scale-110 z-30 min-w-[44px] min-h-[44px]"
                  >
                    <ChevronRight className="h-5 w-5 text-white" />
                  </button>
                </>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
