import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { Product, Category, Order, User } from '@shared/schema';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { categoryBrands, getBrandsForCategory } from '@shared/brands';
import { formatCurrency } from '@/lib/utils';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useToast } from '@/hooks/use-toast';
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import BulkImport from '@/components/BulkImport';
import UrlImport from '@/components/UrlImport';
import { SimpleImageUpload } from '@/components/SimpleImageUpload';
import { EnhancedImageUpload } from '@/components/EnhancedImageUpload';
import { BulkImageUpload } from '@/components/BulkImageUpload';
import { ProductImageManager } from '@/components/ProductImageManager';
import { AnalyticsDashboard } from '@/components/AnalyticsDashboard';
import { HeroBannerManager } from '@/components/admin/HeroBannerManager';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { useLocation } from 'wouter';
import { 
  Package, 
  Users, 
  ShoppingBag, 
  Tag, 
  Grid, 
  Plus,
  Edit,
  X,
  Trash2,
  Image,
  Check,
  Search,
  BarChart3,
  LineChart,
  PieChart,
  Loader2,
  Star,
  StarHalf,
  Eye,
  Calendar,
  TrendingUp,
  DollarSign,
  Activity,
  RefreshCw,
  Trash
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart as RechartsLineChart,
  Line,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

// Product form schema
const productSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  slug: z.string().min(3, "Slug must be at least 3 characters"),
  description: z.string().optional(),
  price: z.preprocess(
    (a) => parseFloat(a as string),
    z.number().positive("Price must be positive")
  ),
  compareAtPrice: z.preprocess(
    (a) => (a === '' ? null : parseFloat(a as string)),
    z.number().positive("Compare price must be positive").nullable()
  ),
  image: z.string().optional(),
  brand: z.string().min(1, "Brand is required"),
  categoryId: z.preprocess(
    (a) => (a === 'none' || a === '' ? null : parseInt(a as string)),
    z.number().int().positive().nullable()
  ),
  inStock: z.boolean().default(true),
  rating: z.preprocess(
    (a) => parseFloat(a as string),
    z.number().min(0).max(5).default(0)
  ),
  reviewCount: z.preprocess(
    (a) => parseInt(a as string),
    z.number().int().nonnegative().default(0)
  ),
  isFeatured: z.boolean().default(false),
  isNew: z.boolean().default(false),
  isSale: z.boolean().default(false)
});

// Category form schema
const categorySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  slug: z.string().min(2, "Slug must be at least 2 characters"),
  image: z.string().optional()
});

type ProductFormValues = z.infer<typeof productSchema>;
type CategoryFormValues = z.infer<typeof categorySchema>;

export default function AdminPage() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("products");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isChartVisible, setIsChartVisible] = useState(false);
  const [selectedProductForImages, setSelectedProductForImages] = useState<Product | null>(null);
  const [productImages, setProductImages] = useState<Array<{url: string, alt: string, isPrimary: boolean}>>([]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newImageAlt, setNewImageAlt] = useState('');
  
  // Set charts visibility with a slight delay for better transition effect
  useEffect(() => {
    if (activeTab === "dashboard") {
      const timer = setTimeout(() => {
        setIsChartVisible(true);
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setIsChartVisible(false);
    }
  }, [activeTab]);
  
  // Check if user is admin
  const isAdmin = user?.role === "admin"; // Role-based admin check
  
  // Redirect non-admin users
  useEffect(() => {
    if (user && !isAdmin) {
      toast({
        title: "Access Denied",
        description: "You don't have permission to access the admin panel.",
        variant: "destructive"
      });
      navigate("/");
    } else if (!user) {
      navigate("/auth");
    }
  }, [user, isAdmin, navigate, toast]);
  
  // Fetch products
  const { data: products, isLoading: isLoadingProducts } = useQuery<Product[]>({
    queryKey: ['/api/products'],
    queryFn: async () => {
      const res = await fetch('/api/products', {
        credentials: 'include'
      });
      if (!res.ok) {
        throw new Error('Failed to fetch products');
      }
      return res.json();
    },
  });

  // Fetch admin analytics
  const { data: analytics, isLoading: isLoadingAnalytics } = useQuery({
    queryKey: ['/api/admin/analytics/overview'],
    queryFn: async () => {
      const res = await fetch('/api/admin/analytics/overview', {
        credentials: 'include'
      });
      if (!res.ok) throw new Error('Failed to fetch analytics');
      return res.json();
    },
    enabled: !!isAdmin,
  });
  
  // Fetch categories
  const { data: categories, isLoading: isLoadingCategories } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
    queryFn: async () => {
      const res = await fetch('/api/categories', {
        credentials: 'include'
      });
      if (!res.ok) {
        throw new Error('Failed to fetch categories');
      }
      return res.json();
    },
  });
  
  // Fetch orders
  const { data: orders, isLoading: isLoadingOrders } = useQuery<Order[]>({
    queryKey: ['/api/admin/orders'],
    queryFn: async () => {
      const res = await fetch('/api/admin/orders', {
        credentials: 'include'
      });
      if (!res.ok) {
        throw new Error('Failed to fetch orders');
      }
      return res.json();
    },
    enabled: !!isAdmin,
  });
  
  // Fetch users
  const { data: users, isLoading: isLoadingUsers } = useQuery<User[]>({
    queryKey: ['/api/admin/users'],
    queryFn: async () => {
      const res = await fetch('/api/admin/users', {
        credentials: 'include'
      });
      if (!res.ok) {
        throw new Error('Failed to fetch users');
      }
      return res.json();
    },
    enabled: !!isAdmin,
  });


  
  // Filter products based on search query
  const displayedProducts = products?.filter(product => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return product.name.toLowerCase().includes(query) || 
           (product.description && product.description.toLowerCase().includes(query));
  }) || [];

  // Product form setup
  const productForm = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      price: 0,
      compareAtPrice: null,
      image: "",
      brand: "",
      categoryId: null,
      inStock: true,
      rating: 0,
      reviewCount: 0,
      isFeatured: false,
      isNew: false,
      isSale: false
    },
  });
  
  // Category form setup
  const categoryForm = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      slug: "",
      image: ""
    },
  });
  
  // Set form values when editing a product
  useEffect(() => {
    if (editingProduct) {
      productForm.reset({
        name: editingProduct.name,
        slug: editingProduct.slug,
        description: editingProduct.description || "",
        price: editingProduct.price,
        compareAtPrice: editingProduct.compareAtPrice,
        image: editingProduct.image || "",
        brand: editingProduct.brand || "",
        categoryId: editingProduct.categoryId,
        inStock: editingProduct.inStock ?? true,
        rating: editingProduct.rating ?? 0,
        reviewCount: editingProduct.reviewCount ?? 0,
        isFeatured: editingProduct.isFeatured ?? false,
        isNew: editingProduct.isNew ?? false,
        isSale: editingProduct.isSale ?? false
      });
    }
  }, [editingProduct, productForm]);
  
  // Set form values when editing a category
  useEffect(() => {
    if (editingCategory) {
      categoryForm.reset({
        name: editingCategory.name,
        slug: editingCategory.slug,
        image: editingCategory.image || ""
      });
    }
  }, [editingCategory, categoryForm]);
  
  // Create/update product mutation
  const productMutation = useMutation({
    mutationFn: async (data: ProductFormValues) => {
      console.log('[MUTATION] Product mutation called with data:', data);
      if (editingProduct) {
        return apiRequest('PUT', `/api/admin/products/${editingProduct.id}`, data);
      } else {
        return apiRequest('POST', '/api/admin/products', data);
      }
    },
    onSuccess: async (createdProduct: any) => {
      console.log('[PRODUCT CREATION] ======= SUCCESS CALLBACK TRIGGERED =======');
      console.log('[PRODUCT CREATION] editingProduct:', editingProduct);
      console.log('[PRODUCT CREATION] productImages.length:', productImages.length);
      console.log('[PRODUCT CREATION] productImages content:', productImages);
      console.log('[PRODUCT CREATION] createdProduct:', createdProduct);
      console.log('[PRODUCT CREATION] createdProduct type:', typeof createdProduct);
      console.log('[PRODUCT CREATION] createdProduct.id exists?', !!createdProduct?.id);
      
      // Extract the actual product data - apiRequest returns a Response object
      let productData = createdProduct;
      if (createdProduct && createdProduct instanceof Response) {
        console.log('[PRODUCT CREATION] Detected Response object, extracting JSON data...');
        productData = await createdProduct.json();
      } else if (createdProduct && typeof createdProduct === 'object' && !createdProduct.id) {
        console.log('[PRODUCT CREATION] Detected object without id, extracting data...');
        productData = createdProduct.data || createdProduct;
      }
      console.log('[PRODUCT CREATION] Final productData:', productData);
      console.log('[PRODUCT CREATION] Final productData.id:', productData?.id);
      
      // If creating a new product and we have images to upload
      if (!editingProduct && productImages.length > 0 && productData?.id) {
        console.log('[PRODUCT CREATION] Starting image upload process');
        console.log('[PRODUCT CREATION] Total images to upload:', productImages.length);
        console.log('[PRODUCT CREATION] All images data:', JSON.stringify(productImages, null, 2));
        try {
          // Upload each image using the admin API endpoint
          for (let i = 0; i < productImages.length; i++) {
            const image = productImages[i];
            console.log(`[PRODUCT CREATION] Uploading image ${i + 1}/${productImages.length}:`, image);
            
            const requestBody = {
              imageUrl: image.url,
              altText: image.alt,
              sortOrder: i,
              isPrimary: i === 0 // Only first image is primary to avoid conflicts
            };
            
            console.log(`[PRODUCT CREATION] Request body for image ${i + 1}:`, requestBody);
            
            const response = await fetch(`/api/admin/products/${productData.id}/images`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              credentials: 'include',
              body: JSON.stringify(requestBody)
            });
            
            console.log(`[PRODUCT CREATION] Response status for image ${i + 1}:`, response.status);
            
            if (!response.ok) {
              const errorData = await response.text();
              console.error(`[PRODUCT CREATION] Image ${i + 1} upload failed:`, response.status, errorData);
              throw new Error(`Failed to upload image ${i + 1}: ${response.status} ${response.statusText} - ${errorData}`);
            }
            
            const uploadedImage = await response.json();
            console.log(`[PRODUCT CREATION] Image ${i + 1} uploaded successfully:`, uploadedImage);
          }
          
          toast({
            title: "Product created",
            description: `Product created with ${productImages.length} images successfully.`
          });
          
          // Invalidate all product-related queries to show uploaded images immediately
          queryClient.invalidateQueries({ queryKey: ['/api/products'] });
          queryClient.invalidateQueries({ queryKey: [`/api/products/${productData.id}/images`] });
          queryClient.invalidateQueries({ queryKey: ['/api/products', productData.id, 'images'] });
          
          // Force refetch product details with slug
          setTimeout(() => {
            queryClient.refetchQueries();
          }, 100);
        } catch (error) {
          console.error('[PRODUCT CREATION] Image upload error:', error);
          toast({
            title: "Product created but images failed",
            description: error instanceof Error ? error.message : "Product was created but some images couldn't be uploaded.",
            variant: "destructive"
          });
        }
      } else {
        console.log('[PRODUCT CREATION] Skipping image upload - no images or editing existing product');
        toast({
          title: editingProduct ? "Product updated" : "Product created",
          description: `The product has been ${editingProduct ? 'updated' : 'created'} successfully.`
        });
      }
      
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      setIsProductDialogOpen(false);
      setEditingProduct(null);
      productForm.reset();
      setProductImages([]); // Clear images after creation
      setNewImageUrl(''); // Clear image input fields
      setNewImageAlt('');
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive"
      });
    }
  });
  
  // Create/update category mutation
  const categoryMutation = useMutation({
    mutationFn: async (data: CategoryFormValues) => {
      if (editingCategory) {
        return apiRequest('PUT', `/api/admin/categories/${editingCategory.id}`, data);
      } else {
        return apiRequest('POST', '/api/admin/categories', data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
      setIsCategoryDialogOpen(false);
      setEditingCategory(null);
      categoryForm.reset();
      toast({
        title: editingCategory ? "Category updated" : "Category created",
        description: `The category has been ${editingCategory ? 'updated' : 'created'} successfully.`
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive"
      });
    }
  });
  
  // Delete product mutation
  const deleteProductMutation = useMutation({
    mutationFn: async (id: number) => {
      console.log(`[Frontend] Initiating delete for product ID: ${id}`);
      return apiRequest('DELETE', `/api/admin/products/${id}`);
    },
    onSuccess: (data) => {
      console.log(`[Frontend] Delete successful:`, data);
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/analytics/overview'] });
      setDeleteConfirmId(null);
      toast({
        title: "Product deleted successfully",
        description: `Product ${data?.productId || ''} has been removed from the system.`
      });
    },
    onError: (error: any) => {
      console.error(`[Frontend] Delete failed:`, error);
      setDeleteConfirmId(null);
      
      // Handle different error types
      let errorMessage = "Failed to delete product";
      let errorDescription = "An unexpected error occurred";
      
      if (error?.status === 409) {
        errorMessage = "Cannot delete product";
        errorDescription = "This product is still referenced by other records (cart items, wishlist, reviews). These references must be removed first.";
      } else if (error?.status === 404) {
        errorMessage = "Product not found";
        errorDescription = "The product may have already been deleted.";
      } else if (error?.status === 400) {
        errorMessage = "Invalid request";
        errorDescription = "The product ID is invalid.";
      } else if (error?.message) {
        errorDescription = error.message;
      }
      
      toast({
        title: errorMessage,
        description: errorDescription,
        variant: "destructive"
      });
    }
  });
  
  // Delete category mutation
  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('DELETE', `/api/admin/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
      setDeleteConfirmId(null);
      toast({
        title: "Category deleted",
        description: "The category has been deleted successfully."
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive"
      });
    }
  });
  
  // Handle product form submission
  const onProductSubmit = (values: ProductFormValues) => {
    console.log('[SUBMIT] ======= PRODUCT FORM SUBMITTED =======');
    console.log('[SUBMIT] Form values:', values);
    console.log('[SUBMIT] Current productImages:', productImages);
    console.log('[SUBMIT] productImages length:', productImages.length);
    console.log('[SUBMIT] editingProduct:', editingProduct);
    console.log('[SUBMIT] About to call productMutation.mutate...');
    productMutation.mutate(values);
    console.log('[SUBMIT] productMutation.mutate called');
  };
  
  // Handle category form submission
  const onCategorySubmit = (values: CategoryFormValues) => {
    categoryMutation.mutate(values);
  };

  // Handle delete product
  const handleDeleteProduct = (id: number) => {
    deleteProductMutation.mutate(id);
  };

  // Handle delete category
  const handleDeleteCategory = (id: number) => {
    deleteCategoryMutation.mutate(id);
  };
  
  // Generate slug from name
  const generateSlug = (name: string) => {
    return name.toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };
  
  // Update slug when name changes
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>, formType: 'product' | 'category') => {
    const name = e.target.value;
    const slug = generateSlug(name);
    
    if (formType === 'product') {
      productForm.setValue('name', name);
      if (!editingProduct) {
        productForm.setValue('slug', slug);
      }
    } else {
      categoryForm.setValue('name', name);
      if (!editingCategory) {
        categoryForm.setValue('slug', slug);
      }
    }
  };
  
  // Filter products by search query
  const filteredProducts = products?.filter(product => 
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (product.description && product.description.toLowerCase().includes(searchQuery.toLowerCase()))
  ) || [];
  
  // Format date
  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };
  
  // Get category name by ID
  const getCategoryName = (categoryId: number | null) => {
    if (!categoryId) return "None";
    const category = categories?.find(cat => cat.id === categoryId);
    return category ? category.name : "Unknown";
  };
  
  // Generate real data based on current system state
  const salesData = React.useMemo(() => {
    if (!orders || orders.length === 0) {
      return [
        { name: 'Jul', sales: 0, orders: 0 }
      ];
    }
    
    // Group orders by month and calculate totals
    const monthlyData = orders.reduce((acc, order) => {
      const date = new Date(order.createdAt || Date.now());
      const monthKey = date.toLocaleDateString('en-US', { month: 'short' });
      
      if (!acc[monthKey]) {
        acc[monthKey] = { sales: 0, orders: 0 };
      }
      
      acc[monthKey].sales += order.total || 0;
      acc[monthKey].orders += 1;
      
      return acc;
    }, {} as Record<string, { sales: number; orders: number }>);
    
    return Object.entries(monthlyData).map(([name, data]) => ({
      name,
      sales: Math.round(data.sales),
      orders: data.orders
    }));
  }, [orders]);

  const categoryDistributionData = React.useMemo(() => {
    if (!products || !categories || products.length === 0) {
      return [
        { name: 'No Data', value: 1 }
      ];
    }
    
    // Group products by category
    const categoryData = categories.map(category => {
      const categoryProducts = products.filter(p => p.categoryId === category.id);
      return {
        name: category.name,
        value: categoryProducts.length
      };
    }).filter(item => item.value > 0);
    
    return categoryData.length > 0 ? categoryData : [{ name: 'No Categories', value: 1 }];
  }, [products, categories]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  const productPerformanceData = React.useMemo(() => {
    if (!products || products.length === 0) {
      return [
        { name: 'No Products', sales: 0 }
      ];
    }
    
    // Get top products by rating and stock status
    return products
      .filter(p => p.inStock)
      .sort((a, b) => ((b.rating ?? 0) - (a.rating ?? 0)))
      .slice(0, 5)
      .map(product => ({
        name: product.name.length > 20 ? product.name.substring(0, 20) + '...' : product.name,
        sales: Math.round((product.rating ?? 0) * 50) // Convert rating to sales representation
      }));
  }, [products]);

  // If user is not admin, return null
  if (!isAdmin && user) return null;
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Enhanced Header */}
      <div className="bg-white/70 backdrop-blur-lg border-b border-white/20 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between items-center py-8">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-lg">F</span>
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                    Admin Dashboard
                  </h1>
                  <p className="text-gray-600 font-medium">Welcome back, manage your platform</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button 
                variant="outline" 
                className="flex items-center gap-2 bg-red-50/80 hover:bg-red-100 border-red-200 text-red-700 hover:text-red-800 px-6 py-3 font-semibold"
                data-cache-clear-btn
                onClick={async () => {
                  // Show immediate loading state
                  const button = document.querySelector('[data-cache-clear-btn]') as HTMLButtonElement;
                  if (button) {
                    button.disabled = true;
                    button.innerHTML = '<svg class="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>Clearing...';
                  }
                  try {
                    toast({
                      title: "Clearing Cache...",
                      description: "Please wait while we clear all browser data.",
                    });

                    // 1. Clear all TanStack Query cache first
                    queryClient.clear();
                    await queryClient.invalidateQueries();
                    
                    // 2. Clear all browser storage
                    try {
                      localStorage.clear();
                      sessionStorage.clear();
                    } catch (e) {
                      console.warn('Storage clearing failed:', e);
                    }
                    
                    // 3. Clear IndexedDB
                    try {
                      if ('indexedDB' in window) {
                        const dbs = await indexedDB.databases();
                        await Promise.all(
                          dbs.map(db => {
                            if (db.name) {
                              return new Promise((resolve, reject) => {
                                const deleteReq = indexedDB.deleteDatabase(db.name!);
                                deleteReq.onsuccess = () => resolve(void 0);
                                deleteReq.onerror = () => reject(deleteReq.error);
                              });
                            }
                          }).filter(Boolean)
                        );
                      }
                    } catch (e) {
                      console.warn('IndexedDB clearing failed:', e);
                    }
                    
                    // 4. Clear Cache API
                    try {
                      if ('caches' in window) {
                        const cacheNames = await caches.keys();
                        await Promise.all(
                          cacheNames.map(cacheName => caches.delete(cacheName))
                        );
                      }
                    } catch (e) {
                      console.warn('Cache API clearing failed:', e);
                    }
                    
                    // 5. Unregister service workers
                    try {
                      if ('serviceWorker' in navigator) {
                        const registrations = await navigator.serviceWorker.getRegistrations();
                        await Promise.all(
                          registrations.map(registration => registration.unregister())
                        );
                      }
                    } catch (e) {
                      console.warn('Service worker clearing failed:', e);
                    }
                    
                    // 6. Clear browser history (if possible)
                    try {
                      if ('history' in window && window.history.replaceState) {
                        window.history.replaceState(null, '', window.location.pathname);
                      }
                    } catch (e) {
                      console.warn('History clearing failed:', e);
                    }
                    
                    // 7. Call server cache clearing endpoint
                    try {
                      await fetch('/api/admin/clear-cache', {
                        method: 'POST',
                        credentials: 'include',
                        headers: {
                          'Cache-Control': 'no-cache',
                          'Pragma': 'no-cache'
                        }
                      });
                    } catch (e) {
                      console.warn('Server cache clear failed:', e);
                    }
                    
                    // 8. Clear all image caches and force refresh all images on page
                    try {
                      // Get all images on the page
                      const allImages = document.querySelectorAll('img');
                      allImages.forEach((img) => {
                        const originalSrc = img.src;
                        if (originalSrc && !originalSrc.includes('data:')) {
                          // Force image refresh with cache busting
                          const url = new URL(originalSrc);
                          url.searchParams.set('cache_bust', Date.now().toString());
                          url.searchParams.set('force_refresh', 'true');
                          url.searchParams.set('no_cache', '1');
                          img.src = url.toString();
                        }
                      });
                      
                      // Clear performance observer buffer
                      if ('performance' in window && window.performance.clearResourceTimings) {
                        window.performance.clearResourceTimings();
                      }
                      
                      // Clear memory caches 
                      if (window.gc) {
                        window.gc();
                      }
                      
                      // Force all API queries to refetch with cache bust
                      queryClient.invalidateQueries();
                      queryClient.clear();
                      
                    } catch (e) {
                      console.warn('Image and performance clearing failed:', e);
                    }
                    
                    // 9. Force hard reload with cache bypass
                    setTimeout(() => {
                      // Add multiple cache-busting parameters
                      const url = new URL(window.location.href);
                      url.searchParams.set('cache_bust', Date.now().toString());
                      url.searchParams.set('no_cache', '1');
                      url.searchParams.set('force_reload', 'true');
                      url.searchParams.set('timestamp', new Date().getTime().toString());
                      
                      // Force page reload with cache bypass
                      if ('location' in window) {
                        window.location.replace(url.toString());
                      }
                    }, 1500);
                    
                    toast({
                      title: "Cache Cleared Successfully",
                      description: "All browser data cleared. Page will reload in 1 second.",
                    });
                  } catch (error) {
                    console.error('Cache clearing error:', error);
                    toast({
                      title: "Cache Clear Failed",
                      description: "Some cache data may not have been cleared. Try browser hard refresh (Ctrl+Shift+R).",
                      variant: "destructive"
                    });
                  }
                }}
              >
                <Trash className="h-4 w-4" />
                Clear Cache
              </Button>
              <UrlImport />
              <BulkImport onImportComplete={() => {
                queryClient.invalidateQueries({ queryKey: ['/api/products'] });
              }} />
              <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    onClick={() => {
                      setEditingProduct(null);
                      productForm.reset();
                      setProductImages([]);
                      setNewImageUrl('');
                      setNewImageAlt('');
                      setIsProductDialogOpen(true);
                    }}
                    className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white border-0 px-6 py-3 font-semibold"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Product
                  </Button>
                </DialogTrigger>
              </Dialog>
              <Button 
                onClick={() => navigate("/")} 
                variant="outline"
                className="flex items-center gap-2 px-6 py-2.5 bg-white/80 hover:bg-white border-gray-200 transition-all duration-200"
              >
                Back to Site
              </Button>
            </div>
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10">
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-10" defaultValue="products">
          <TabsList className="grid grid-cols-4 md:grid-cols-8 w-full bg-white/60 backdrop-blur-sm border-white/20 shadow-lg rounded-2xl p-2 gap-1">
            <TabsTrigger 
              value="dashboard" 
              className="flex items-center gap-2 rounded-xl font-semibold data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-indigo-500 data-[state=active]:text-white transition-all duration-300"
            >
              <Grid className="h-4 w-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger 
              value="analytics" 
              className="flex items-center gap-2 rounded-xl font-semibold data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-emerald-500 data-[state=active]:text-white transition-all duration-300"
            >
              <Activity className="h-4 w-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger 
              value="products" 
              className="flex items-center gap-2 rounded-xl font-semibold data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-indigo-500 data-[state=active]:text-white transition-all duration-300"
            >
              <Package className="h-4 w-4" />
              Products
            </TabsTrigger>
            <TabsTrigger 
              value="categories" 
              className="flex items-center gap-2 rounded-xl font-semibold data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-indigo-500 data-[state=active]:text-white transition-all duration-300"
            >
              <Tag className="h-4 w-4" />
              Categories
            </TabsTrigger>
            <TabsTrigger 
              value="orders" 
              className="flex items-center gap-2 rounded-xl font-semibold data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-indigo-500 data-[state=active]:text-white transition-all duration-300"
            >
              <ShoppingBag className="h-4 w-4" />
              Orders
            </TabsTrigger>
            <TabsTrigger 
              value="banners" 
              className="flex items-center gap-2 rounded-xl font-semibold data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-500 data-[state=active]:text-white transition-all duration-300"
            >
              <Image className="h-4 w-4" />
              Banners
            </TabsTrigger>
            <TabsTrigger 
              value="users" 
              className="flex items-center gap-2 rounded-xl font-semibold data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-indigo-500 data-[state=active]:text-white transition-all duration-300"
            >
              <Users className="h-4 w-4" />
              Users
            </TabsTrigger>
            <TabsTrigger 
              value="images" 
              className="flex items-center gap-2 rounded-xl font-semibold data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-indigo-500 data-[state=active]:text-white transition-all duration-300"
            >
              <Image className="h-4 w-4" />
              Images
            </TabsTrigger>
          </TabsList>
          
          {/* Enhanced Dashboard Overview */}
          <TabsContent value="dashboard" className="space-y-10">
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              <Card className="group hover:shadow-2xl transition-all duration-300 bg-white/70 backdrop-blur-sm border-white/20 hover:bg-white/80">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                  <CardTitle className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Products</CardTitle>
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <Package className="h-6 w-6 text-white" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">{products?.length || 0}</div>
                  <p className="text-sm text-gray-600 font-medium mt-1">
                    {products?.filter(p => p.inStock).length || 0} in stock
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Categories</CardTitle>
                  <Tag className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{categories?.length || 0}</div>
                  <p className="text-xs text-muted-foreground">
                    Product organization
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Orders</CardTitle>
                  <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{orders?.length || 0}</div>
                  <p className="text-xs text-muted-foreground">
                    {orders?.filter(o => o.status === 'pending').length || 0} pending
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{users?.length || 0}</div>
                  <p className="text-xs text-muted-foreground">
                    Registered accounts
                  </p>
                </CardContent>
              </Card>
            </div>
            
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Orders</CardTitle>
                  <CardDescription>
                    Latest customer orders
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoadingOrders ? (
                    <p>Loading orders...</p>
                  ) : orders && orders.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Order ID</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {orders.slice(0, 5).map((order) => (
                          <TableRow key={order.id}>
                            <TableCell>#{order.id}</TableCell>
                            <TableCell>{formatDate(order.createdAt)}</TableCell>
                            <TableCell>
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                                order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                                order.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                              </span>
                            </TableCell>
                            <TableCell className="text-right">{formatCurrency(order.total)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <p className="text-center text-muted-foreground py-4">No orders found</p>
                  )}
                </CardContent>
              </Card>
              
              <Card className="bg-white/70 backdrop-blur-sm border-white/20 shadow-lg hover:shadow-2xl transition-all duration-300">
                <CardHeader className="flex flex-row items-center justify-between border-b border-gray-100/50 pb-6">
                  <div className="space-y-1">
                    <CardTitle className="text-xl font-bold text-gray-900">Popular Products</CardTitle>
                    <CardDescription className="text-gray-600 font-medium">Top selling items</CardDescription>
                  </div>
                  <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                    <BarChart3 className="h-6 w-6 text-white" />
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  {isLoadingProducts ? (
                    <p>Loading products...</p>
                  ) : products && products.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Product</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Rating</TableHead>
                          <TableHead className="text-right">Price</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {products
                          .filter(p => p.rating >= 4)
                          .sort((a, b) => b.rating - a.rating)
                          .slice(0, 5)
                          .map((product) => (
                            <TableRow key={product.id}>
                              <TableCell className="font-medium">{product.name}</TableCell>
                              <TableCell>{getCategoryName(product.categoryId)}</TableCell>
                              <TableCell>
                                {product.rating} ({product.reviewCount})
                              </TableCell>
                              <TableCell className="text-right">{formatCurrency(product.price)}</TableCell>
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <p className="text-center text-muted-foreground py-4">No products found</p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Charts Section */}
            <div className="space-y-6">
              <h3 className="text-lg font-medium">Analytics & Performance</h3>
              
              {/* Sales Overview Chart */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Sales Overview</CardTitle>
                    <CardDescription>Monthly sales performance</CardDescription>
                  </div>
                  <LineChart className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent className="pt-4">
                  <div className={`h-[300px] dashboard-chart ${isChartVisible ? 'visible' : ''}`}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={salesData}
                        margin={{
                          top: 10,
                          right: 30,
                          left: 0,
                          bottom: 0,
                        }}
                      >
                        <defs>
                          <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                          </linearGradient>
                          <linearGradient id="ordersGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f97316" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#f97316" stopOpacity={0.1}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip 
                          contentStyle={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                          formatter={(value: number) => [`$${value}`, 'Sales']}
                          animationDuration={300}
                        />
                        <Area
                          type="monotone"
                          dataKey="sales"
                          stroke="#3b82f6"
                          fill="url(#salesGradient)"
                          strokeWidth={2}
                          activeDot={{ r: 6 }}
                          isAnimationActive={true}
                          animationBegin={0}
                          animationDuration={1500}
                          animationEasing="ease-out"
                        />
                        <Area
                          type="monotone"
                          dataKey="orders"
                          stroke="#f97316"
                          fill="url(#ordersGradient)"
                          strokeWidth={2}
                          activeDot={{ r: 6 }}
                          isAnimationActive={true}
                          animationBegin={300}
                          animationDuration={1500}
                          animationEasing="ease-out"
                        />
                        <Legend iconType="circle" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
              
              {/* Product Performance and Category Distribution */}
              <div className="grid gap-6 md:grid-cols-2">
                {/* Product Performance Chart */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Product Performance</CardTitle>
                      <CardDescription>Top selling products by sales</CardDescription>
                    </div>
                    <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className={`h-[300px] dashboard-chart ${isChartVisible ? 'visible' : ''}`}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          layout="vertical"
                          data={productPerformanceData}
                          margin={{
                            top: 5,
                            right: 30,
                            left: 20,
                            bottom: 5,
                          }}
                        >
                          <defs>
                            <linearGradient id="barGradient" x1="0" y1="0" x2="1" y2="0">
                              <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.8}/>
                              <stop offset="100%" stopColor="#60a5fa" stopOpacity={0.8}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis type="number" />
                          <YAxis dataKey="name" type="category" width={100} />
                          <Tooltip
                            contentStyle={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                            formatter={(value: number) => [`${value} units`, 'Sales']}
                            animationDuration={300}
                          />
                          <Bar 
                            dataKey="sales" 
                            fill="url(#barGradient)" 
                            radius={[0, 4, 4, 0]}
                            isAnimationActive={true}
                            animationBegin={0}
                            animationDuration={2000}
                            animationEasing="ease-in-out"
                          >
                            {productPerformanceData.map((entry, index) => (
                              <Cell 
                                key={`cell-${index}`} 
                                fillOpacity={1 - index * 0.15}
                                strokeWidth={index === 0 ? 2 : 1}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
                
                {/* Category Distribution Chart */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Category Distribution</CardTitle>
                      <CardDescription>Sales by product category</CardDescription>
                    </div>
                    <PieChart className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className={`h-[300px] flex items-center justify-center dashboard-chart ${isChartVisible ? 'visible' : ''}`}>
                      <ResponsiveContainer width="100%" height="100%">
                        <RechartsPieChart>
                          <defs>
                            {COLORS.map((color, index) => (
                              <filter key={`shadow-${index}`} id={`shadow-${index}`} x="-10%" y="-10%" width="120%" height="120%">
                                <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor={color} floodOpacity="0.3"/>
                              </filter>
                            ))}
                          </defs>
                          <Pie
                            data={categoryDistributionData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={120}
                            fill="#8884d8"
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            paddingAngle={2}
                            isAnimationActive={true}
                            animationBegin={0}
                            animationDuration={2000}
                            animationEasing="ease-out"
                          >
                            {categoryDistributionData.map((entry, index) => (
                              <Cell 
                                key={`cell-${index}`} 
                                fill={COLORS[index % COLORS.length]} 
                                stroke={COLORS[index % COLORS.length]}
                                filter={`url(#shadow-${index})`}
                                style={{
                                  filter: `drop-shadow(0px 0px 3px ${COLORS[index % COLORS.length]}33)`
                                }}
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                            formatter={(value: number) => [`${value} units`, 'Sales']}
                            animationDuration={300}
                          />
                          <Legend 
                            iconType="circle"
                            layout="horizontal"
                            verticalAlign="bottom"
                            align="center"
                          />
                        </RechartsPieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Real-Time Analytics & Performance Dashboard */}
          <TabsContent value="analytics" className="space-y-6">
            <AnalyticsDashboard />
          </TabsContent>
          
          {/* Enhanced Products Tab */}
          <TabsContent value="products" className="space-y-8">
            <div className="flex justify-between items-center bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <div className="relative w-80">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  placeholder="Search products..."
                  className="pl-12 h-12 border-gray-200/50 bg-white/80 focus:bg-white transition-all duration-200"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl border border-white/20 overflow-hidden shadow-lg">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-gray-100/50">
                    <TableHead className="font-semibold text-gray-700 py-4">Name</TableHead>
                    <TableHead className="font-semibold text-gray-700">Category</TableHead>
                    <TableHead className="font-semibold text-gray-700">Price</TableHead>
                    <TableHead className="font-semibold text-gray-700">Stock</TableHead>
                    <TableHead className="font-semibold text-gray-700">Flags</TableHead>
                    <TableHead className="font-semibold text-gray-700 w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoadingProducts ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        <div className="flex items-center justify-center gap-2">
                          <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                          <span className="text-gray-600">Loading products...</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : displayedProducts && displayedProducts.length > 0 ? (
                    displayedProducts.map((product) => (
                      <TableRow key={product.id} className="hover:bg-gray-50/50 transition-colors duration-200">
                        <TableCell className="font-medium py-4">
                          <div className="flex items-center gap-3">
                            {product.imageUrls && product.imageUrls.length > 0 ? (
                              <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg border border-gray-200">
                                <img
                                  src={product.imageUrls[0]}
                                  alt={product.name}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                            ) : product.image ? (
                              <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg border border-gray-200">
                                <img
                                  src={product.image}
                                  alt={product.name}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                            ) : (
                              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100 border border-gray-200">
                                <Package className="h-6 w-6 text-gray-400" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-semibold text-gray-900 line-clamp-1">
                                {product.name}
                              </div>
                              <div className="text-xs text-gray-500 line-clamp-1">
                                ID: {product.id}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-gray-600">
                          {categories?.find(c => c.id === product.categoryId)?.name || "Uncategorized"}
                        </TableCell>
                        <TableCell className="font-semibold">
                          <div className="text-lg text-blue-600">৳{product.price.toLocaleString()}</div>
                          {product.compareAtPrice && (
                            <div className="text-xs text-gray-400 line-through">
                              ৳{product.compareAtPrice.toLocaleString()}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                            product.inStock 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {product.inStock ? 'In Stock' : 'Out of Stock'}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {product.isFeatured && (
                              <span className="inline-flex px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                Featured
                              </span>
                            )}
                            {product.compareAtPrice && product.compareAtPrice > product.price && (
                              <span className="inline-flex px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                Sale
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => {
                                setEditingProduct(product);
                                setIsProductDialogOpen(true);
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="icon"
                                  onClick={() => setSelectedProductForImages(product)}
                                >
                                  <Image className="h-4 w-4 text-blue-500" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle>Manage Images - {product.name}</DialogTitle>
                                  <DialogDescription>
                                    Upload and manage multiple images for this product
                                  </DialogDescription>
                                </DialogHeader>
                                <EnhancedImageUpload
                                  productId={product.id}
                                  productName={product.name}
                                />
                              </DialogContent>
                            </Dialog>
                            <Dialog
                              open={deleteConfirmId === product.id}
                              onOpenChange={(open) => !open && setDeleteConfirmId(null)}
                            >
                              <DialogTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="icon"
                                  onClick={() => setDeleteConfirmId(product.id)}
                                >
                                  <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Delete Product</DialogTitle>
                                  <DialogDescription>
                                    Are you sure you want to delete "{product.name}"? This action cannot be undone.
                                  </DialogDescription>
                                </DialogHeader>
                                <DialogFooter>
                                  <Button
                                    variant="outline"
                                    onClick={() => setDeleteConfirmId(null)}
                                  >
                                    Cancel
                                  </Button>
                                  <Button
                                    variant="destructive"
                                    onClick={() => handleDeleteProduct(product.id)}
                                    disabled={deleteProductMutation.isPending}
                                  >
                                    {deleteProductMutation.isPending ? "Deleting..." : "Delete"}
                                  </Button>
                                </DialogFooter>
                              </DialogContent>
                            </Dialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-4">
                        {searchQuery ? "No products found matching your search" : "No products found"}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

          </TabsContent>

          {/* Add Product Dialog */}
          <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
            <DialogContent className="sm:max-w-2xl max-h-[95vh] overflow-hidden flex flex-col">
              <DialogHeader className="flex-shrink-0">
                <DialogTitle>{editingProduct ? "Edit Product" : "Add New Product"}</DialogTitle>
                <DialogDescription>
                  Fill in the product details below and save when you're done.
                </DialogDescription>
              </DialogHeader>
              <Form {...productForm}>
                <div className="flex-1 overflow-y-auto pr-2">
                  <form onSubmit={productForm.handleSubmit(onProductSubmit)} className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={productForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem className="col-span-2">
                            <FormLabel>Product Name</FormLabel>
                            <FormControl>
                              <Input 
                                {...field}
                                onChange={(e) => handleNameChange(e, 'product')}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={productForm.control}
                        name="slug"
                        render={({ field }) => (
                          <FormItem className="col-span-2">
                            <FormLabel>Slug</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={productForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem className="col-span-2">
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea {...field} rows={3} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={productForm.control}
                        name="price"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Price (৳)</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                {...field}
                                onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={productForm.control}
                        name="compareAtPrice"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Compare At Price (৳)</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                value={field.value || ''}
                                onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : null)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={productForm.control}
                        name="categoryId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Category</FormLabel>
                            <Select 
                              onValueChange={(value) => field.onChange(value === 'none' ? null : parseInt(value))}
                              value={field.value?.toString() || 'none'}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="none">No Category</SelectItem>
                                {categories?.map((category) => (
                                  <SelectItem key={category.id} value={category.id.toString()}>
                                    {category.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={productForm.control}
                        name="brand"
                        render={({ field }) => {
                          const selectedCategoryId = productForm.watch('categoryId');
                          const availableBrands = selectedCategoryId 
                            ? getBrandsForCategory(selectedCategoryId)
                            : [];
                          
                          return (
                            <FormItem>
                              <FormLabel>Brand Name</FormLabel>
                              <Select 
                                onValueChange={field.onChange}
                                value={field.value || ''}
                                disabled={!selectedCategoryId}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder={
                                      selectedCategoryId 
                                        ? "Select brand" 
                                        : "Please select a category first"
                                    } />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {availableBrands.map((brand) => (
                                    <SelectItem key={brand.slug} value={brand.name}>
                                      {brand.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                              {!selectedCategoryId && (
                                <p className="text-sm text-muted-foreground">
                                  Select a category above to see available brands
                                </p>
                              )}
                            </FormItem>
                          );
                        }}
                      />
                      
                      <FormField
                        control={productForm.control}
                        name="rating"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Rating (0-5)</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                step="0.1"
                                min="0"
                                max="5"
                                {...field}
                                onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={productForm.control}
                        name="reviewCount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Review Count</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                min="0"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <div className="space-y-3">
                      <FormField
                        control={productForm.control}
                        name="inStock"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">In Stock</FormLabel>
                              <div className="text-sm text-muted-foreground">
                                Is this product currently available?
                              </div>
                            </div>
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={productForm.control}
                        name="isFeatured"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">Featured Product</FormLabel>
                              <div className="text-sm text-muted-foreground">
                                Show this product in featured sections
                              </div>
                            </div>
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={productForm.control}
                        name="isNew"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">New Product</FormLabel>
                              <div className="text-sm text-muted-foreground">
                                Mark as a new arrival
                              </div>
                            </div>
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={productForm.control}
                        name="isSale"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">On Sale</FormLabel>
                              <div className="text-sm text-muted-foreground">
                                Mark as a sale item
                              </div>
                            </div>
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    {/* Multiple Image Upload Section */}
                    {!editingProduct && (
                      <div className="space-y-3 pt-3 border-t mt-3">
                        <h4 className="text-base font-medium">Product Images</h4>
                        <div className="space-y-2">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor="imageUrl">Image URL</Label>
                              <Input
                                id="imageUrl"
                                placeholder="https://example.com/image.jpg"
                                value={newImageUrl}
                                onChange={(e) => setNewImageUrl(e.target.value)}
                              />
                            </div>
                            <div>
                              <Label htmlFor="imageAlt">Description</Label>
                              <Input
                                id="imageAlt"
                                placeholder="Describe the image"
                                value={newImageAlt}
                                onChange={(e) => setNewImageAlt(e.target.value)}
                              />
                            </div>
                          </div>
                          <Button 
                            type="button" 
                            variant="outline" 
                            className="w-full"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              
                              if (newImageUrl.trim()) {
                                const newImage = {
                                  url: newImageUrl.trim(),
                                  alt: newImageAlt.trim() || 'Product image',
                                  isPrimary: productImages.length === 0 // Only first image is primary
                                };
                                setProductImages(prev => [...prev, newImage]);
                                setNewImageUrl('');
                                setNewImageAlt('');
                                
                                toast({
                                  title: "Image added",
                                  description: `Image added (${productImages.length + 1} total) - will be saved when product is created`
                                });
                              } else {
                                toast({
                                  title: "Error",
                                  description: "Please enter an image URL",
                                  variant: "destructive"
                                });
                              }
                            }}
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Add Image
                          </Button>
                          
                          {productImages.length > 0 && (
                            <div className="space-y-3">
                              <p className="text-sm text-gray-600">Images to upload ({productImages.length}):</p>
                              {productImages.map((image, index) => (
                                <div key={index} className="flex items-center space-x-3 p-3 border rounded-lg">
                                  <img 
                                    src={image.url} 
                                    alt={image.alt}
                                    className="h-12 w-12 object-cover rounded admin-product-image"
                                    onError={(e) => {
                                      const target = e.target as HTMLImageElement;
                                      target.style.display = 'none';
                                    }}
                                  />
                                  <div className="flex-1">
                                    <p className="text-sm font-medium truncate">{image.alt}</p>
                                    <p className="text-xs text-gray-500 truncate">{image.url}</p>
                                    {image.isPrimary && (
                                      <span className="text-xs text-yellow-600">★ Primary</span>
                                    )}
                                  </div>
                                  <div className="flex space-x-2">
                                    {!image.isPrimary && (
                                      <Button 
                                        type="button"
                                        size="sm" 
                                        variant="outline"
                                        onClick={() => {
                                          const updatedImages = productImages.map((img, i) => ({
                                            ...img,
                                            isPrimary: i === index
                                          }));
                                          setProductImages(updatedImages);
                                        }}
                                      >
                                        Set Primary
                                      </Button>
                                    )}
                                    <Button 
                                      type="button"
                                      size="sm" 
                                      variant="destructive"
                                      onClick={() => {
                                        const updatedImages = productImages.filter((_, i) => i !== index);
                                        // If we removed the primary image, make the first one primary
                                        if (updatedImages.length > 0 && image.isPrimary) {
                                          updatedImages[0].isPrimary = true;
                                        }
                                        setProductImages(updatedImages);
                                      }}
                                    >
                                      <X className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    
                    <div className="flex-shrink-0 pt-3 border-t mt-3">
                      <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => {
                          setIsProductDialogOpen(false);
                          setProductImages([]); // Clear all images
                          setNewImageUrl('');
                          setNewImageAlt('');
                          productForm.reset(); // Reset the entire form
                        }}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={productMutation.isPending}>
                          {productMutation.isPending ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              {editingProduct ? "Updating..." : "Creating..."}
                            </>
                          ) : (
                            <>{editingProduct ? "Update" : "Create"} Product</>
                          )}
                        </Button>
                      </DialogFooter>
                    </div>
                  </form>
                </div>
              </Form>
            </DialogContent>
          </Dialog>

          <TabsContent value="categories" className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Manage Categories</h3>
              <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    onClick={() => {
                      setEditingCategory(null);
                      categoryForm.reset();
                      setIsCategoryDialogOpen(true);
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Category
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md max-h-[90vh] overflow-hidden flex flex-col">
                  <DialogHeader className="flex-shrink-0">
                    <DialogTitle>{editingCategory ? "Edit Category" : "Add New Category"}</DialogTitle>
                    <DialogDescription>
                      Fill in the category details below and save when you're done.
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="flex-1 overflow-y-auto pr-2">
                    <Form {...categoryForm}>
                      <form onSubmit={categoryForm.handleSubmit(onCategorySubmit)} className="space-y-4">
                      <FormField
                        control={categoryForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Category Name</FormLabel>
                            <FormControl>
                              <Input 
                                {...field}
                                onChange={(e) => handleNameChange(e, 'category')}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={categoryForm.control}
                        name="slug"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Slug</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={categoryForm.control}
                        name="image"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Image URL</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="flex-shrink-0 pt-4 border-t mt-4">
                        <DialogFooter>
                          <Button type="submit" disabled={categoryMutation.isPending}>
                            {categoryMutation.isPending ? (
                              <>Loading...</>
                            ) : (
                              <>{editingCategory ? "Update" : "Create"} Category</>
                            )}
                          </Button>
                        </DialogFooter>
                      </div>
                    </form>
                  </Form>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            
            <div className="rounded-md border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Products</TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoadingCategories ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-4">Loading categories...</TableCell>
                    </TableRow>
                  ) : categories && categories.length > 0 ? (
                    categories.map((category) => (
                      <TableRow key={category.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            {category.image ? (
                              <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-md">
                                <img
                                  src={category.image}
                                  alt={category.name}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                            ) : (
                              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-gray-100">
                                <Tag className="h-6 w-6 text-gray-400" />
                              </div>
                            )}
                            <span>{category.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>{category.slug}</TableCell>
                        <TableCell>
                          {products?.filter(p => p.categoryId === category.id).length || 0} products
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => {
                                setEditingCategory(category);
                                setIsCategoryDialogOpen(true);
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Dialog
                              open={deleteConfirmId === category.id}
                              onOpenChange={(open) => !open && setDeleteConfirmId(null)}
                            >
                              <DialogTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="icon"
                                  onClick={() => setDeleteConfirmId(category.id)}
                                >
                                  <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Delete Category</DialogTitle>
                                  <DialogDescription>
                                    Are you sure you want to delete the category "{category.name}"? This action cannot be undone.
                                  </DialogDescription>
                                </DialogHeader>
                                <DialogFooter>
                                  <Button
                                    variant="outline"
                                    onClick={() => setDeleteConfirmId(null)}
                                  >
                                    Cancel
                                  </Button>
                                  <Button
                                    variant="destructive"
                                    onClick={() => deleteCategoryMutation.mutate(category.id)}
                                    disabled={deleteCategoryMutation.isPending}
                                  >
                                    {deleteCategoryMutation.isPending ? "Deleting..." : "Delete"}
                                  </Button>
                                </DialogFooter>
                              </DialogContent>
                            </Dialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-4">No categories found</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
          
          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-6">
            <div className="rounded-md border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Shipping</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoadingOrders ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-4">Loading orders...</TableCell>
                    </TableRow>
                  ) : orders && orders.length > 0 ? (
                    orders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">#{order.id}</TableCell>
                        <TableCell>User #{order.userId}</TableCell>
                        <TableCell>{formatDate(order.createdAt)}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                            order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                            order.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </span>
                        </TableCell>
                        <TableCell>{order.shipping || "Standard"}</TableCell>
                        <TableCell>{order.payment || "Card"}</TableCell>
                        <TableCell className="text-right">{formatCurrency(order.total)}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-4">No orders found</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
          
          {/* Users Tab */}
          <TabsContent value="users" className="space-y-6">
            <div className="rounded-md border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User ID</TableHead>
                    <TableHead>Username</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Full Name</TableHead>
                    <TableHead>Location</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoadingUsers ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-4">Loading users...</TableCell>
                    </TableRow>
                  ) : users && users.length > 0 ? (
                    users.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">#{user.id}</TableCell>
                        <TableCell>{user.username}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          {user.firstName ? `${user.firstName} ${user.lastName || ''}` : 'N/A'}
                        </TableCell>
                        <TableCell>
                          {user.city ? `${user.city}, ${user.state || ''}` : 'N/A'}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-4">No users found</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
          
          {/* Product Images Tab */}
          <TabsContent value="images" className="space-y-6">
            <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Product Image Management</h2>
                  <p className="text-gray-600 mt-1">Upload and manage multiple images for each product</p>
                </div>
              </div>
              
              {/* Product Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Product to Manage Images
                </label>
                <select
                  value={selectedProductForImages?.id || ''}
                  onChange={(e) => {
                    const productId = parseInt(e.target.value);
                    const product = products?.find(p => p.id === productId);
                    setSelectedProductForImages(product || null);
                  }}
                  className="w-full max-w-md px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Choose a product...</option>
                  {products?.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} (ID: {product.id})
                    </option>
                  ))}
                </select>
              </div>
              
              {/* Image Management Components */}
              {selectedProductForImages ? (
                <div className="space-y-8">
                  {/* Bulk File Upload */}
                  <BulkImageUpload
                    productId={selectedProductForImages.id}
                    productName={selectedProductForImages.name}
                    onUploadComplete={() => {
                      // Refresh the enhanced image upload component
                      queryClient.invalidateQueries({ queryKey: ['/api/products', selectedProductForImages.id, 'images'] });
                    }}
                  />
                  
                  {/* URL-based Upload and Management */}
                  <EnhancedImageUpload
                    productId={selectedProductForImages.id}
                    productName={selectedProductForImages.name}
                  />
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Image className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-lg font-medium">Select a product to manage its images</p>
                  <p className="text-sm">Choose a product from the dropdown above to upload files, add image URLs, and manage product images</p>
                </div>
              )}
            </div>
          </TabsContent>
          
          {/* Hero Banners Management Tab */}
          <TabsContent value="banners" className="space-y-8">
            <HeroBannerManager />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}