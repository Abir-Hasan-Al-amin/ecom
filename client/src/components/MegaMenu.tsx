import { useState } from 'react';
import { Link } from 'wouter';
import { ChevronRight, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { Category } from '@shared/schema';
import { categoryBrands } from '@shared/brands';

interface MegaMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MegaMenu({ isOpen, onClose }: MegaMenuProps) {
  const [activeCategory, setActiveCategory] = useState<number | null>(null);

  // Fetch categories from database
  const { data: categories, isLoading } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
    queryFn: async () => {
      const res = await fetch('/api/categories');
      if (!res.ok) {
        throw new Error('Failed to fetch categories');
      }
      return res.json();
    },
  });

  if (!isOpen) return null;

  return (
    <div className="absolute top-full left-0 w-full bg-white shadow-xl border-t z-50">
      <div className="max-w-7xl mx-auto">
        <div className="flex">
          {/* Categories Sidebar */}
          <div className="w-80 bg-gray-50 border-r">
            <div className="p-4">
              <h3 className="font-semibold text-gray-900 mb-4">Categories</h3>
              <div className="space-y-1">
                {isLoading ? (
                  <div className="p-3 text-gray-500">Loading categories...</div>
                ) : (
                  categories?.map((category) => (
                    <div
                      key={category.id}
                      className={cn(
                        "flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors",
                        activeCategory === category.id
                          ? "bg-blue-50 text-blue-600"
                          : "hover:bg-gray-100 text-gray-700"
                      )}
                      onMouseEnter={() => setActiveCategory(category.id)}
                    >
                      <Link
                        href={`/category/${category.slug}`}
                        className="flex-1 font-medium"
                        onClick={onClose}
                      >
                        {category.name}
                      </Link>
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Brands Content */}
          <div className="flex-1 p-6">
            {activeCategory ? (
              <div>
                {(() => {
                  // Find the database category first
                  const dbCategory = categories?.find(c => c.id === activeCategory);
                  // Try to find matching hardcoded category for brands
                  const brandCategory = categoryBrands.find(c => c.slug === dbCategory?.slug);
                  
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
                          href={`/category/${dbCategory.slug}`}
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