import { useState, useEffect, useRef } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Product } from '@shared/schema';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { 
  Edit3, 
  Trash2, 
  Plus, 
  Image as ImageIcon,
  Save,
  Star,
  CheckSquare,
  X,
  Upload,
  Move3D,
  GripVertical,
  ChevronRight,
  RefreshCw
} from 'lucide-react';

interface Category {
  id: number;
  name: string;
  slug: string;
}

interface ProductImageManagerProps {
  product?: Product;
}

interface ProductImage {
  id: number;
  productId: number;
  imageUrl: string;
  altText: string;
  sortOrder: number;
  isPrimary: boolean;
}

export function ProductImageManager({ product: initialProduct }: ProductImageManagerProps) {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(initialProduct || null);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newAltText, setNewAltText] = useState('');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedImages, setSelectedImages] = useState<Set<number>>(new Set());
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [draggedImage, setDraggedImage] = useState<ProductImage | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [editingImage, setEditingImage] = useState<ProductImage | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Fetch categories
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  // Fetch all products
  const { data: allProducts = [] } = useQuery<Product[]>({
    queryKey: ['/api/products'],
  });

  // Filter products by selected category
  const categoryProducts = selectedCategory 
    ? allProducts.filter(p => p.categoryId === selectedCategory.id)
    : [];

  // Fetch product images
  const { data: productImages = [], isLoading } = useQuery<ProductImage[]>({
    queryKey: [`/api/products/${selectedProduct?.id}/images`],
    enabled: !!selectedProduct?.id,
  });

  // Add new image mutation
  const addImageMutation = useMutation({
    mutationFn: async ({ imageUrl, altText }: { imageUrl: string; altText: string }) => {
      if (!selectedProduct) throw new Error('No product selected');
      return apiRequest('POST', `/api/products/${selectedProduct.id}/images`, { 
        imageUrl, 
        altText,
        sortOrder: productImages.length,
        isPrimary: productImages.length === 0
      });
    },
    onSuccess: () => {
      if (selectedProduct) {
        queryClient.invalidateQueries({ queryKey: [`/api/products/${selectedProduct.id}/images`] });
      }
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      setShowAddDialog(false);
      setNewImageUrl('');
      setNewAltText('');
      toast({
        title: "Success",
        description: "Image added successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add image",
        variant: "destructive",
      });
    },
  });

  // Update image mutation
  const updateImageMutation = useMutation({
    mutationFn: async ({ imageId, imageUrl, altText }: { imageId: number; imageUrl: string; altText: string }) => {
      if (!selectedProduct) throw new Error('No product selected');
      return apiRequest('PATCH', `/api/products/${selectedProduct.id}/images/${imageId}`, { 
        imageUrl, 
        altText 
      });
    },
    onSuccess: () => {
      if (selectedProduct) {
        queryClient.invalidateQueries({ queryKey: [`/api/products/${selectedProduct.id}/images`] });
      }
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      setEditingImage(null);
      toast({
        title: "Success",
        description: "Image updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update image",
        variant: "destructive",
      });
    },
  });

  // Delete single image mutation
  const deleteImageMutation = useMutation({
    mutationFn: async (imageId: number) => {
      if (!selectedProduct) throw new Error('No product selected');
      return apiRequest('DELETE', `/api/products/${selectedProduct.id}/images/${imageId}`);
    },
    onSuccess: () => {
      if (selectedProduct) {
        queryClient.invalidateQueries({ queryKey: [`/api/products/${selectedProduct.id}/images`] });
      }
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      toast({
        title: "Success",
        description: "Image deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete image",
        variant: "destructive",
      });
    },
  });

  // Bulk delete images mutation
  const bulkDeleteMutation = useMutation({
    mutationFn: async (imageIds: number[]) => {
      if (!selectedProduct) throw new Error('No product selected');
      return apiRequest('POST', `/api/products/${selectedProduct.id}/images/bulk-delete`, { imageIds });
    },
    onSuccess: () => {
      if (selectedProduct) {
        queryClient.invalidateQueries({ queryKey: [`/api/products/${selectedProduct.id}/images`] });
      }
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      setSelectedImages(new Set());
      setIsSelectMode(false);
      toast({
        title: "Success",
        description: "Selected images deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete selected images",
        variant: "destructive",
      });
    },
  });

  // Migrate all legacy images mutation
  const migrateLegacyMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('POST', '/api/admin/migrate-legacy-images');
    },
    onSuccess: (data: any) => {
      toast({
        title: "Migration Complete",
        description: `Successfully migrated ${data.successCount}/${data.totalCount} legacy images`,
      });
      // Refresh all product queries
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      if (selectedProduct) {
        queryClient.invalidateQueries({ queryKey: [`/api/products/${selectedProduct.id}/images`] });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Migration Failed",
        description: error?.message || "Failed to migrate legacy images",
        variant: "destructive",
      });
    },
  });

  const handleAddImage = () => {
    if (!newImageUrl.trim()) {
      toast({
        title: "Error",
        description: "Please enter an image URL",
        variant: "destructive",
      });
      return;
    }

    addImageMutation.mutate({
      imageUrl: newImageUrl,
      altText: newAltText || `${selectedProduct?.name} image`,
    });
  };

  const handleUpdateImage = () => {
    if (!editingImage) return;
    
    updateImageMutation.mutate({
      imageId: editingImage.id,
      imageUrl: editingImage.imageUrl,
      altText: editingImage.altText,
    });
  };

  const handleBulkDelete = () => {
    if (selectedImages.size === 0) return;
    bulkDeleteMutation.mutate(Array.from(selectedImages));
  };

  const toggleImageSelection = (imageId: number) => {
    const newSelected = new Set(selectedImages);
    if (newSelected.has(imageId)) {
      newSelected.delete(imageId);
    } else {
      newSelected.add(imageId);
    }
    setSelectedImages(newSelected);
  };

  const handleDragStart = (e: React.DragEvent, image: ProductImage) => {
    setDraggedImage(image);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(index);
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (!draggedImage) return;

    const dragIndex = productImages.findIndex(img => img.id === draggedImage.id);
    if (dragIndex === dropIndex) return;

    // Here you would implement the reordering logic
    // For now, just reset the drag state
    setDraggedImage(null);
    setDragOverIndex(null);

    toast({
      title: "Info",
      description: "Drag and drop reordering coming soon",
    });
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Product Image Management</h2>
            <p className="text-sm text-muted-foreground">
              Upload and manage multiple images for each product
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => migrateLegacyMutation.mutate()}
              disabled={migrateLegacyMutation.isPending}
              variant="outline"
              className="bg-green-50 hover:bg-green-100 border-green-200"
            >
              {migrateLegacyMutation.isPending ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Upload className="w-4 h-4 mr-2" />
              )}
              Migrate All Legacy Images
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Category and Product Selection */}
        <div className="mb-6 space-y-4">
          <div>
            <Label className="text-base font-medium">Select Product to Manage Images</Label>
            <p className="text-sm text-muted-foreground mb-3">
              Choose a category first, then select the specific product
            </p>
          </div>

          {/* Step 1: Category Selection */}
          <div className="space-y-2">
            <Label htmlFor="category-select">1. Choose Category</Label>
            <Select
              value={selectedCategory?.id.toString() || ""}
              onValueChange={(value) => {
                const category = categories.find(c => c.id === parseInt(value));
                setSelectedCategory(category || null);
                setSelectedProduct(null); // Reset product when category changes
              }}
            >
              <SelectTrigger id="category-select">
                <SelectValue placeholder="Select a category..." />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id.toString()}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Step 2: Product Selection */}
          {selectedCategory && (
            <div className="space-y-2">
              <Label htmlFor="product-select" className="flex items-center gap-2">
                <ChevronRight className="w-4 h-4" />
                2. Choose Product from {selectedCategory.name}
              </Label>
              <Select
                value={selectedProduct?.id.toString() || ""}
                onValueChange={(value) => {
                  const product = categoryProducts.find(p => p.id === parseInt(value));
                  setSelectedProduct(product || null);
                }}
              >
                <SelectTrigger id="product-select">
                  <SelectValue placeholder="Select a product..." />
                </SelectTrigger>
                <SelectContent>
                  {categoryProducts.map((product) => (
                    <SelectItem key={product.id} value={product.id.toString()}>
                      {product.name} (ID: {product.id})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        {/* Image Management Section */}
        {selectedProduct ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">
                Managing Images for: {selectedProduct.name}
              </h3>
              <div className="flex gap-2">
                {productImages.length > 0 && (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsSelectMode(!isSelectMode)}
                    >
                      {isSelectMode ? (
                        <>
                          <X className="w-4 h-4 mr-2" />
                          Cancel Selection
                        </>
                      ) : (
                        <>
                          <CheckSquare className="w-4 h-4 mr-2" />
                          Select Multiple
                        </>
                      )}
                    </Button>
                    
                    {isSelectMode && selectedImages.size > 0 && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive" size="sm">
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete Selected ({selectedImages.size})
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Selected Images</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete {selectedImages.size} selected images? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={handleBulkDelete}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Delete All Selected
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </>
                )}
                
                <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Image
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Image</DialogTitle>
                      <DialogDescription>
                        Add a new image for {selectedProduct.name}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="imageUrl">Image URL</Label>
                        <Input
                          id="imageUrl"
                          value={newImageUrl}
                          onChange={(e) => setNewImageUrl(e.target.value)}
                          placeholder="https://example.com/image.jpg"
                        />
                      </div>
                      <div>
                        <Label htmlFor="altText">Description (Alt Text)</Label>
                        <Input
                          id="altText"
                          value={newAltText}
                          onChange={(e) => setNewAltText(e.target.value)}
                          placeholder="Brief description of the image"
                        />
                      </div>
                      {newImageUrl && (
                        <div className="border rounded-lg p-4">
                          <Label className="text-sm text-gray-600 mb-2 block">Preview</Label>
                          <img
                            src={newImageUrl}
                            alt="Preview"
                            className="w-full h-32 object-cover rounded admin-product-image"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        </div>
                      )}
                    </div>
                    <DialogFooter>
                      <Button
                        onClick={handleAddImage}
                        disabled={addImageMutation.isPending}
                      >
                        {addImageMutation.isPending ? 'Adding...' : 'Add Image'}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            {/* Images Grid */}
            {isLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading images...</p>
              </div>
            ) : productImages.length === 0 && !selectedProduct?.image ? (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
                <ImageIcon className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Images Yet</h3>
                <p className="text-gray-500 mb-4">Add an image to showcase this product</p>
                <Button onClick={() => setShowAddDialog(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add First Image
                </Button>
              </div>
            ) : productImages.length === 0 && selectedProduct?.image ? (
              <div className="border-2 border-dashed border-yellow-300 bg-yellow-50 rounded-lg p-8 text-center">
                <ImageIcon className="w-12 h-12 mx-auto text-yellow-600 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Legacy Image Detected</h3>
                <p className="text-gray-600 mb-4">This product has an image in the old format. Migrate it to the new multi-image system for better management.</p>
                
                <div className="mb-4 p-4 bg-white rounded-lg border">
                  <img
                    src={selectedProduct.image}
                    alt={selectedProduct.name}
                    className="w-32 h-32 object-cover rounded mx-auto mb-2 admin-product-image"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <p className="text-sm text-gray-500">Current legacy image</p>
                </div>

                <div className="flex gap-3 justify-center">
                  <Button 
                    onClick={() => {
                      setNewImageUrl(selectedProduct.image || '');
                      setNewAltText(selectedProduct.name);
                      setShowAddDialog(true);
                    }}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Migrate to New System
                  </Button>
                  <Button onClick={() => setShowAddDialog(true)} variant="outline">
                    <Plus className="w-4 h-4 mr-2" />
                    Add New Image
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {productImages.map((image, index) => (
                  <div
                    key={image.id}
                    className={`relative group border-2 rounded-lg overflow-hidden transition-all duration-200 ${
                      dragOverIndex === index 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    } ${
                      selectedImages.has(image.id) 
                        ? 'ring-2 ring-blue-500' 
                        : ''
                    }`}
                    draggable={!isSelectMode}
                    onDragStart={(e) => handleDragStart(e, image)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDrop={(e) => handleDrop(e, index)}
                    onDragLeave={() => setDragOverIndex(null)}
                  >
                    {/* Selection checkbox */}
                    {isSelectMode && (
                      <div className="absolute top-2 left-2 z-10">
                        <Checkbox
                          checked={selectedImages.has(image.id)}
                          onCheckedChange={() => toggleImageSelection(image.id)}
                          className="bg-white"
                        />
                      </div>
                    )}

                    {/* Primary badge */}
                    {image.isPrimary && (
                      <div className="absolute top-2 right-2 z-10">
                        <div className="bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center">
                          <Star className="w-3 h-3 mr-1" />
                          Primary
                        </div>
                      </div>
                    )}

                    {/* Drag handle */}
                    {!isSelectMode && (
                      <div className="absolute top-2 left-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="bg-black bg-opacity-50 text-white p-1 rounded cursor-move">
                          <GripVertical className="w-4 h-4" />
                        </div>
                      </div>
                    )}

                    {/* Image */}
                    <div className="aspect-square bg-gray-100 relative">
                      <img
                        src={image.imageUrl}
                        alt={image.altText}
                        className="w-full h-full object-cover rounded-t-lg admin-product-image"
                        crossOrigin="anonymous"
                        loading="lazy"
                        onError={(e) => {
                          console.error('Failed to load image:', image.imageUrl);
                          e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik02NyA3NUg5M1Y5OUg2N1Y3NVoiIGZpbGw9IiNENUQ3REEiLz4KPHBhdGggZD0iTTU5IDEwN0gxNDFWMTMxSDU5VjEwN1oiIGZpbGw9IiNENUQ3REEiLz4KPC9zdmc+';
                        }}
                        onLoad={(e) => {
                          console.log('Image loaded successfully:', image.imageUrl);
                        }}
                      />
                    </div>

                    {/* Image info and actions */}
                    <div className="p-3 bg-white">
                      <div className="text-sm text-gray-600 mb-2 truncate">
                        {image.altText || 'No description'}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-400">
                          Order: {image.sortOrder}
                        </span>
                        {!isSelectMode && (
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingImage(image)}
                            >
                              <Edit3 className="w-3 h-3" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Image</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete this image? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => deleteImageMutation.mutate(image.id)}
                                    className="bg-red-600 hover:bg-red-700"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <ImageIcon className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium mb-2">Select a Product</p>
            <p>Choose a category and product above to manage images</p>
          </div>
        )}

        {/* Edit Image Dialog */}
        <Dialog open={!!editingImage} onOpenChange={() => setEditingImage(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Image</DialogTitle>
              <DialogDescription>
                Update the image URL and description
              </DialogDescription>
            </DialogHeader>
            {editingImage && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="editImageUrl">Image URL</Label>
                  <Input
                    id="editImageUrl"
                    value={editingImage.imageUrl}
                    onChange={(e) => setEditingImage({
                      ...editingImage,
                      imageUrl: e.target.value
                    })}
                  />
                </div>
                <div>
                  <Label htmlFor="editAltText">Alt Text</Label>
                  <Input
                    id="editAltText"
                    value={editingImage.altText}
                    onChange={(e) => setEditingImage({
                      ...editingImage,
                      altText: e.target.value
                    })}
                  />
                </div>
                <div className="border rounded-lg p-4">
                  <Label className="text-sm text-gray-600 mb-2 block">Preview</Label>
                  <img
                    src={editingImage.imageUrl}
                    alt="Preview"
                    className="w-full h-32 object-cover rounded"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              </div>
            )}
            <DialogFooter>
              <Button
                onClick={handleUpdateImage}
                disabled={updateImageMutation.isPending}
              >
                {updateImageMutation.isPending ? 'Updating...' : 'Update Image'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}