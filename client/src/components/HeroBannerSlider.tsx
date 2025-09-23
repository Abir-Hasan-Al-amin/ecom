import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Button } from "./ui/button";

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

  const {
    data: banners,
    isLoading,
    error,
  } = useQuery<HeroBanner[]>({
    queryKey: ["/api/hero-banners"],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fallback banner data when API is not working
  const fallbackBanners: HeroBanner[] = [
    {
      id: 1,
      title: "Air Conditioner - এ তে পর্যন্ত",
      subtitle: "80% পর্যন্ত ছাড়",
      description:
        "Beat the heat with our massive air conditioner sale! Get up to 80% off on top brands with official warranty and EMI facility.",
      imageUrl:
        "data:image/jpeg;base64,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",
      buttonText: "Shop Now",
      buttonLink: "/categories/air-conditioners",
      isActive: true,
      sortOrder: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 2,
      title: "Winter Appliances Sale",
      subtitle: "50% পর্যন্ত ছাড়",
      description:
        "Get ready for winter with amazing deals on heaters and other appliances.",
      imageUrl:
        "https://www.biotique.com/cdn/shop/files/CTM_banner_Nov_1920x600_05305efa-1061-47b6-be8b-d76ad4cb991c.jpg?v=1700116914",
      buttonText: "Shop Now",
      buttonLink: "/categories/winter-appliances",
      isActive: true,
      sortOrder: 2,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 3,
      title: "Air Conditioner - এ তে পর্যন্ত",
      subtitle: "80% পর্যন্ত ছাড়",
      description:
        "Beat the heat with our massive air conditioner sale! Get up to 80% off on top brands with official warranty and EMI facility.",
      imageUrl:
        "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBxMTEhUTExMVFhUXFRcXFxcXGBUXHRcYFxUXGBoXFxgaHSggGBolHRcXITEiJSkrLi4uFx8zODMtNygtLisBCgoKDg0OFRAPFS4dHR0tKy0tLSsuMCstLS0rKy03LS0rLSsrLS0tLS0tKyszLSstLS0rKysrLS0tKystKy0tLf/AABEIALcBEwMBIgACEQEDEQH/xAAcAAADAAMBAQEAAAAAAAAAAAAAAQIDBAYHBQj/xABKEAACAQIDBAcEBgMNCQEAAAAAAQIDEQQSITFBUWEFBnGBkdHwIlKSsQcTFjKh4RTB0iMzQlNUYnKCk7LC0/EkJUNEY3Ojw+IX/8QAFwEBAQEBAAAAAAAAAAAAAAAAAAECA//EACARAQEAAgICAwEBAAAAAAAAAAABERICIRNRAzFBYSP/2gAMAwEAAhEDEQA/AOtkibFWJmrbDi6ptuGxR/EHKwDJHdkyAUnwFoOxLCk2FxshyAbsTcaEwJkJhcXAAuS3YbZNRgTlCLEtBgDRKRSYRQAmTKG8SMiAxMxtMzNW4EoDHl0DyKsRUju3sCYPQL/kVlJa5AIbWnZtYJ214bBvYBjvvIvqZGibABKY01fuFJ9wFZwIUraCIOobJbEyZIqKFJgmAUIVrAxZQC28ktongBLIyrcW2SuYEyY7ikSmAMJBbUmXMBtGKpZJt7Em33F3MGNl7E/6Mv7rA5PpDr1Rp5W6dR5k2rZdFe2qb26czA/pGw3uVr8MtPTvznCdPv8Aev8Atv8AvyO5+jbCU5YaU3ThKX10lmcYt2UYWV2r28zdkkYltuGbC/SLhZO0o1IL3nFSXflbf4M66jWUkpJ3i0mnZq6aunZmDE9H0akbTpQkuEoxfzRsuxm4amVbUOLMMkZI7CKJSJTHBDuAm0Y5u77BykIAZjk9dCnIFT05sBX2cvmDY3R5q4lR4sIlO5D5Blale+7Z67wbChy5BShfsQ/q2+RV7aIIGocvEBJoAOgjsFcu4rLYBKiSjM0YuQESY4sdiUA5Mxltk3CgTE+3uMcnuAtsxgpAA0S0MiQCZEo3TW53T7zImc51i6dqUK1OnCMGpKN3K7avJx0s0txR5r1tw0YVrRvlU6kEm27RhUaS113npfVHBwp4SjkVs8IVJat3nKEbvV6bFotDyzrDjnUqyTUdJzd1fXO8zvfgzo+q/XGvnw+HcKeTNTpXtJSs3GCd81r25GrOmJe3pqCwJizGGzuEWRcSTYGTKlsJuK7WjC7AE7mVxS2kxjve4VTXxCJnZ7np67xOfEdS2z5aamHPe/r/AECqzGOFS+71wLy8PIUYgWnoJWW4izJl69bwipzMUvXYJmSIExEKd7/d+XmAHUNqwlITexksBlaaX118PIhFaeIGNveRFmVwsRIBImxS9MTCovyF3FvaY5ICUhXLsQAMmQ2DQEnEddFbFUXutDXd++SOq6U6Qp4eOaW17Ira3+pczzzrZ1knWj9XKWSG3IlFt6WTd03sb3os+0v05HpaNq0+39RtdWot4rD2WytSb5L6yOr4I0cVVc5Zna/KMYbP5sUkfS6u9MTwtT6ynLVrK00rOO23Hctlth0v0xJ29qRSufC6udZKeK9n7lTfHjxcXv7DoUkcnRLuNJDQTYQpWW8WZE3EwCT5kJ69zDKEd9+QGPTdtCUSpNbefy26gAoyIkxyZMnwAH2g/W8FoR+IU/X4CbAIhBmfAASADpJolhJoTAd+ROo0J6gXGXElxZI4zAT5CUWW5kSq7gMbi1uJUTL3iUrXCofraNQutoSqX5BcDEpLZw4p+mDZbnoY5SS7e8DzzrPj3nq1NuV5IJ663yp898rB0j1GhLCwrxrJVrXmqjdpaXbctzPWsR9G+AqL2o1dWpO1SS19MnH/AEe4ScFGTrWSS0qJNpbL+zqJlrPF+aa8LNp7nu1XcSkth7ziPom6P/6/9ov2D51f6MMDHY6/xx/YLktmXkvRNecJqUHaUWpJ80e24SrnhGe6UYytwur/AJdx8GH0f4RO6lW+OP7B0FDDKlGNON8sEoq+2yW/iTvJyvHHS5SsvXiS2DJkGSchOQ7E5vX5AMlaFSQPYgMfrtFcqaMbVwDauKCKIcdpTQQpa+v1EoT37ypbF+IVM+XEGrLcDZjc368gLTuBN+0CDpnIlcxsTKFYEC8QuAotXC4SZLYBmCUhuRgc97AqUl69doJ313cCE9/LQqL2gN7gSJv6sF7oAmY7aPvMlgcbID0WGxdi+Rjqo18XSk3BxTdkk9bJK6u/vJp2vxTtZrW5oYnDYlqyavkp+1mlBKUPrHZ2cm3mdNvdKKaZWctmtE+Pjx4uhiHCSWZXlUmvbjdZpSUaV0/uqLUtu2y3Hz+kcLNXvmndaZZOCg7W3zvbRNO7aea1r2GBrvaY6t7vtNanSmpq6d80nKd1lcXmtFRvffHSyV0327FV6vtCxikwy7Bxj60HLYRUyMVTZpt8PErmQovaBD19euBT2d48wtqdgIZF14lJCIBdhMvzGzHO/wCsAuJytt2EpjuBU2Yxyl3EPiBSlYDE2AHVJ7iV+GwMg+RRFSduRSYpRVuYLgA5BL1oSwu/yAj1fzIlHXcZHIh0rtcgG0QpbjIl+oHECGnZgo3V9TJKIWAncEnbssNoiS0tyA+19l68dvSNfXZdVf8ADWRr4rq1iHs6TrLuxH+edfXo5ktmnFJ/NGrWwjtpbfuj+yayxhw1fqti9f8Ae1X4cRu0/lB83F9WMStvSlZ/1a/C+n7vzR6DVwS1127dIfsnyMfgo+lD9kZXDz+t1UxErf7yrrmlUV/GqdFg8M6dOMJTlUcYpObvebS1k7t6vtZsKGXTyXySKqLVkysiEzHPmU9nkS2RUIGNoTYRjaFDaxzIvtAhrUYNkSIqZMlyKcSWrgY6qbXB7vXcDXpBTd9fwY5rvAJaeuJjy7eZSbv2kVVs09cQGkBC7WMDq095EmLMESgkPQEiXtAu5G0bZNgKQWFlHcCYvf68BxWwEr+uZkuEY3ERSQrAQ1qEor8C2hN8QPQHN8PxRjqTfuvxj5nMVKvTC/4WEn4/rmjQxfSHTK2dG4efZOkvnXNYZy6mtN+6/GPmfH6Qm/dfjHzObqdNdNq9uiaCfH62kvlVNLEdL9NSvm6Pox7KlOX/AL0MLl9WpJ3+7+KLkcm8T0u9tHDQfP8A+a0jqMNnyQ+ty/WZI58t7ZrK+Xle5MLKTXImS4pGWbPn4/pOnScITms1SVorTik5PXSK3vlyZLVw2SJyOWr9cYyjP6iGacHJZW1sjn9pNaNO0bJXftLiaXSnW5/V0nSks9SdSMfuxV41lFZ3JrJHI1ZtbdWTN9GP67J6krZ3nnlDrTVvOTneORQhGcoq1SNKad7SvKDldZuLjqj6uE6ddX2YTTkpVNHOL/4sFGMrJ3TSumtutmvvKXb0de3V3EcFgutlVZm5wldZkm5yesFOyUKa2NOLeiWa25M+/wBFdMSlGnGUJznOU4uahkhFRk/alf7umxW2prdcZs+4vX5X3ZIm72aflYxUcTGTai02t103u1stiZlkxLkwhv1zIauWHMqIbsRNly1Md0A7ADfNAEdNJAmMm5VFxoBIBsTQXC4DbEmJMUUBdyooqnDwBLtCJsJob04kvvALidtROHaOMAPQmYarPzzjOuuOo1Go4uvlUntl9Ylq9Pbvb5Cxv0jdJpKUcTKMXsvTw8m+b9h2Gf43p/Y97qs+TjzweX0ndK/yr/w4b/LJrfSN0g9HiX/ZUF8qZcMzv9et19pmkeKfbDGTeuJl3KEfxUUes9D4tPD0XKd26VNtttttwTbbe1kW8cTK+lcPKpSnGEnCTXsS92SeaL7MyR5Riem5qhGE45kqklJSteM0mqlNu11GTalppac1u09VxXSUU7JOT323dpxfSfQdOpOrUlJJ1MrlSyzyqcZR1U1K7us6bsvvvYZ8nCXtfHzs6cVRx7ptOCg8mXVx1zKqp3mv4TV3D+i0jHRfsNZU812rpXi4WyuMnqruSTWl/Z2nWdI9D0lCtkslJfuTvZptuThbJ9y9t+xbjUq4SGabjFJOMbK+kZxtZqyWnsw0/m8y+Xgni5Ofnipzkm8ieRxXsQ2TjZNq2snmXtbbu9xYfEV4pZJW9nIrZV7Mql7bN89b7T6lTDRStF2tG0XdvK2rSlzukuyxj/RL7Gkt23RKNornbXxL5OKePk+XV6Sq6/ukvaeZu9rtrLm5Nx07L8TbwPSskp1JtuShGMLt8b6K+1zjGbe/JJPaXLCwu1m7ktNiVr9it3szUcFTum1d87vfz0/1J5eEPFyrueqvRf6PQSkrVJe3Pta0jt/grTx4n1alRLa14nH0MfliorRK9tW+e8+bj+lprbdcm7fg9X3I4+TlyvUdvHxk7ruKnSEFvML6Whz/AAPPF0lOT0jN9ikbEJ15bKNTwt8xj5D/ADdtLpiF/wA/yNjC4qM9j2WvfQ4ijg8S7fuLS7Y/K50/QOAlBPS8na+bSyXBK/zNcd89s8tMdPqOmuNu8DJ9W+EQOrk6RjFcTYVWYhyuDYmgG3uEhJ8S9ACTJb8BtChK9u1fMDYTsgTuak60uTCNZ8EVG8ojS9amh+kSGq8+JDDdaXInIuJpvFS4k/pMij4nSvVHDVZOUoyUm7txk468bbPwPm4nqDQe2piPGm7ac4HXyl2FSqX22A4N/R3h/wCNrLvp/sh/+d4b+Oq/FTX+A7WXYgVNcF4IuTDkqH0f4NbZTl2zj+pI6uj0ZBJbdi3+Q5RS3LwRX17XAlGviej4rWLcXye23G5zePx+KhoqX1kbvXLTb/F3OreIe8lzu9i8Ec78XG3OHSfJykw816Qx9aVr4WqrX2U1y2Wb4HzZVqzv/s9fupvf3HrcrcF4IpWt92PghPi4z8L8nK/rx3JXf/L1u+LRk/RcS1ZYaffZHrM4rbljbsRTiuEfBF04+md+Xt5LS6Fxz2ULLm4eZnh1Zx0tuSPf5HqLivdXgYp6bkXE9Gb7cDhupdV/vlRPv0PsYfqio8O6x1FNx4LwQOdnp8hgy+NS6BsbMOi7H0XVY1NsuE7akcA1wM1LD2LlVfExus739eAKyOkIP0iXLwQBMPoIaZMmS2FZLjb5EIHIC4iuRm3EqXaBlkxRlbaSpEy2AOQs+n+hKkDGTBXMbqrmZkRUhvA1/wBMgtrfgzHLpKnxfgxV6RoV6JM1cR9KXTVFL7z+GXkTHp2gv4T+GXkfBnTMEqZNqusdBLp+h7z+CXkJdYKHvv4ZeRzMqZhlAm1XWOon1iw61c38E/IS6x4d7Jv4J+RycokuJN6ax1/2jw2zO/gn5Cl1jw3vv4J+Rx0ok5RvV0jsvtNhn/DfwT8il1kw3vv4J+RxLJlEb01jtPtLhvffwT8iJdZcPum/gn5HFtCY3ppHbLrNh7aza/qT8hS6zYbZnfwT8jh0EkN6aR2v2lw3vv4J+QfabDe+7/0J+Rw8iGN6aR3f2mw3vv4J+QvtNhvfl8E/I4iwmN6ukdw+s+G96XwS8hPrLhvel8EjhrF5RvU0jtvtPhvel8MgOG7gG1XWPXVK2oXADbmaKiAFRLsxJgBFUDYABKE5WuAFQqciwADBVialWnuACK06tE1J07CAjTBOmYKsAAysYpUzHKAAFYnAiUQAyIaBbAAisUkS4gACURMAKqcpLAAATjoIAgKYgKBMQAMD/9k=",
      buttonText: "Shop Now",
      buttonLink: "/categories/air-conditioners",
      isActive: true,
      sortOrder: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
 const [slideDirection, setSlideDirection] = useState<"right" | "left">(
   "right"
 );
  // Use fallback banners if API fails or returns empty data
  const activeBanners =
    banners && banners?.length > 0 ? banners :
    fallbackBanners;

  // Auto-advance slides every 5 seconds
  useEffect(() => {
    if (activeBanners?.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % activeBanners?.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [activeBanners?.length]);

  // const goToSlide = (index: number) => {
  //   setCurrentSlide(index);
  // };

  const handleBannerClick = () => {
    const currentBanner = activeBanners?.[currentSlide];
    if (currentBanner?.buttonLink) {
      window.location.href = currentBanner?.buttonLink;
    }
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

  if (!activeBanners?.length) {
    return (
      <div className="relative w-full h-64 md:h-96 lg:h-[500px] bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center">
        <div className="text-center text-white">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">FOXYBD</h1>
          <p className="text-xl md:text-2xl mb-6">
            Electronics & Home Appliances
          </p>
        </div>
      </div>
    );
  }
  const goToSlide = (index: number) => {
    if (index > currentSlide) {
      setSlideDirection("right");
    } else if (index < currentSlide) {
      setSlideDirection("left");
    }
    setCurrentSlide(index);
  };
  const currentBanner = activeBanners?.[currentSlide];

  return (
    <div className="relative w-full h-64 md:h-96 lg:h-[500px] overflow-hidden">
      {/* Clickable Banner Image */}
      <div className="relative w-full h-full">
        {activeBanners?.map((banner, index) => (
          <div
            key={banner.id}
            className={`absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat flex items-center cursor-pointer transition-transform duration-500 ease-in-out ${
              index === currentSlide
                ? "translate-x-0"
                : index < currentSlide
                ? "-translate-x-full"
                : "translate-x-full"
            }`}
            style={{
              backgroundImage: `url(${banner?.imageUrl})`,
            }}
            onClick={handleBannerClick}
          >
            {/* Overlay */}
            <div className="absolute inset-0 bg-black/40"></div>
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
        ))}
      </div>

      {/* Dot Indicators Only - No Arrows */}
      {activeBanners?.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex space-x-3">
          {activeBanners?.map((_, index) => (
            <button
              key={index}
              onClick={(e) => {
                e.stopPropagation();
                goToSlide(index);
              }}
              className={`w-4 h-4 rounded-full transition-all duration-300 ${
                index === currentSlide
                  ? "bg-blue-700 scale-110"
                  : "bg-white/50 hover:bg-white/70"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
