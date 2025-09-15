import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Grid, List, Maximize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface ImageItem {
  id: number;
  imageUrl: string;
  altText: string;
  isPrimary: boolean;
  sortOrder: number;
}

interface ImageGalleryModesProps {
  images: ImageItem[];
  mode?: 'carousel' | 'grid' | 'list';
}

export function ImageGalleryModes({ images, mode = 'carousel' }: ImageGalleryModesProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [viewMode, setViewMode] = useState(mode);
  const [isFullscreen, setIsFullscreen] = useState(false);

  if (!images.length) {
    return (
      <div className="w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center">
        <p className="text-gray-500">No images available</p>
      </div>
    );
  }

  const sortedImages = images.sort((a, b) => a.sortOrder - b.sortOrder);

  // Carousel Mode
  if (viewMode === 'carousel') {
    return (
      <div className="relative">
        {/* Mode Toggle */}
        <div className="absolute top-2 right-2 z-10 flex gap-1">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setViewMode('grid')}
            className="bg-white/80 backdrop-blur-sm"
          >
            <Grid className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setViewMode('list')}
            className="bg-white/80 backdrop-blur-sm"
          >
            <List className="h-4 w-4" />
          </Button>
        </div>

        {/* Main Image */}
        <div className="relative w-full h-96 bg-gray-100 rounded-lg overflow-hidden">
          <img
            src={sortedImages[currentIndex].imageUrl}
            alt={sortedImages[currentIndex].altText}
            className="w-full h-full object-contain cursor-pointer hover:scale-105 transition-transform duration-300"
            onClick={() => setIsFullscreen(true)}
          />
          
          {/* Navigation Arrows */}
          {sortedImages.length > 1 && (
            <>
              <Button
                size="sm"
                variant="outline"
                className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white/80 backdrop-blur-sm"
                onClick={() => setCurrentIndex(currentIndex > 0 ? currentIndex - 1 : sortedImages.length - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white/80 backdrop-blur-sm"
                onClick={() => setCurrentIndex(currentIndex < sortedImages.length - 1 ? currentIndex + 1 : 0)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </>
          )}

          {/* Image Counter */}
          <div className="absolute bottom-2 left-2 bg-black/60 text-white px-2 py-1 rounded text-sm">
            {currentIndex + 1} / {sortedImages.length}
          </div>

          {/* Fullscreen Button */}
          <Button
            size="sm"
            variant="outline"
            className="absolute bottom-2 right-2 bg-white/80 backdrop-blur-sm"
            onClick={() => setIsFullscreen(true)}
          >
            <Maximize2 className="h-4 w-4" />
          </Button>
        </div>

        {/* Thumbnail Strip */}
        {sortedImages.length > 1 && (
          <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
            {sortedImages.map((image, index) => (
              <button
                key={image.id}
                onClick={() => setCurrentIndex(index)}
                className={`flex-shrink-0 w-16 h-16 rounded border-2 overflow-hidden transition-all ${
                  index === currentIndex 
                    ? 'border-blue-500 ring-2 ring-blue-200' 
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <img
                  src={image.imageUrl}
                  alt={image.altText}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Grid Mode
  if (viewMode === 'grid') {
    return (
      <div>
        {/* Mode Toggle */}
        <div className="flex justify-end gap-1 mb-4">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setViewMode('carousel')}
          >
            Carousel
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setViewMode('list')}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>

        {/* Grid Display */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {sortedImages.map((image, index) => (
            <Card key={image.id} className="overflow-hidden group cursor-pointer">
              <div className="relative aspect-square">
                <img
                  src={image.imageUrl}
                  alt={image.altText}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  onClick={() => {
                    setCurrentIndex(index);
                    setIsFullscreen(true);
                  }}
                />
                {image.isPrimary && (
                  <div className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 rounded text-xs font-bold">
                    Primary
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                  <p className="text-white text-xs truncate">{image.altText}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // List Mode
  if (viewMode === 'list') {
    return (
      <div>
        {/* Mode Toggle */}
        <div className="flex justify-end gap-1 mb-4">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setViewMode('carousel')}
          >
            Carousel
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setViewMode('grid')}
          >
            <Grid className="h-4 w-4" />
          </Button>
        </div>

        {/* List Display */}
        <div className="space-y-4">
          {sortedImages.map((image, index) => (
            <Card key={image.id} className="p-4">
              <div className="flex gap-4">
                <div className="w-24 h-24 flex-shrink-0">
                  <img
                    src={image.imageUrl}
                    alt={image.altText}
                    className="w-full h-full object-cover rounded cursor-pointer hover:scale-105 transition-transform"
                    onClick={() => {
                      setCurrentIndex(index);
                      setIsFullscreen(true);
                    }}
                  />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h3 className="font-medium">{image.altText}</h3>
                    {image.isPrimary && (
                      <span className="bg-yellow-500 text-white px-2 py-1 rounded text-xs font-bold">
                        Primary
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mt-1">Sort Order: {image.sortOrder}</p>
                  <p className="text-xs text-gray-400 mt-2 break-all">{image.imageUrl}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Fullscreen Modal
  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
        <div className="relative max-w-7xl max-h-full">
          <img
            src={sortedImages[currentIndex].imageUrl}
            alt={sortedImages[currentIndex].altText}
            className="max-w-full max-h-full object-contain"
          />
          
          {/* Close Button */}
          <Button
            size="sm"
            variant="outline"
            className="absolute top-4 right-4 bg-white/20 text-white border-white/30"
            onClick={() => setIsFullscreen(false)}
          >
            ✕
          </Button>

          {/* Navigation in Fullscreen */}
          {sortedImages.length > 1 && (
            <>
              <Button
                size="sm"
                variant="outline"
                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/20 text-white border-white/30"
                onClick={() => setCurrentIndex(currentIndex > 0 ? currentIndex - 1 : sortedImages.length - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/20 text-white border-white/30"
                onClick={() => setCurrentIndex(currentIndex < sortedImages.length - 1 ? currentIndex + 1 : 0)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </>
          )}

          {/* Image Info */}
          <div className="absolute bottom-4 left-4 bg-black/60 text-white px-3 py-2 rounded">
            <p className="font-medium">{sortedImages[currentIndex].altText}</p>
            <p className="text-sm opacity-80">{currentIndex + 1} of {sortedImages.length}</p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}