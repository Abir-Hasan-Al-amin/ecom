import { useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn, addCacheBuster } from '@/lib/utils';

interface PickabooImageGalleryProps {
  images: Array<{
    id: number;
    imageUrl: string;
    altText: string;
    isPrimary?: boolean;
  }>;
  className?: string;
}

export default function PickabooImageGallery({ 
  images, 
  className 
}: PickabooImageGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  
  console.log('PickabooImageGallery: Received images:', images);

  if (!images || images.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 bg-gray-100 rounded-lg">
        <span className="text-gray-400 text-sm">No images available</span>
      </div>
    );
  }

  const goToSlide = (index: number) => {
    if (index >= 0 && index < images.length) {
      setCurrentIndex(index);
    }
  };

  const goToPrevious = () => {
    goToSlide(currentIndex > 0 ? currentIndex - 1 : images.length - 1);
  };

  const goToNext = () => {
    goToSlide(currentIndex < images.length - 1 ? currentIndex + 1 : 0);
  };

  return (
    <div className={cn("flex gap-4", className)}>
      {/* Left Sidebar - Thumbnail Strip (Pickaboo Style) */}
      {images.length >= 1 && (
        <div className="flex flex-col space-y-2 w-20 max-h-96 overflow-y-auto">
          {images.map((image, index) => (
            <button
              key={image.id}
              onClick={() => goToSlide(index)}
              className={cn(
                "relative w-16 h-16 rounded border-2 transition-all duration-200 group flex-shrink-0",
                index === currentIndex
                  ? "border-blue-500 ring-1 ring-blue-300"
                  : "border-gray-300 hover:border-blue-400"
              )}
            >
              <img
                src={addCacheBuster(image.imageUrl)}
                alt={image.altText}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              {/* Active indicator */}
              {index === currentIndex && (
                <div className="absolute inset-0 bg-blue-500/10"></div>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Main Image Area (Pickaboo Style) */}
      <div className="flex-1 relative">
        <div className="relative bg-gray-50 rounded overflow-hidden group border border-gray-200">
          {/* Image container with aspect ratio */}
          <div className="aspect-square">
            <img
              src={addCacheBuster(images[currentIndex].imageUrl)}
              alt={images[currentIndex].altText}
              className="w-full h-full object-contain transition-transform duration-500 ease-in-out group-hover:scale-110 cursor-zoom-in"
              onClick={() => setIsZoomOpen(true)}
            />
          </div>
          
          {/* Zoom icon overlay */}
          <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <div className="bg-black/75 text-white p-2 rounded-full">
              <ZoomIn className="h-4 w-4" />
            </div>
          </div>
          
          {/* Navigation arrows - always show if images exist */}
          {images.length >= 1 && (
            <>
              <Button
                variant="ghost"
                size="icon"
                onClick={goToPrevious}
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 w-8 h-8"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={goToNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 w-8 h-8"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </>
          )}

          {/* Primary badge */}
          {images[currentIndex].isPrimary && (
            <div className="absolute top-3 left-3 bg-yellow-500 text-white px-2 py-1 rounded text-xs font-bold shadow-sm">
              Primary
            </div>
          )}

          {/* Image counter */}
          {images.length >= 1 && (
            <div className="absolute bottom-3 right-3 bg-black/75 text-white px-2 py-1 rounded text-xs">
              {currentIndex + 1} / {images.length}
            </div>
          )}
        </div>

        {/* Dot indicators for mobile */}
        {images.length >= 1 && (
          <div className="flex justify-center mt-3 space-x-2 sm:hidden">
            {images.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={cn(
                  "w-2 h-2 rounded-full transition-colors duration-200",
                  index === currentIndex ? "bg-blue-500" : "bg-gray-300"
                )}
              />
            ))}
          </div>
        )}
      </div>

      {/* Zoom Modal */}
      {isZoomOpen && (
        <div 
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setIsZoomOpen(false)}
        >
          <div className="relative max-w-7xl max-h-full">
            {/* Close button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsZoomOpen(false)}
              className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 text-white z-10 h-10 w-10"
            >
              <X className="h-6 w-6" />
            </Button>
            
            {/* Zoomed image */}
            <img
              src={addCacheBuster(images[currentIndex].imageUrl)}
              alt={images[currentIndex].altText}
              className="max-w-full max-h-screen object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            
            {/* Navigation in zoom modal */}
            {images.length > 1 && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    goToPrevious();
                  }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white h-12 w-12"
                >
                  <ChevronLeft className="h-6 w-6" />
                </Button>
                
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    goToNext();
                  }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white h-12 w-12"
                >
                  <ChevronRight className="h-6 w-6" />
                </Button>
              </>
            )}
            
            {/* Image counter in zoom */}
            {images.length > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/75 text-white px-3 py-2 rounded">
                {currentIndex + 1} of {images.length}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}