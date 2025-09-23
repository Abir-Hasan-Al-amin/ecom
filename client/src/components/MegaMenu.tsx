import { useState } from "react";
import { Link } from "wouter";
import { ChevronRight, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { Category } from "@shared/schema";
import { categoryBrands } from "@shared/brands";
import {
  Phone,
  Laptop,
  Headphones,
  Home,
  Monitor,
  Camera,
  Watch,
  Tv,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import airConditionerIcon from "@assets/air-conditioner_1751233865728.png";

// Map category slugs to icons
const categoryIcons: Record<string, JSX.Element> = {
  "air-conditioners": (
    <img
      src={airConditionerIcon}
      alt="Air Conditioners"
      className="h-5 w-5 mr-3 object-contain"
    />
  ),
  smartphones: <Phone className="h-5 w-5 mr-3 text-blue-600" />,
  laptops: <Laptop className="h-5 w-5 mr-3 text-blue-600" />,
  audio: <Headphones className="h-5 w-5 mr-3 text-blue-600" />,
  "smart-home": <Home className="h-5 w-5 mr-3 text-blue-600" />,
  monitors: <Monitor className="h-5 w-5 mr-3 text-blue-600" />,
  cameras: <Camera className="h-5 w-5 mr-3 text-blue-600" />,
  wearables: <Watch className="h-5 w-5 mr-3 text-blue-600" />,
  televisions: <Tv className="h-5 w-5 mr-3 text-blue-600" />,
};

// Get icon for a category
const getCategoryIcon = (slug: string) => {
  return (
    categoryIcons[slug] || <Monitor className="h-5 w-5 mr-3 text-blue-600" />
  ); // Default icon
};

function CategorySkeleton() {
  return (
    <div className="flex items-center py-3 px-4 border-b border-gray-100">
      <Skeleton className="h-5 w-5 mr-3" />
      <Skeleton className="h-4 w-32" />
    </div>
  );
}

interface MegaMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MegaMenu({ isOpen, onClose }: MegaMenuProps) {
  const [activeCategory, setActiveCategory] = useState<number | null>(null);

  // Fetch categories from database
  const { data: categories, isLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
    queryFn: async () => {
      const res = await fetch("/api/categories");
      if (!res.ok) {
        throw new Error("Failed to fetch categories");
      }
      return res.json();
    },
  });

  if (!isOpen) return null;

  return (
    <div className="absolute top-full left-0 w-full shadow-xl border-t z-50">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-4 bg-white">
        <div className="flex">
          {/* Categories Sidebar - Updated Design */}
          <div className="w-64 bg-white border-r rounded-l-md shadow-sm">
            <div className="p-4 border-b font-medium text-gray-900 bg-blue-50 rounded-tl-md">
              Categories
            </div>
            <div className="py-1">
              {isLoading ? (
                Array(8)
                  .fill(0)
                  .map((_, index) => <CategorySkeleton key={index} />)
              ) : (
                <>
                  {categories
                    ?.filter(
                      (category) =>
                        ![
                          "smartphones",
                          "laptops",
                          "audio",
                          "smart-home",
                        ].includes(category.slug)
                    )
                    .map((category) => (
                      <div
                        key={category.id}
                        className={cn(
                          "flex items-center py-3 px-4 border-b border-gray-100 cursor-pointer transition-colors",
                          activeCategory === category.id
                            ? "bg-blue-50 text-blue-600"
                            : "hover:bg-blue-50 text-gray-700"
                        )}
                        onMouseEnter={() => setActiveCategory(category.id)}
                        onClick={() => {
                          window.location.href = `/categories/${category.slug}`;
                          onClose();
                        }}
                      >
                        {getCategoryIcon(category.slug)}
                        <span className="text-sm flex-1">{category.name}</span>
                        <ChevronRight className="h-4 w-4 text-gray-400" />
                      </div>
                    ))}

                  {/* New Arrivals */}
                  <div
                    className="flex items-center py-3 px-4 border-b border-gray-100 cursor-pointer hover:bg-blue-50 transition-colors"
                    onMouseEnter={() => setActiveCategory(-1)}
                    onClick={() => {
                      window.location.href = "/products?feature=new";
                      onClose();
                    }}
                  >
                    <span className="h-5 w-5 mr-3 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-bold">
                      N
                    </span>
                    <span className="text-sm flex-1">New Arrivals</span>
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                  </div>

                  {/* Sale Items */}
                  <div
                    className="flex items-center py-3 px-4 cursor-pointer hover:bg-red-50 transition-colors text-red-600"
                    onMouseEnter={() => setActiveCategory(-2)}
                    onClick={() => {
                      window.location.href = "/products?feature=sale";
                      onClose();
                    }}
                  >
                    <span className="h-5 w-5 mr-3 rounded-full bg-red-100 flex items-center justify-center text-red-600 text-xs font-bold">
                      %
                    </span>
                    <span className="text-sm font-medium flex-1">
                      Sale Items
                    </span>
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Brands Content */}
          <div className="flex-1 p-6">
            {activeCategory ? (
              <div>
                {(() => {
                  // Handle special cases for New Arrivals and Sale Items
                  if (activeCategory === -1) {
                    return (
                      <div>
                        <div className="flex items-center mb-6">
                          <h3 className="text-xl font-semibold text-gray-900">
                            New Arrivals
                          </h3>
                        </div>
                        <div className="text-center py-8 text-gray-500">
                          <p>Discover our latest products</p>
                        </div>
                      </div>
                    );
                  }

                  if (activeCategory === -2) {
                    return (
                      <div>
                        <div className="flex items-center mb-6">
                          <h3 className="text-xl font-semibold text-gray-900">
                            Sale Items
                          </h3>
                        </div>
                        <div className="text-center py-8 text-gray-500">
                          <p>Check out our discounted products</p>
                        </div>
                      </div>
                    );
                  }

                  // Find the database category first
                  const dbCategory = categories?.find(
                    (c) => c.id === activeCategory
                  );
                  // Try to find matching hardcoded category for brands
                  const brandCategory = categoryBrands.find(
                    (c) => c.slug === dbCategory?.slug
                  );

                  if (!dbCategory) return null;

                  return (
                    <div>
                      <div className="flex items-center mb-6">
                        <h3 className="text-xl font-semibold text-gray-900">
                          {dbCategory.name}
                        </h3>
                        <ChevronRight className="h-5 w-5 mx-2 text-gray-400" />
                        <span className="text-gray-600">Brands</span>
                      </div>

                      {brandCategory?.brands ? (
                        <div className="grid grid-cols-4 gap-4">
                          {brandCategory.brands.map((brand) => (
                            <Link
                              key={brand.slug}
                              href={`/brand/${brand.slug}?category=${dbCategory.id}`}
                              className="p-3 rounded-lg hover:bg-gray-50 transition-colors group"
                              onClick={onClose}
                            >
                              <div className="font-medium text-gray-900 group-hover:text-blue-600">
                                {brand.name}
                              </div>
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-gray-500">
                          <p>No brands available for this category</p>
                        </div>
                      )}

                      {/* View All Link */}
                      <div className="mt-6 pt-4 border-t">
                        <Link
                          href={`/categories/${dbCategory.slug}`}
                          className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium"
                          onClick={onClose}
                        >
                          View All {dbCategory.name}
                          <ChevronRight className="h-4 w-4 ml-1" />
                        </Link>
                      </div>
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-gray-500 mb-4">
                  <ChevronDown className="h-12 w-12 mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Explore Our Categories
                </h3>
                <p className="text-gray-600">
                  Hover over a category to see available brands
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Close overlay */}
      <div
        className="fixed inset-0 bg-black bg-opacity-20 -z-10"
        onClick={onClose}
      />
    </div>
  );
}
