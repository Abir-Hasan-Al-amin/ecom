import { Star } from 'lucide-react';

interface ReviewStarsProps {
  rating: number;
  className?: string;
  showText?: boolean;
}

export function ReviewStars({ rating, className = "", showText = false }: ReviewStarsProps) {
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-4 w-4 ${
            star <= rating 
              ? 'fill-yellow-400 text-yellow-400' 
              : 'text-gray-300'
          }`}
        />
      ))}
      {showText && (
        <span className="text-sm text-gray-600 ml-1">
          {rating.toFixed(1)} stars
        </span>
      )}
    </div>
  );
}