import { useState } from "react";
import { useCart } from "../contexts/cart-context";
import { useAuth } from "../hooks/use-auth";
import { useToast } from "../hooks/use-toast";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { ShoppingCart, Plus } from "lucide-react";

export default function CheckoutTestPage() {
  const { user } = useAuth();
  const { cartItems, subtotal } = useCart();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const addTestProduct = async (productId: number, name: string, price: number) => {
    setLoading(true);
    try {
      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          productId,
          quantity: 1
        })
      });

      if (response.ok) {
        toast({
          title: "Added to cart",
          description: `${name} added successfully`,
        });
        // Refresh the page to update cart state
        window.location.reload();
      } else {
        throw new Error(`Failed to add item: ${response.status}`);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to add ${name} to cart`,
        variant: "destructive",
      });
      console.error('Add to cart error:', error);
    } finally {
      setLoading(false);
    }
  };

  const testCheckout = async () => {
    if (cartItems.length === 0) {
      toast({
        title: "Cart is empty",
        description: "Please add items to cart first",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // Format cart items for backend
      const formattedItems = cartItems.map(item => ({
        product: {
          id: item.product.id,
          name: item.product.name,
          price: item.product.price
        },
        quantity: item.quantity
      }));

      const orderData = {
        shippingAddress: {
          firstName: "Test",
          lastName: "User",
          address: "123 Test Street",
          city: "Dhaka",
          state: "Dhaka",
          postalCode: "1200",
          phone: "01712345678"
        },
        paymentMethod: "card",
        items: formattedItems
      };

      console.log('[CHECKOUT TEST] Submitting order:', orderData);

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(orderData)
      });

      const result = await response.text();
      console.log('[CHECKOUT TEST] Response:', response.status, result);

      if (response.ok) {
        toast({
          title: "Order placed successfully!",
          description: "Checkout completed without errors",
        });
      } else {
        throw new Error(`Checkout failed: ${response.status} - ${result}`);
      }
    } catch (error) {
      toast({
        title: "Checkout failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
      console.error('Checkout test error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Checkout Testing</h1>
          <p className="text-lg text-gray-600">Test the checkout flow with sample products</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Add Products Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Add Test Products
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                onClick={() => addTestProduct(1, "Walton AC", 65999)}
                disabled={loading}
                className="w-full justify-start"
                variant="outline"
              >
                Add Walton AC (৳65,999)
              </Button>
              
              <Button 
                onClick={() => addTestProduct(27, "Samsung TV", 42990)}
                disabled={loading}
                className="w-full justify-start"
                variant="outline"
              >
                Add Samsung 43" TV (৳42,990)
              </Button>
              
              <Button 
                onClick={() => addTestProduct(2, "LG Refrigerator", 89999)}
                disabled={loading}
                className="w-full justify-start"
                variant="outline"
              >
                Add LG Refrigerator (৳89,999)
              </Button>
            </CardContent>
          </Card>

          {/* Cart Status Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                Current Cart ({cartItems.length} items)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {cartItems.length === 0 ? (
                <p className="text-gray-500 py-4">Cart is empty</p>
              ) : (
                <div className="space-y-3">
                  {cartItems.map((item) => (
                    <div key={item.product.id} className="flex justify-between items-center py-2 border-b">
                      <div>
                        <p className="font-medium">{item.product.name}</p>
                        <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-semibold">৳{item.product.price.toLocaleString()}</p>
                    </div>
                  ))}
                  <div className="pt-3 border-t">
                    <div className="flex justify-between items-center font-bold text-lg">
                      <span>Total:</span>
                      <span>৳{subtotal.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* User Info */}
        <Card className="mt-8">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-4">
                Current user: {user ? `${user.firstName} ${user.lastName} (${user.email})` : 'Not logged in'}
              </p>
              
              <Button 
                onClick={testCheckout}
                disabled={loading || cartItems.length === 0}
                className="bg-red-600 hover:bg-red-700 text-white px-8 py-3"
                size="lg"
              >
                {loading ? "Processing..." : "Test Checkout"}
              </Button>
              
              {cartItems.length === 0 && (
                <p className="text-sm text-orange-600 mt-2">
                  Add items to cart before testing checkout
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}