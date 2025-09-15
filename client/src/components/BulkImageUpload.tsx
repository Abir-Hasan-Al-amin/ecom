import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Upload, X, FileImage, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface BulkImageUploadProps {
  productId: number;
  productName: string;
  onUploadComplete?: () => void;
}

interface FileWithPreview {
  file: File;
  preview: string;
  altText: string;
  isPrimary: boolean;
  id: string;
}

export function BulkImageUpload({ productId, productName, onUploadComplete }: BulkImageUploadProps) {
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Handle file selection
  const handleFileSelect = (selectedFiles: FileList | null) => {
    if (!selectedFiles) return;

    const newFiles: FileWithPreview[] = [];
    
    Array.from(selectedFiles).forEach((file, index) => {
      if (file.type.startsWith('image/')) {
        const preview = URL.createObjectURL(file);
        newFiles.push({
          file,
          preview,
          altText: `${productName} - Image ${files.length + index + 1}`,
          isPrimary: files.length === 0 && index === 0, // First image is primary
          id: Math.random().toString(36).substr(2, 9)
        });
      }
    });

    setFiles(prev => [...prev, ...newFiles]);
  };

  // Remove file from list
  const removeFile = (id: string) => {
    setFiles(prev => {
      const newFiles = prev.filter(f => f.id !== id);
      // If we removed the primary image, make the first remaining image primary
      if (newFiles.length > 0 && !newFiles.some(f => f.isPrimary)) {
        newFiles[0].isPrimary = true;
      }
      return newFiles;
    });
  };

  // Update alt text
  const updateAltText = (id: string, altText: string) => {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, altText } : f));
  };

  // Set primary image
  const setPrimary = (id: string) => {
    setFiles(prev => prev.map(f => ({ ...f, isPrimary: f.id === id })));
  };

  // Convert file to base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  // Upload all files
  const uploadFiles = async () => {
    if (files.length === 0) return;

    setIsUploading(true);
    let successCount = 0;

    try {
      for (let i = 0; i < files.length; i++) {
        const fileData = files[i];
        
        // Convert to base64 or use file upload endpoint
        const base64 = await fileToBase64(fileData.file);
        
        // Send to backend (you can choose to store as base64 or upload to file system)
        const response = await fetch(`/api/products/${productId}/images`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            // Send as base64 image data
            imageData: base64,
            filename: fileData.file.name,
            altText: fileData.altText,
            sortOrder: i + 1,
            isPrimary: fileData.isPrimary
          })
        });

        if (response.ok) {
          successCount++;
        } else {
          console.error(`Failed to upload ${fileData.file.name}`);
        }
      }

      toast({
        title: "Upload Complete!",
        description: `${successCount}/${files.length} images uploaded successfully to ${productName}.`,
      });

      // Clear files after successful upload
      setFiles([]);
      
      // Callback to refresh parent component
      onUploadComplete?.();

    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload Failed",
        description: "Failed to upload images. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const droppedFiles = e.dataTransfer.files;
    handleFileSelect(droppedFiles);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileImage className="h-5 w-5" />
          Bulk Image Upload
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* File Drop Zone */}
        <div
          className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-400 transition-colors"
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-lg font-medium">Drop images here or click to browse</p>
          <p className="text-sm text-gray-500 mt-2">
            Supports: JPG, PNG, GIF, WebP • Max 10MB per file
          </p>
          <Button className="mt-4" variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Choose Files
          </Button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => handleFileSelect(e.target.files)}
          className="hidden"
        />

        {/* File List */}
        {files.length > 0 && (
          <div className="space-y-4">
            <h3 className="font-medium">Selected Images ({files.length})</h3>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {files.map((fileData, index) => (
                <div key={fileData.id} className="flex gap-3 p-3 border rounded-lg bg-gray-50">
                  {/* Image Preview */}
                  <div className="w-16 h-16 flex-shrink-0 relative">
                    <img
                      src={fileData.preview}
                      alt={fileData.altText}
                      className="w-full h-full object-cover rounded"
                    />
                    {fileData.isPrimary && (
                      <div className="absolute -top-1 -right-1">
                        <Badge className="bg-yellow-500 text-white text-xs p-1">
                          <Star className="h-3 w-3" />
                        </Badge>
                      </div>
                    )}
                  </div>

                  {/* File Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{fileData.file.name}</p>
                        <p className="text-xs text-gray-500">
                          {(fileData.file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeFile(fileData.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Alt Text Input */}
                    <div className="mt-2">
                      <Label htmlFor={`alt-${fileData.id}`} className="text-xs">Alt Text</Label>
                      <Input
                        id={`alt-${fileData.id}`}
                        value={fileData.altText}
                        onChange={(e) => updateAltText(fileData.id, e.target.value)}
                        className="mt-1 text-sm"
                        placeholder="Describe this image..."
                      />
                    </div>

                    {/* Primary Toggle */}
                    <div className="mt-2 flex gap-2">
                      <Button
                        size="sm"
                        variant={fileData.isPrimary ? "default" : "outline"}
                        onClick={() => setPrimary(fileData.id)}
                        className="text-xs"
                      >
                        <Star className="h-3 w-3 mr-1" />
                        {fileData.isPrimary ? "Primary" : "Set Primary"}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Upload Button */}
            <div className="flex justify-between items-center pt-4 border-t">
              <p className="text-sm text-gray-600">
                Ready to upload {files.length} image{files.length !== 1 ? 's' : ''}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setFiles([])}
                  disabled={isUploading}
                >
                  Clear All
                </Button>
                <Button
                  onClick={uploadFiles}
                  disabled={isUploading || files.length === 0}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isUploading ? 'Uploading...' : `Upload ${files.length} Image${files.length !== 1 ? 's' : ''}`}
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}