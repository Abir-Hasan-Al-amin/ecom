import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

export function AuthTestComponent() {
  const [email, setEmail] = useState('test@foxybd.com');
  const [password, setPassword] = useState('password123');
  const [user, setUser] = useState<any>(null);
  const [wishlist, setWishlist] = useState<any[]>([]);
  const { toast } = useToast();

  const handleLogin = async () => {
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password })
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
        toast({
          title: "Login successful",
          description: `Welcome ${userData.username}!`,
        });
        
        // Load wishlist after login
        loadWishlist();
      } else {
        toast({
          title: "Login failed",
          description: "Invalid credentials",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  const loadWishlist = async () => {
    try {
      const response = await fetch('/api/wishlist/products', {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        setWishlist(data);
      }
    } catch (error) {
      console.error('Wishlist error:', error);
    }
  };

  const addToWishlist = async (productId: number) => {
    try {
      const response = await fetch('/api/wishlist/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ productId })
      });

      if (response.ok) {
        toast({
          title: "Added to wishlist",
          description: "Product added successfully",
        });
        loadWishlist();
      }
    } catch (error) {
      console.error('Add to wishlist error:', error);
    }
  };

  return (
    <div className="max-w-md mx-auto p-4 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Authentication Test</CardTitle>
          <CardDescription>Test login and wishlist functionality</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!user ? (
            <>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <Button onClick={handleLogin} className="w-full">
                Login
              </Button>
            </>
          ) : (
            <>
              <div>
                <p>Logged in as: {user.username}</p>
                <p>Email: {user.email}</p>
              </div>
              <Button onClick={() => addToWishlist(1)} className="w-full">
                Add Product 1 to Wishlist
              </Button>
              <div>
                <h3>Wishlist ({wishlist.length} items):</h3>
                {wishlist.map(item => (
                  <div key={item.id} className="border p-2 rounded">
                    <p>{item.product.name}</p>
                    <p>৳{item.product.price}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}