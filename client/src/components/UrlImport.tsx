import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Category } from '@shared/schema';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Link2, CheckCircle, Loader2 } from 'lucide-react';

const urlImportSchema = z.object({
  url: z.string().url('Please enter a valid URL'),
  categoryId: z.string().optional(),
});

type UrlImportFormValues = z.infer<typeof urlImportSchema>;

interface ImportedProduct {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  rating: number;
  numReviews: number;
  featured: boolean;
  categoryId?: number;
  stock: number;
  tags: string[];
}

interface ScrapedData {
  name: string;
  price: number;
  description: string;
  image: string;
  specifications?: Record<string, string>;
  rating?: number;
  reviewCount?: number;
  category?: string;
  brand?: string;
}

interface ImportResponse {
  success: boolean;
  product: ImportedProduct;
  scrapedData: ScrapedData;
}

interface UrlImportProps {
  trigger?: React.ReactNode;
}

export default function UrlImport({ trigger }: UrlImportProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [previewData, setPreviewData] = useState<ImportResponse | null>(null);
  const { toast } = useToast();

  const form = useForm<UrlImportFormValues>({
    resolver: zodResolver(urlImportSchema),
    defaultValues: {
      url: '',
      categoryId: 'auto',
    },
  });

  const { data: categories } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });



  const importMutation = useMutation({
    mutationFn: async (values: UrlImportFormValues): Promise<ImportResponse> => {
      const response = await fetch('/api/admin/import-from-url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          url: values.url,
          categoryId: values.categoryId && values.categoryId !== 'auto' ? parseInt(values.categoryId) : null,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to import product');
      }

      const data = await response.json();
      
      // Ensure we have the expected structure
      if (!data.success || !data.product || !data.scrapedData) {
        throw new Error('Invalid response from server');
      }

      return data as ImportResponse;
    },
    onSuccess: (data: ImportResponse) => {
      setPreviewData(data);
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      toast({
        title: 'Product imported successfully',
        description: `"${data.product.name}" has been added to your catalog.`,
      });
      form.reset();
    },
    onError: (error: Error) => {
      console.error('Import error:', error);
      toast({
        title: 'Import failed',
        description: error.message || 'Failed to import product from URL',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (values: UrlImportFormValues) => {
    setPreviewData(null);
    importMutation.mutate(values);
  };

  const handleClose = () => {
    setIsOpen(false);
    setPreviewData(null);
    form.reset();
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" className="gap-2 bg-white/80 hover:bg-white border-gray-200 px-6 py-3 font-semibold">
            <Link2 className="h-4 w-4" />
            Import from URL
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Import Product from URL</DialogTitle>
          <DialogDescription>
            Import products from external e-commerce websites by pasting their product URLs.
          </DialogDescription>
        </DialogHeader>

        {!previewData ? (
          <div className="space-y-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="url"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product URL</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="https://example.com/product-page"
                          className="font-mono text-sm"
                          disabled={importMutation.isPending}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="categoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category (Optional)</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        defaultValue={field.value}
                        disabled={importMutation.isPending}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Auto-detect category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="auto">Auto-detect</SelectItem>
                          {categories?.map((category) => (
                            <SelectItem key={category.id} value={category.id.toString()}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={handleClose} disabled={importMutation.isPending}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={importMutation.isPending}>
                    {importMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Importing...
                      </>
                    ) : (
                      'Import Product'
                    )}
                  </Button>
                </div>
              </form>
            </Form>


          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="h-5 w-5" />
              <span className="font-medium">Product imported successfully!</span>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {previewData.product.name}
                </CardTitle>
                <CardDescription>
                  Price: ৳{previewData.product.price.toLocaleString()}
                  {previewData.product.compareAtPrice && (
                    <span className="ml-2 line-through text-muted-foreground">
                      ৳{previewData.product.compareAtPrice.toLocaleString()}
                    </span>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4">
                  <img
                    src={previewData.product.image}
                    alt={previewData.product.name}
                    className="w-20 h-20 object-cover rounded-lg"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=80&h=80&fit=crop';
                    }}
                  />
                  <div className="flex-1">
                    <p className="text-sm text-gray-600 line-clamp-3">
                      {previewData.product.description}
                    </p>
                    {previewData.scrapedData.specifications && Object.keys(previewData.scrapedData.specifications).length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs font-medium text-gray-700">Key Specifications:</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {Object.entries(previewData.scrapedData.specifications)
                            .slice(0, 3)
                            .map(([key, value]) => (
                              <Badge key={key} variant="outline" className="text-xs">
                                {key}: {value}
                              </Badge>
                            ))}
                        </div>
                      </div>
                    )}
                    <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                      <span>Rating: {previewData.product.rating}/5</span>
                      <span>•</span>
                      <span>{previewData.product.numReviews} reviews</span>
                      <span>•</span>
                      <span>Stock: {previewData.product.stock}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={handleClose}>
                Close
              </Button>
              <Button onClick={() => {
                setPreviewData(null);
                form.reset();
              }}>
                Import Another Product
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}