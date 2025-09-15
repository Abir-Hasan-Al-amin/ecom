import { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SwipeableImageCarouselProps {
  images: Array<{
    id: number;
    imageUrl: string;
    altText: string;
    isPrimary?: boolean;
  }>;
  className?: string;
}

export default function SwipeableImageCarousel({ 
  images, 
  className 
}: SwipeableImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const itemWidth = useRef(0);

  useEffect(() => {
    if (containerRef.current) {
      itemWidth.current = containerRef.current.offsetWidth;
    }
  }, []);

  const goToSlide = (index: number) => {
    if (index >= 0 && index < images.length) {
      setCurrentIndex(index);
      if (containerRef.current) {
        containerRef.current.scrollTo({
          left: index * itemWidth.current,
          behavior: 'smooth'
        });
      }
    }
  };

  const goToPrevious = () => {
    goToSlide(currentIndex > 0 ? currentIndex - 1 : images.length - 1);
  };

  const goToNext = () => {
    goToSlide(currentIndex < images.length - 1 ? currentIndex + 1 : 0);
  };

  // Touch event handlers for swipe functionality
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    setStartX(e.touches[0].clientX);
    setScrollLeft(containerRef.current?.scrollLeft || 0);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || !containerRef.current) return;
    
    const currentX = e.touches[0].clientX;
    const diff = startX - currentX;
    containerRef.current.scrollLeft = scrollLeft + diff;
  };

  const handleTouchEnd = () => {
    if (!isDragging || !containerRef.current) return;
    
    setIsDragging(false);
    const scrolled = containerRef.current.scrollLeft;
    const newIndex = Math.round(scrolled / itemWidth.current);
    goToSlide(Math.max(0, Math.min(newIndex, images.length - 1)));
  };

  // Mouse event handlers for desktop drag
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.clientX);
    setScrollLeft(containerRef.current?.scrollLeft || 0);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !containerRef.current) return;
    
    const currentX = e.clientX;
    const diff = startX - currentX;
    containerRef.current.scrollLeft = scrollLeft + diff;
  };

  const handleMouseUp = () => {
    if (!isDragging || !containerRef.current) return;
    
    setIsDragging(false);
    const scrolled = containerRef.current.scrollLeft;
    const newIndex = Math.round(scrolled / itemWidth.current);
    goToSlide(Math.max(0, Math.min(newIndex, images.length - 1)));
  };

  if (!images || images.length === 0) {
    return (
      <div className={cn("aspect-square bg-gray-100 rounded-lg flex items-center justify-center", className)}>
        <span className="text-gray-400 text-sm">No images available</span>
      </div>
    );
  }

  return (
    <div className={cn("relative group", className)}>
      {/* Main carousel container */}
      <div 
        ref={containerRef}
        className="aspect-square overflow-hidden rounded-lg bg-gray-100 relative cursor-grab active:cursor-grabbing"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div className="flex w-full h-full">
          {images.map((image, index) => (
            <div 
              key={image.id}
              className="flex-shrink-0 w-full h-full relative overflow-hidden group"
            >
              <img
                src={image.imageUrl}
                alt={image.altText}
                className="w-full h-full object-cover select-none transition-transform duration-500 ease-in-out group-hover:scale-110 cursor-zoom-in"
                draggable={false}
              />
              {image.isPrimary && (
                <div className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 rounded text-xs font-bold">
                  Primary
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Navigation arrows - hidden on mobile, visible on hover for desktop */}
      {images.length > 1 && (
        <>
          <Button
            variant="outline"
            size="icon"
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-sm border-gray-200 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 hidden sm:flex"
            onClick={goToPrevious}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          
          <Button
            variant="outline"
            size="icon"
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-sm border-gray-200 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 hidden sm:flex"
            onClick={goToNext}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </>
      )}

      {/* Dot indicators */}
      {images.length > 1 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex space-x-2">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={cn(
                "w-2 h-2 rounded-full transition-all duration-200 min-w-[24px] min-h-[24px] flex items-center justify-center",
                index === currentIndex
                  ? "bg-white shadow-lg scale-125"
                  : "bg-white/60 hover:bg-white/80"
              )}
            />
          ))}
        </div>
      )}

      {/* Thumbnail strip for larger screens */}
      {images.length > 1 && (
        <div className="hidden sm:flex mt-4 space-x-2 overflow-x-auto pb-2">
          {images.map((image, index) => (
            <button
              key={image.id}
              onClick={() => goToSlide(index)}
              className={cn(
                "flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 group",
                index === currentIndex
                  ? "border-blue-500 ring-2 ring-blue-200"
                  : "border-gray-200 hover:border-gray-300"
              )}
            >
              <img
                src={image.imageUrl}
                alt={image.altText}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}