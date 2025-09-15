/**
 * Admin API Helper for authenticated requests
 * Handles authentication and error handling for admin panel operations
 */

export class AdminApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = 'AdminApiError';
  }
}

export const adminApi = {
  async uploadImage(productId: number, imageData: {
    imageUrl: string;
    altText: string;
    sortOrder: number;
    isPrimary: boolean;
  }) {
    try {
      console.log('[AdminAPI] Uploading image for product:', productId, imageData);
      
      const response = await fetch(`/api/admin/products/${productId}/images`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(imageData)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new AdminApiError(
          errorData.message || `HTTP ${response.status}: ${response.statusText}`,
          response.status
        );
      }

      const result = await response.json();
      console.log('[AdminAPI] Image upload successful:', result);
      return result;
    } catch (error) {
      console.error('[AdminAPI] Image upload failed:', error);
      if (error instanceof AdminApiError) {
        throw error;
      }
      throw new AdminApiError(`Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`, 500);
    }
  },

  async deleteImage(productId: number, imageId: number) {
    try {
      console.log('[AdminAPI] Deleting image:', imageId, 'for product:', productId);
      
      const response = await fetch(`/api/products/${productId}/images/${imageId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new AdminApiError(
          errorData.message || `HTTP ${response.status}: ${response.statusText}`,
          response.status
        );
      }

      console.log('[AdminAPI] Image deletion successful');
      return true;
    } catch (error) {
      console.error('[AdminAPI] Image deletion failed:', error);
      if (error instanceof AdminApiError) {
        throw error;
      }
      throw new AdminApiError(`Deletion failed: ${error instanceof Error ? error.message : 'Unknown error'}`, 500);
    }
  }
};