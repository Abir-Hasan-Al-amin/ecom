import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Plus, X, Star, Save, RefreshCw } from 'lucide-react';

interface SimpleImageUploadProps {
  productId: number;
  productName: string;
}

interface ImageItem {
  url: string;
  alt: string;
  isPrimary: boolean;
}

export function SimpleImageUpload({ productId, productName }: SimpleImageUploadProps) {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [currentUrl, setCurrentUrl] = useState('');
  const [currentAlt, setCurrentAlt] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Load existing images for this product
  const { data: existingImages, refetch } = useQuery({
    queryKey: ['/api/products', productId, 'images'],
    queryFn: async () => {
      const res = await fetch(`/api/products/${productId}/images`);
      if (!res.ok) throw new Error('Failed to fetch images');
      return res.json();
    },
  });

  useEffect(() => {
    if (existingImages && existingImages.length > 0) {
      // Only show a message if there are existing images
      console.log(`Found ${existingImages.length} existing images for product ${productId}`);
    }
  }, [existingImages, productId]);

  const addImage = async () => {
    console.log('SimpleImageUpload: addImage clicked, currentUrl:', currentUrl);
    
    if (!currentUrl.trim()) {
      toast({
        title: "Error",
        description: "Please enter an image URL",
        variant: "destructive",
      });
      return;
    }

    const newImage: ImageItem = {
      url: currentUrl.trim(),
      alt: currentAlt.trim() || `${productName} image`,
      isPrimary: images.length === 0 // First image is primary by default
    };

    // Immediately save the image to database
    try {
      console.log('SimpleImageUpload: Auto-saving image immediately:', newImage);
      
      const response = await fetch(`/api/products/${productId}/images`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          imageUrl: newImage.url,
          altText: newImage.alt,
          sortOrder: (existingImages?.length || 0) + images.length, 
          isPrimary: newImage.isPrimary && (!existingImages || existingImages.length === 0)
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('SimpleImageUpload: Failed to save image:', errorText);
        throw new Error(`Failed to save image: ${errorText}`);
      }
      
      const responseData = await response.json();
      console.log('SimpleImageUpload: Successfully auto-saved image:', responseData);

      // Add to local state for preview
      setImages([...images, newImage]);
      setCurrentUrl('');
      setCurrentAlt('');

      // Refresh existing images and invalidate queries
      refetch();
      await queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      await queryClient.invalidateQueries({ queryKey: ['/api/products', productId, 'images'] });

      toast({
        title: "Image Saved!",
        description: "Image uploaded and will appear on product page immediately",
      });

    } catch (error) {
      console.error('SimpleImageUpload: Auto-save failed:', error);
      toast({
        title: "Upload Failed",
        description: "Failed to save image. Please try again.",
        variant: "destructive",
      });
    }
  };

  const removeImage = (index: number) => {
    const updatedImages = images.filter((_, i) => i !== index);
    // If we removed the primary image, make the first remaining image primary
    if (updatedImages.length > 0 && images[index].isPrimary) {
      updatedImages[0].isPrimary = true;
    }
    setImages(updatedImages);
  };

  const setPrimary = (index: number) => {
    const updatedImages = images.map((img, i) => ({
      ...img,
      isPrimary: i === index
    }));
    setImages(updatedImages);
  };

  const saveImages = async () => {
    console.log('SimpleImageUpload: saveImages button clicked, images.length:', images.length);
    console.log('SimpleImageUpload: Current images state:', images);
    
    if (images.length === 0) {
      toast({
        title: "No Images to Save",
        description: "Please add some images first.",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    console.log(`SimpleImageUpload: Starting to save ${images.length} images for product ${productId}`);
    
    try {
      // Save each image via API
      for (let i = 0; i < images.length; i++) {
        const image = images[i];
        console.log(`SimpleImageUpload: Uploading image ${i + 1}/${images.length}:`, image);
        
        const response = await fetch(`/api/products/${productId}/images`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            imageUrl: image.url,
            altText: image.alt,
            sortOrder: (existingImages?.length || 0) + i, // Add to existing images
            isPrimary: image.isPrimary && (!existingImages || existingImages.length === 0) // Only set primary if no existing images
          })
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error(`SimpleImageUpload: Failed to save image ${i + 1}:`, errorText);
          throw new Error(`Failed to save image ${i + 1}: ${errorText}`);
        }
        
        const responseData = await response.json();
        console.log(`SimpleImageUpload: Successfully uploaded image ${i + 1}:`, responseData);
      }

      toast({
        title: "Images Saved Successfully!",
        description: `${images.length} images have been added to ${productName}. They will now appear on the product page.`,
      });
      
      setImages([]);
      refetch(); // Refresh the existing images list
      
      // CRITICAL: Invalidate all related queries to show uploaded images immediately
      await queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      await queryClient.invalidateQueries({ queryKey: ['/api/products', productId, 'images'] });
      
      // Force reload of product detail page for this product
      try {
        const productResponse = await fetch(`/api/products/${productId}`);
        if (productResponse.ok) {
          const productData = await productResponse.json();
          if (productData?.slug) {
            console.log('SimpleImageUpload: Force invalidating product detail page for slug:', productData.slug);
            await queryClient.invalidateQueries({ queryKey: [`/api/products/${productData.slug}`] });
            // Also force refetch
            queryClient.refetchQueries({ queryKey: [`/api/products/${productData.slug}`] });
          }
        }
      } catch (error) {
        console.error('Failed to invalidate product detail query:', error);
      }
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

  return (
    <div className="space-y-6">
      {/* Existing Images Section */}
      {existingImages && existingImages.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Current Images ({existingImages.length})</span>
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {existingImages.map((img: any, index: number) => (
                <div key={img.id} className="relative group">
                  <img 
                    src={img.imageUrl} 
                    alt={img.altText}
                    className="w-full h-32 object-cover rounded-lg border-2 border-gray-200"
                  />
                  {img.isPrimary && (
                    <div className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 rounded text-xs font-bold flex items-center">
                      <Star className="h-3 w-3 mr-1 fill-current" />
                      Primary
                    </div>
                  )}
                  <div className="absolute bottom-2 left-2 right-2 bg-black bg-opacity-75 text-white text-xs p-1 rounded truncate">
                    {img.altText || `Image ${index + 1}`}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Add New Images - {productName}</CardTitle>
          <p className="text-sm text-gray-600">
            Add multiple images for this product. Remember to click "Save All Images" to make them permanent.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="imageUrl">Image URL</Label>
              <Input
                id="imageUrl"
                value={currentUrl}
                onChange={(e) => setCurrentUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="altText">Alt Text (Optional)</Label>
              <Input
                id="altText"
                value={currentAlt}
                onChange={(e) => setCurrentAlt(e.target.value)}
                placeholder="Describe the image"
              />
            </div>
          </div>
          <Button onClick={addImage} className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Add Image
          </Button>
        </CardContent>
      </Card>

      {images.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Images to Upload ({images.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {images.map((image, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 border rounded-lg">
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
                    {!image.isPrimary && (
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => setPrimary(index)}
                      >
                        Set Primary
                      </Button>
                    )}
                    <Button 
                      size="sm" 
                      variant="destructive"
                      onClick={() => removeImage(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-700 text-center">
                <Save className="h-4 w-4 inline mr-2" />
                Images are saved automatically when added
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}