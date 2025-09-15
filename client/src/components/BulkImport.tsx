import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Upload, FileText, Download, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import Papa from 'papaparse';

interface BulkImportProps {
  onImportComplete: () => void;
}

export default function BulkImport({ onImportComplete }: BulkImportProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [jsonData, setJsonData] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Sample data for download template
  const sampleData = [
    {
      name: "Samsung Galaxy A54 5G 128GB",
      description: "Mid-range 5G smartphone with excellent camera",
      price: 42999,
      compareAtPrice: 47999,
      image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97",
      categoryId: 6,
      inStock: true,
      rating: 4.4,
      reviewCount: 267,
      isFeatured: true,
      isNew: false,
      isSale: true
    },
    {
      name: "Walton WSI-KRYPTON-18C 1.5 Ton Inverter AC",
      description: "Energy-efficient 1.5 ton inverter AC from Bangladesh's leading brand",
      price: 65999,
      compareAtPrice: 72999,
      image: "https://images.unsplash.com/photo-1631545806559-ad64a9e97208",
      categoryId: 1,
      inStock: true,
      rating: 4.3,
      reviewCount: 245,
      isFeatured: true,
      isNew: false,
      isSale: true
    }
  ];

  const downloadTemplate = () => {
    const csvContent = Papa.unparse(sampleData);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', 'product_import_template.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const downloadJsonTemplate = () => {
    const jsonContent = JSON.stringify(sampleData, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', 'product_import_template.json');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      
      if (fileExtension === 'csv') {
        Papa.parse(file, {
          header: true,
          complete: async (results) => {
            await processData(results.data);
          },
          error: (error) => {
            toast({
              title: "CSV Parse Error",
              description: error.message,
              variant: "destructive"
            });
            setIsUploading(false);
          }
        });
      } else if (fileExtension === 'json') {
        const text = await file.text();
        const data = JSON.parse(text);
        await processData(Array.isArray(data) ? data : [data]);
      } else {
        throw new Error('Unsupported file format. Please use CSV or JSON.');
      }
    } catch (error) {
      toast({
        title: "File Upload Error",
        description: error instanceof Error ? error.message : "Failed to process file",
        variant: "destructive"
      });
      setIsUploading(false);
    }
  };

  const processData = async (data: any[]) => {
    try {
      // Simulate progress
      for (let i = 0; i <= 50; i += 10) {
        setUploadProgress(i);
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      // Clean and validate data
      const cleanedData = data.map(item => ({
        name: item.name || '',
        description: item.description || '',
        price: parseFloat(item.price) || 0,
        compareAtPrice: item.compareAtPrice ? parseFloat(item.compareAtPrice) : null,
        image: item.image || '',
        categoryId: parseInt(item.categoryId) || 1,
        inStock: item.inStock === true || item.inStock === 'true',
        rating: parseFloat(item.rating) || 0,
        reviewCount: parseInt(item.reviewCount) || 0,
        isFeatured: item.isFeatured === true || item.isFeatured === 'true',
        isNew: item.isNew === true || item.isNew === 'true',
        isSale: item.isSale === true || item.isSale === 'true'
      })).filter(item => item.name && item.price > 0);

      setUploadProgress(75);

      // Send to API
      const response = await fetch('/api/admin/products/bulk-import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(cleanedData)
      });

      setUploadProgress(100);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Import failed');
      }

      const result = await response.json();
      
      toast({
        title: "Import Successful",
        description: `Successfully imported ${result.total || cleanedData.length} products`
      });

      setIsDialogOpen(false);
      onImportComplete();
      
    } catch (error) {
      toast({
        title: "Import Failed",
        description: error instanceof Error ? error.message : "Failed to import products",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleJsonImport = async () => {
    if (!jsonData.trim()) {
      toast({
        title: "No Data",
        description: "Please enter JSON data to import",
        variant: "destructive"
      });
      return;
    }

    try {
      const data = JSON.parse(jsonData);
      await processData(Array.isArray(data) ? data : [data]);
      setJsonData('');
    } catch (error) {
      toast({
        title: "JSON Parse Error",
        description: "Invalid JSON format",
        variant: "destructive"
      });
    }
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          className="flex items-center gap-2 bg-white/80 hover:bg-white border-gray-200 px-6 py-3 font-semibold"
        >
          <Upload className="h-4 w-4" />
          Bulk Import
        </Button>
      </DialogTrigger>
      <DialogContent className="w-full max-w-2xl max-h-[85vh] overflow-y-auto mx-auto">
        <DialogHeader>
          <DialogTitle>Bulk Import Products</DialogTitle>
          <DialogDescription>
            Import multiple products using CSV, JSON files, or direct JSON input
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Template Download */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Download Templates</CardTitle>
              <CardDescription>
                Download sample templates to see the required format
              </CardDescription>
            </CardHeader>
            <CardContent className="flex gap-2">
              <Button variant="outline" size="sm" onClick={downloadTemplate}>
                <Download className="h-4 w-4 mr-2" />
                CSV Template
              </Button>
              <Button variant="outline" size="sm" onClick={downloadJsonTemplate}>
                <Download className="h-4 w-4 mr-2" />
                JSON Template
              </Button>
            </CardContent>
          </Card>

          {/* File Upload */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Upload File</CardTitle>
              <CardDescription>
                Select a CSV or JSON file containing product data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Input
                ref={fileInputRef}
                type="file"
                accept=".csv,.json"
                onChange={handleFileUpload}
                disabled={isUploading}
              />
              {isUploading && (
                <div className="mt-2">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Uploading...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* JSON Input */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Direct JSON Input</CardTitle>
              <CardDescription>
                Paste JSON data directly for immediate import
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                placeholder="Paste your JSON data here..."
                value={jsonData}
                onChange={(e) => setJsonData(e.target.value)}
                rows={8}
                className="font-mono text-sm"
              />
              <Button 
                onClick={handleJsonImport} 
                disabled={isUploading || !jsonData.trim()}
                className="w-full"
              >
                <FileText className="h-4 w-4 mr-2" />
                Import JSON Data
              </Button>
            </CardContent>
          </Card>

          {/* Format Guide */}
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>Required fields:</strong> name, price, categoryId<br />
              <strong>Optional fields:</strong> description, compareAtPrice, image, inStock, rating, reviewCount, isFeatured, isNew, isSale
            </AlertDescription>
          </Alert>
        </div>
      </DialogContent>
    </Dialog>
  );
}