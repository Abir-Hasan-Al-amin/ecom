import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';

export function WishlistDebugger() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [authStatus, setAuthStatus] = useState('checking...');

  // Check authentication status
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch('/api/user', { credentials: 'include' });
        if (res.ok) {
          const userData = await res.json();
          setAuthStatus(`Authenticated: ${userData.username}`);
        } else {
          setAuthStatus('Not authenticated');
        }
      } catch (error) {
        setAuthStatus('Auth check failed');
      }
    };
    checkAuth();
  }, []);

  // Fetch wishlist data
  const { data: wishlist = [], isLoading: wishlistLoading, error: wishlistError } = useQuery({
    queryKey: ['/api/wishlist/products'],
    enabled: !!user,
    queryFn: async () => {
      const res = await fetch('/api/wishlist/products', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch wishlist');
      return await res.json();
    },
    retry: false,
  });

  const testLogin = async () => {
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: 'test@foxybd.com', password: 'password123' })
      });

      if (res.ok) {
        const userData = await res.json();
        setAuthStatus(`Login successful: ${userData.username}`);
        toast({
          title: "Login successful",
          description: `Welcome ${userData.username}!`,
        });
        // Force refetch
        window.location.reload();
      } else {
        const error = await res.text();
        toast({
          title: "Login failed",
          description: error,
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  const addToWishlist = async () => {
    try {
      const res = await fetch('/api/wishlist/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ productId: 1 })
      });

      if (res.ok) {
        toast({
          title: "Added to wishlist",
          description: "Product added successfully",
        });
        // Force refetch
        window.location.reload();
      } else {
        const error = await res.text();
        toast({
          title: "Failed to add",
          description: error,
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Wishlist error:', error);
    }
  };

  return (
    <Card className="max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Wishlist System Status</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p><strong>Frontend User:</strong> {user ? user.username : 'Not logged in'}</p>
          <p><strong>Backend Auth:</strong> {authStatus}</p>
          <p><strong>Wishlist Items:</strong> {wishlistLoading ? 'Loading...' : wishlist.length}</p>
          {wishlistError && <p className="text-red-600">Error: {wishlistError.message}</p>}
        </div>

        <div className="space-y-2">
          <Button onClick={testLogin} className="w-full">
            Login as Test User
          </Button>
          <Button onClick={addToWishlist} className="w-full" disabled={!user}>
            Add Product to Wishlist
          </Button>
        </div>

        {wishlist.length > 0 && (
          <div>
            <h4 className="font-semibold mb-2">Wishlist Items:</h4>
            {wishlist.map((item: any) => (
              <div key={item.id} className="border p-2 rounded mb-2">
                <p className="font-medium">{item.product.name}</p>
                <p className="text-sm text-gray-600">৳{item.product.price}</p>
                <Badge variant="secondary">ID: {item.product.id}</Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}