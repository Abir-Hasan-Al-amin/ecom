import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Star, User, ShieldCheck, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface Review {
  id: number;
  productId: number;
  userId: number;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  isHelpful: number;
  createdAt: string;
  user: {
    id: number;
    username: string;
    firstName?: string;
    lastName?: string;
  };
}

interface ProductReviewsProps {
  productId: number;
  currentUser?: { id: number } | null;
}

const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  title: z.string().min(1, "Title is required"),
  comment: z.string().min(10, "Comment must be at least 10 characters"),
});

type ReviewFormValues = z.infer<typeof reviewSchema>;

export function ProductReviews({ productId, currentUser }: ProductReviewsProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: reviews = [], isLoading, error, refetch } = useQuery({
    queryKey: ['/api/products', productId, 'reviews'],
    queryFn: () => apiRequest('GET', `/api/products/${productId}/reviews`),
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    staleTime: 0,
  });

  const form = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 5,
      title: "",
      comment: "",
    },
  });

  const createReviewMutation = useMutation({
    mutationFn: (data: ReviewFormValues) => {
      console.log('Submitting review data:', data);
      return apiRequest('POST', `/api/products/${productId}/reviews`, data);
    },
    onSuccess: (data) => {
      console.log('Review submission successful:', data);
      // Force immediate cache invalidation and refetch
      queryClient.removeQueries({ queryKey: ['/api/products', productId, 'reviews'] });
      refetch();
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: "Review submitted successfully!",
        description: "Your review has been posted and will appear shortly.",
      });
    },
    onError: (error: any) => {
      console.error('Review submission error:', error);
      toast({
        title: "Error submitting review",
        description: error.message || "Failed to submit review. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (values: ReviewFormValues) => {
    createReviewMutation.mutate(values);
  };

  const renderStars = (rating: number, interactive = false, onRatingChange?: (rating: number) => void) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating 
                ? 'fill-yellow-400 text-yellow-400' 
                : 'text-gray-300'
            } ${interactive ? 'cursor-pointer hover:text-yellow-400' : ''}`}
            onClick={interactive && onRatingChange ? () => onRatingChange(star) : undefined}
          />
        ))}
      </div>
    );
  };

  const getDisplayName = (user: Review['user']) => {
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    return user.username;
  };

  // Ensure reviews is always an array
  const reviewsArray = Array.isArray(reviews) ? reviews : [];
  
  const averageRating = reviewsArray.length > 0 
    ? reviewsArray.reduce((sum: number, review: Review) => sum + review.rating, 0) / reviewsArray.length 
    : 0;

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-gray-500">Loading reviews...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-bold">Customer Reviews</CardTitle>
            <div className="flex items-center gap-2 mt-2">
              {renderStars(Math.round(averageRating))}
              <span className="text-sm font-medium">
                {averageRating.toFixed(1)} out of 5
              </span>
              <span className="text-sm text-gray-500">
                ({reviewsArray.length} review{reviewsArray.length !== 1 ? 's' : ''})
              </span>
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-2">
            {currentUser ? (
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Write Review
                  </Button>
                </DialogTrigger>
                <DialogContent className="w-full max-w-lg mx-auto">
                  <DialogHeader>
                    <DialogTitle>Write a Review</DialogTitle>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="rating"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Rating</FormLabel>
                            <FormControl>
                              <div className="flex items-center gap-2">
                                {renderStars(field.value, true, field.onChange)}
                                <span className="text-sm text-gray-600 ml-2">
                                  {field.value} star{field.value !== 1 ? 's' : ''}
                                </span>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Review Title</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Summarize your experience..." />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="comment"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Your Review</FormLabel>
                            <FormControl>
                              <Textarea 
                                {...field} 
                                placeholder="Share details about your experience with this product..."
                                rows={4}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="flex justify-end gap-2 pt-4">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsDialogOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button 
                          type="submit" 
                          disabled={createReviewMutation.isPending}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          {createReviewMutation.isPending ? 'Submitting...' : 'Submit Review'}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            ) : (
              <div className="text-center">
                <p className="text-sm text-gray-500 mb-2">Sign in to write a review</p>
                <Button variant="outline" asChild>
                  <a href="/auth">Sign In</a>
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {error && (
          <div className="text-center py-8 text-red-500">
            <div className="mb-2">Failed to load reviews</div>
            <div className="text-sm">Please try refreshing the page</div>
          </div>
        )}
        {!error && reviewsArray.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <div className="mb-2">No reviews yet</div>
            <div className="text-sm">Be the first to review this product!</div>
          </div>
        )}
        {!error && reviewsArray.length > 0 && (
          <div className="space-y-4">
            {reviewsArray.map((review: Review) => (
              <div key={review.id} className="border-b border-gray-200 pb-4 last:border-b-0">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <User className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">
                        {getDisplayName(review.user)}
                      </div>
                      <div className="flex items-center gap-2">
                        {renderStars(review.rating)}
                        {review.isVerifiedPurchase && (
                          <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">
                            <ShieldCheck className="h-3 w-3 mr-1" />
                            Verified Purchase
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500">
                    {format(new Date(review.createdAt), 'MMM d, yyyy')}
                  </div>
                </div>
                
                <div className="ml-13">
                  <h4 className="font-semibold text-gray-900 mb-1">{review.title}</h4>
                  <p className="text-gray-700 text-sm leading-relaxed">{review.comment}</p>
                  {review.isHelpful > 0 && (
                    <div className="mt-2 text-xs text-gray-500">
                      {review.isHelpful} people found this helpful
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}