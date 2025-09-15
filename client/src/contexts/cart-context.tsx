import { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { AddToCartData, CartItemWithProduct, UpdateCartItemData } from '@shared/schema';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';

interface CartContextType {
  cartItems: CartItemWithProduct[];
  isLoading: boolean;
  addToCart: (data: AddToCartData) => void;
  updateCartItem: (data: UpdateCartItemData) => void;
  removeFromCart: (id: number) => void;
  clearCart: () => void;
  subtotal: number;
  totalItems: number;
  isPending: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [subtotal, setSubtotal] = useState(0);
  const [totalItems, setTotalItems] = useState(0);

  // Fetch cart items if user is logged in
  const { data: cartItems = [], isLoading } = useQuery<CartItemWithProduct[]>({
    queryKey: ['/api/cart'],
    queryFn: async ({ queryKey }) => {
      if (!user) return [];
      
      try {
        const res = await fetch(queryKey[0] as string, {
          credentials: "include",
        });
        
        if (!res.ok) {
          const text = await res.text();
          throw new Error(`${res.status}: ${text || res.statusText}`);
        }
        
        return await res.json();
      } catch (error) {
        console.error('Error fetching cart:', error);
        return [];
      }
    },
    enabled: !!user,
  });

  // Calculate subtotal and total items whenever cart changes
  useEffect(() => {
    if (cartItems) {
      const newSubtotal = cartItems.reduce(
        (total, item) => total + item.product.price * item.quantity,
        0
      );
      const newTotalItems = cartItems.reduce(
        (total, item) => total + item.quantity,
        0
      );
      
      setSubtotal(newSubtotal);
      setTotalItems(newTotalItems);
    }
  }, [cartItems]);

  // Add to cart mutation
  const addToCartMutation = useMutation({
    mutationFn: async (data: AddToCartData) => {
      const res = await apiRequest('POST', '/api/cart/add', data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
      toast({
        title: 'Added to cart',
        description: 'The item has been added to your cart.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: `Failed to add item to cart: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  // Update cart item mutation
  const updateCartItemMutation = useMutation({
    mutationFn: async ({ id, quantity }: UpdateCartItemData) => {
      const res = await apiRequest('PUT', `/api/cart/${id}`, { quantity });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: `Failed to update cart: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  // Remove from cart mutation
  const removeFromCartMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest('DELETE', `/api/cart/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
      toast({
        title: 'Removed from cart',
        description: 'The item has been removed from your cart.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: `Failed to remove item from cart: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  // Clear cart mutation
  const clearCartMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('DELETE', '/api/cart');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
      toast({
        title: 'Cart cleared',
        description: 'Your cart has been cleared.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: `Failed to clear cart: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  // Function to add item to cart
  const addToCart = (data: AddToCartData) => {
    if (!user) {
      toast({
        title: 'Authentication required',
        description: 'Please log in to add items to your cart.',
        variant: 'destructive',
      });
      return;
    }
    addToCartMutation.mutate(data);
  };

  // Function to update cart item
  const updateCartItem = (data: UpdateCartItemData) => {
    updateCartItemMutation.mutate(data);
  };

  // Function to remove item from cart
  const removeFromCart = (id: number) => {
    removeFromCartMutation.mutate(id);
  };

  // Function to clear cart
  const clearCart = () => {
    clearCartMutation.mutate();
  };

  // Check if any mutation is pending
  const isPending = 
    addToCartMutation.isPending || 
    updateCartItemMutation.isPending || 
    removeFromCartMutation.isPending || 
    clearCartMutation.isPending;

  return (
    <CartContext.Provider
      value={{
        cartItems: cartItems || [],
        isLoading,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        subtotal,
        totalItems,
        isPending,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
