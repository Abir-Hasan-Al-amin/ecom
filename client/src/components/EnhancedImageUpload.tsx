import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { adminApi, AdminApiError } from '@/lib/adminApi';
import { 
  Plus, 
  X, 
  Star, 
  Save, 
  RefreshCw, 
  Upload, 
  Image as ImageIcon, 
  Eye,
  Trash2,
  Edit,
  Check
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface EnhancedImageUploadProps {
  productId: number;
  productName: string;
}

interface ImageItem {
  id?: number; // For saved images
  url: string;
  alt: string;
  isPrimary: boolean;
  isNew?: boolean; // For unsaved preview images
  sortOrder?: number;
}

export function EnhancedImageUpload({ productId, productName }: EnhancedImageUploadProps) {
  const [previewImages, setPreviewImages] = useState<ImageItem[]>([]);
  const [currentUrl, setCurrentUrl] = useState('');
  const [currentAlt, setCurrentAlt] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get product data from products list to get the slug
  const { data: allProducts = [] } = useQuery({
    queryKey: ['/api/products'],
    queryFn: async () => {
      const res = await fetch('/api/products');
      if (!res.ok) {
        throw new Error('Failed to fetch products');
      }
      return res.json();
    },
  });
  
  const productData = allProducts.find((p: any) => p.id === productId);

  // Load existing images for this product
  const { data: existingImages = [], refetch } = useQuery({
    queryKey: ['/api/products', productId, 'images'],
    queryFn: async () => {
      const res = await fetch(`/api/products/${productId}/images`);
      if (!res.ok) return [];
      return res.json();
    },
  });

  // Combine existing and preview images
  const allImages: ImageItem[] = [
    ...existingImages.map((img: any) => ({
      id: img.id,
      url: img.imageUrl,
      alt: img.altText,
      isPrimary: img.isPrimary,
      sortOrder: img.sortOrder
    })),
    ...previewImages.map((img, index) => ({
      ...img,
      isNew: true,
      sortOrder: (existingImages.length || 0) + index
    }))
  ];

  const addImageToPreview = async () => {
    if (!currentUrl.trim()) {
      toast({
        title: "Error",
        description: "Please enter an image URL",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      // Save image directly to database using admin API helper
      const imageData = {
        imageUrl: currentUrl.trim(),
        altText: currentAlt.trim() || `${productName} image`,
        sortOrder: (existingImages?.length || 0),
        isPrimary: existingImages.length === 0 && !existingImages.some(img => img.isPrimary) // Only first image if no primary exists
      };

      console.log('[EnhancedImageUpload] Saving image:', imageData);
      
      const result = await adminApi.uploadImage(productId, imageData);

      toast({
        title: "Image Saved Successfully!",
        description: "Image saved to database and now appears on the product page.",
      });
      
      setCurrentUrl('');
      setCurrentAlt('');
      refetch();
      
      // Invalidate all product-related queries to refresh image display
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      queryClient.invalidateQueries({ queryKey: [`/api/products/${productId}`] });
      queryClient.invalidateQueries({ queryKey: ['/api/products', productId, 'images'] });
      
      // CRITICAL: Invalidate slug-based query that product detail page uses
      if (productData?.slug) {
        console.log('Invalidating product detail page query for slug:', productData.slug);
        queryClient.invalidateQueries({ queryKey: [`/api/products/${productData.slug}`] });
        queryClient.invalidateQueries({ queryKey: [`/api/products/${productData.slug}/images`] });
      }
      
      // Force refresh all queries to ensure product detail pages update
      setTimeout(() => {
        queryClient.refetchQueries();
      }, 100);
    } catch (error) {
      console.error('[EnhancedImageUpload] Error:', error);
      
      let errorMessage = "Failed to upload image";
      
      if (error instanceof AdminApiError) {
        errorMessage = error.status === 401 
          ? "Authentication required. Please refresh the page and try again."
          : error.message;
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      toast({
        title: "Upload Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const removePreviewImage = (index: number) => {
    const updatedImages = previewImages.filter((_, i) => i !== index);
    // If we removed the primary image, make the first remaining image primary
    if (updatedImages.length > 0 && previewImages[index].isPrimary && allImages.length === previewImages.length) {
      updatedImages[0].isPrimary = true;
    }
    setPreviewImages(updatedImages);
  };

  const setPrimaryInPreview = (index: number) => {
    const updatedImages = previewImages.map((img, i) => ({
      ...img,
      isPrimary: i === index && allImages.length === previewImages.length
    }));
    setPreviewImages(updatedImages);
  };

  // Save all preview images to backend
  const saveAllImages = async () => {
    if (previewImages.length === 0) {
      toast({
        title: "No New Images",
        description: "Please add some images to save.",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      let successCount = 0;

      for (let i = 0; i < previewImages.length; i++) {
        const image = previewImages[i];
        const response = await fetch(`/api/admin/products/${productId}/images`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            imageUrl: image.url,
            altText: image.alt,
            sortOrder: (existingImages?.length || 0) + i,
            isPrimary: image.isPrimary && existingImages.length === 0
          })
        });

        if (response.ok) {
          successCount++;
        } else {
          console.error(`Failed to save image ${i + 1}`);
        }
      }

      toast({
        title: "Images Saved Successfully!",
        description: `${successCount}/${previewImages.length} images saved to ${productName}. They now appear on the product page.`,
      });
      
      setPreviewImages([]);
      refetch();
      
      // Invalidate all product-related queries to refresh image display
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      queryClient.invalidateQueries({ queryKey: [`/api/products/${productId}`] });
      queryClient.invalidateQueries({ queryKey: ['/api/products', productId, 'images'] });
      
      // CRITICAL: Invalidate slug-based query that product detail page uses
      if (productData?.slug) {
        console.log('Invalidating product detail page query for slug:', productData.slug);
        queryClient.invalidateQueries({ queryKey: [`/api/products/${productData.slug}`] });
        queryClient.invalidateQueries({ queryKey: [`/api/products/${productData.slug}/images`] });
      }
      
      // Invalidate ALL queries that contain "images" to ensure comprehensive refresh
      queryClient.invalidateQueries({
        predicate: (query) => {
          const key = query.queryKey.join(',');
          return key.includes('images') || key.includes('/api/products/');
        }
      });
      
      // Force refresh all queries to ensure product detail pages update
      setTimeout(() => {
        queryClient.refetchQueries();
      }, 100);
      
    } catch (error) {
      console.error('Save images error:', error);
      toast({
        title: "Error",
        description: "Failed to save images. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Delete existing image from backend
  const deleteExistingImage = async (imageId: number) => {
    try {
      const response = await fetch(`/api/products/${productId}/images/${imageId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (response.ok) {
        toast({
          title: "Image Deleted",
          description: "Image removed successfully.",
        });
        refetch();
        
        // Invalidate all product-related queries to refresh image display
        queryClient.invalidateQueries({ queryKey: ['/api/products'] });
        queryClient.invalidateQueries({ queryKey: [`/api/products/${productId}`] });
        queryClient.invalidateQueries({ queryKey: ['/api/products', productId, 'images'] });
        
        // Also invalidate slug-based query that product detail page uses
        if (productData?.slug) {
          queryClient.invalidateQueries({ queryKey: [`/api/products/${productData.slug}/images`] });
        }
        
        // Invalidate ALL queries that contain "images" to ensure comprehensive refresh
        queryClient.invalidateQueries({
          predicate: (query) => {
            const key = query.queryKey.join(',');
            return key.includes('images') || key.includes('/api/products/');
          }
        });
        
        // Force refresh all queries to ensure product detail pages update
        setTimeout(() => {
          queryClient.refetchQueries();
        }, 100);
      } else {
        throw new Error('Failed to delete image');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete image. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Handle file input (for future file upload feature)
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      // For now, just show message about file upload
      toast({
        title: "File Upload",
        description: "File upload coming soon. Please use image URLs for now.",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Add New Image Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Add New Images to {productName}</span>
            <Badge variant="outline">{allImages.length} Total Images</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* URL Input Method */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="imageUrl">Image URL</Label>
              <Input
                id="imageUrl"
                placeholder="https://example.com/image.jpg"
                value={currentUrl}
                onChange={(e) => setCurrentUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    addImageToPreview();
                  }
                }}
              />
            </div>
            <div>
              <Label htmlFor="imageAlt">Alt Text (Optional)</Label>
              <Input
                id="imageAlt"
                placeholder="Description of the image"
                value={currentAlt}
                onChange={(e) => setCurrentAlt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    addImageToPreview();
                  }
                }}
              />
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button 
              onClick={addImageToPreview} 
              disabled={!currentUrl.trim() || isSaving}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              {isSaving ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Plus className="h-4 w-4 mr-2" />
              )}
              {isSaving ? 'Saving...' : 'Add & Save Image'}
            </Button>
            
            {/* File Upload Button (Future Feature) */}
            <Button 
              variant="outline" 
              onClick={() => fileInputRef.current?.click()}
              className="px-4"
            >
              <Upload className="h-4 w-4 mr-2" />
              Browse Files
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>
        </CardContent>
      </Card>

      {/* Existing Images Section */}
      {existingImages.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Current Images ({existingImages.length})</span>
              <Button variant="outline" size="sm" onClick={async () => {
                await refetch();
                // Also invalidate product detail page queries
                if (productData?.slug) {
                  queryClient.invalidateQueries({ queryKey: [`/api/products/${productData.slug}/images`] });
                }
                queryClient.invalidateQueries({
                  predicate: (query) => {
                    const key = query.queryKey.join(',');
                    return key.includes('images') || key.includes('/api/products/');
                  }
                });
                toast({
                  title: "Images Refreshed",
                  description: "Image gallery has been updated.",
                });
              }}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {existingImages.map((image: any) => (
                <div key={image.id} className="relative group border rounded-lg overflow-hidden">
                  <img 
                    src={image.imageUrl} 
                    alt={image.altText}
                    className="w-full h-32 object-cover"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center">
                    <div className="opacity-0 group-hover:opacity-100 flex gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => window.open(image.imageUrl, '_blank')}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => deleteExistingImage(image.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {image.isPrimary && (
                    <div className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 rounded text-xs font-bold">
                      <Star className="h-3 w-3 inline mr-1" />
                      Primary
                    </div>
                  )}
                  <div className="p-2">
                    <p className="text-xs text-gray-600 truncate">{image.altText}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Preview Images Section */}
      {previewImages.length > 0 && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-blue-800">
              <span>Preview Images ({previewImages.length}) - Not Saved Yet</span>
              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                Preview Mode
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {previewImages.map((image, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 border border-blue-200 rounded-lg bg-white">
                  <img 
                    src={image.url} 
                    alt={image.alt}
                    className="h-16 w-16 object-cover rounded"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium truncate">{image.alt}</p>
                    <p className="text-xs text-gray-500 truncate">{image.url}</p>
                    {image.isPrimary && (
                      <div className="flex items-center text-xs text-yellow-600 mt-1">
                        <Star className="h-3 w-3 mr-1 fill-current" />
                        Primary Image
                      </div>
                    )}
                  </div>
                  <div className="flex space-x-2">
                    {!image.isPrimary && allImages.length === previewImages.length && (
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => setPrimaryInPreview(index)}
                      >
                        Set Primary
                      </Button>
                    )}
                    <Button 
                      size="sm" 
                      variant="destructive"
                      onClick={() => removePreviewImage(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            
            <Button 
              onClick={saveAllImages} 
              className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white font-semibold" 
              size="lg"
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Saving Images...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save All Images ({previewImages.length}) - Make Permanent!
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Preview Gallery */}
      {allImages.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Complete Image Gallery Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {allImages.map((image, index) => (
                <div key={`${image.id || 'preview'}-${index}`} className="relative">
                  <img 
                    src={image.url} 
                    alt={image.alt}
                    className="w-full h-24 object-cover rounded-lg"
                  />
                  {image.isPrimary && (
                    <div className="absolute top-1 left-1 bg-yellow-500 text-white px-1 py-0.5 rounded text-xs">
                      Primary
                    </div>
                  )}
                  {image.isNew && (
                    <div className="absolute top-1 right-1 bg-blue-500 text-white px-1 py-0.5 rounded text-xs">
                      New
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}