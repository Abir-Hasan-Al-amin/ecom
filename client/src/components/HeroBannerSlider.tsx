import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";

interface HeroBanner {
  id: number;
  title: string;
  subtitle?: string;
  description?: string;
  imageUrl: string;
  buttonText?: string;
  buttonLink?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export function HeroBannerSlider() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const { data: banners, isLoading, error } = useQuery<HeroBanner[]>({
    queryKey: ["/api/hero-banners"],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fallback banner data when API is not working
  const fallbackBanners: HeroBanner[] = [
    {
      id: 1,
      title: "Air Conditioner - এ তে পর্যন্ত",
      subtitle: "80% পর্যন্ত ছাড়",
      description: "Beat the heat with our massive air conditioner sale! Get up to 80% off on top brands with official warranty and EMI facility.",
      imageUrl: "/attached_assets/AC_Common_big_banner_3_1__1751991701684.jpg",
      buttonText: "Shop Now",
      buttonLink: "/categories/air-conditioners",
      isActive: true,
      sortOrder: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  ];

  // Use fallback banners if API fails or returns empty data
  const activeBanners = banners && banners.length > 0 ? banners : fallbackBanners;

  // Auto-advance slides every 5 seconds
  useEffect(() => {
    if (activeBanners.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % activeBanners.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [activeBanners.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % activeBanners.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + activeBanners.length) % activeBanners.length);
  };

  if (isLoading) {
    return (
      <div className="relative w-full h-64 md:h-96 lg:h-[500px] bg-gradient-to-br from-blue-50 to-cyan-50 animate-pulse">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!activeBanners.length) {
    return (
      <div className="relative w-full h-64 md:h-96 lg:h-[500px] bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center">
        <div className="text-center text-white">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">FOXYBD</h1>
          <p className="text-xl md:text-2xl mb-6">Electronics & Home Appliances</p>
          <Button className="bg-white text-blue-600 hover:bg-gray-100">
            Shop Now
          </Button>
        </div>
      </div>
    );
  }

  const currentBanner = activeBanners[currentSlide];

  return (
    <div className="relative w-full h-64 md:h-96 lg:h-[500px] overflow-hidden">
      {/* Banner Image and Content */}
      <div
        className="w-full h-full bg-cover bg-center bg-no-repeat flex items-center"
        style={{
          backgroundImage: `url(${currentBanner.imageUrl}?v=${Date.now()})`,
        }}
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/40"></div>
        
        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-2xl">
            {currentBanner.subtitle && (
              <p className="text-sm md:text-lg text-blue-200 font-medium mb-2">
                {currentBanner.subtitle}
              </p>
            )}
            
            <h1 className="text-2xl md:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight">
              {currentBanner.title}
            </h1>
            
            {currentBanner.description && (
              <p className="text-sm md:text-lg text-gray-200 mb-6 max-w-lg">
                {currentBanner.description}
              </p>
            )}
            
            {currentBanner.buttonText && (
              <Button 
                size="lg"
                className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 text-lg font-semibold"
                onClick={() => {
                  if (currentBanner.buttonLink) {
                    window.location.href = currentBanner.buttonLink;
                  }
                }}
              >
                {currentBanner.buttonText}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      {activeBanners.length > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
            aria-label="Next slide"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      {/* Dot Indicators */}
      {activeBanners.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex space-x-2">
          {activeBanners.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-colors ${
                index === currentSlide ? "bg-white" : "bg-white/50"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}