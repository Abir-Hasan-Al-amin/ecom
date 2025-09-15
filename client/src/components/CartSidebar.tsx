import { useEffect } from 'react';
import { Link } from 'wouter';
import { useCart } from '@/contexts/cart-context';
import { X, Plus, Minus, ShoppingBag, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';

function CartItemSkeleton() {
  return (
    <div className="py-6 flex">
      <Skeleton className="flex-shrink-0 w-24 h-24 rounded-md" />
      <div className="ml-4 flex-1 flex flex-col">
        <div>
          <Skeleton className="h-5 w-32 mb-1" />
          <Skeleton className="h-4 w-16" />
        </div>
        <div className="flex-1 flex items-end justify-between text-sm mt-4">
          <div className="flex items-center">
            <Skeleton className="h-8 w-20" />
          </div>
          <Skeleton className="h-5 w-16" />
        </div>
      </div>
    </div>
  );
}

export default function CartSidebar({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { user } = useAuth();
  const { cartItems, isLoading, subtotal, updateCartItem, removeFromCart, isPending } = useCart();

  // Prevent body scroll when cart is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleQuantityChange = (id: number, currentQuantity: number, change: number) => {
    const newQuantity = currentQuantity + change;
    if (newQuantity < 1) return;
    
    updateCartItem({ id, quantity: newQuantity });
  };

  const estimatedTax = subtotal * 0.1; // 10% tax rate
  const total = subtotal + estimatedTax;

  return (
    <div className="fixed inset-0 overflow-hidden z-50">
      <div className="absolute inset-0 overflow-hidden" onClick={handleOverlayClick}>
        <div className="absolute inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        <section className="absolute inset-y-0 right-0 pl-10 max-w-full flex">
          <div className="relative w-screen max-w-md">
            <div className="h-full flex flex-col bg-white shadow-xl overflow-y-auto">
              <div className="flex-1 py-6 overflow-y-auto px-4 sm:px-6">
                <div className="flex items-start justify-between">
                  <h2 className="text-lg font-medium text-gray-900 flex items-center">
                    <ShoppingBag className="mr-2 h-5 w-5" />
                    Shopping cart
                  </h2>
                  <div className="ml-3 h-7 flex items-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={onClose}
                      className="-m-2 p-2 text-gray-400 hover:text-gray-500"
                    >
                      <span className="sr-only">Close panel</span>
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                </div>

                <div className="mt-8">
                  {!user ? (
                    <div className="py-6">
                      <Card>
                        <CardContent className="p-6">
                          <h3 className="font-medium">Please sign in</h3>
                          <p className="text-sm text-gray-500 mt-2">
                            You need to sign in to view your cart and checkout
                          </p>
                          <Button className="mt-4 w-full" asChild>
                            <Link href="/auth">Sign in</Link>
                          </Button>
                        </CardContent>
                      </Card>
                    </div>
                  ) : isLoading ? (
                    <div className="flow-root">
                      <ul role="list" className="-my-6 divide-y divide-gray-200">
                        {[1, 2, 3].map((i) => (
                          <li key={i}>
                            <CartItemSkeleton />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : cartItems.length === 0 ? (
                    <div className="py-6 text-center">
                      <div className="flex justify-center">
                        <ShoppingBag className="h-12 w-12 text-gray-300" />
                      </div>
                      <h3 className="mt-4 text-lg font-medium text-gray-900">Your cart is empty</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        Start shopping to add items to your cart
                      </p>
                      <div className="mt-6">
                        <Button className="w-full" onClick={onClose}>
                          Continue Shopping
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flow-root">
                      <ul role="list" className="-my-6 divide-y divide-gray-200">
                        {cartItems.map((item) => (
                          <li key={item.id} className="py-6 flex">
                            <div className="flex-shrink-0 w-24 h-24 border border-gray-200 rounded-md overflow-hidden">
                              <img
                                src={item.product.image || '/placeholder-product.png'}
                                alt={item.product.name}
                                className="w-full h-full object-center object-cover"
                              />
                            </div>

                            <div className="ml-4 flex-1 flex flex-col">
                              <div>
                                <div className="flex justify-between text-base font-medium text-gray-900">
                                  <h3>
                                    <Link href={`/products/${item.product.slug}`}>
                                      <a className="hover:text-primary transition-colors">
                                        {item.product.name}
                                      </a>
                                    </Link>
                                  </h3>
                                  <p className="ml-4">{formatCurrency(item.product.price)}</p>
                                </div>
                              </div>
                              <div className="flex-1 flex items-end justify-between text-sm">
                                <div className="flex items-center border rounded-md">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => handleQuantityChange(item.id, item.quantity, -1)}
                                    disabled={isPending}
                                  >
                                    <Minus className="h-3 w-3" />
                                  </Button>
                                  <span className="px-2">{item.quantity}</span>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => handleQuantityChange(item.id, item.quantity, 1)}
                                    disabled={isPending}
                                  >
                                    <Plus className="h-3 w-3" />
                                  </Button>
                                </div>

                                <div className="flex">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="font-medium text-primary hover:text-primary-dark"
                                    onClick={() => removeFromCart(item.id)}
                                    disabled={isPending}
                                  >
                                    Remove
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {user && cartItems.length > 0 && (
                <div className="border-t border-gray-200 py-6 px-4 sm:px-6">
                  <div className="flex justify-between text-base font-medium text-gray-900 mb-4">
                    <p>Subtotal</p>
                    <p>{formatCurrency(subtotal)}</p>
                  </div>
                  
                  <div className="flex justify-between text-sm text-gray-500 mb-4">
                    <p>Estimated Tax</p>
                    <p>{formatCurrency(estimatedTax)}</p>
                  </div>
                  
                  <Separator className="my-2" />
                  
                  <div className="flex justify-between text-lg font-bold text-gray-900 mb-4">
                    <p>Total</p>
                    <p>{formatCurrency(total)}</p>
                  </div>
                  
                  <div className="mt-6">
                    <Button className="w-full flex items-center justify-center" asChild disabled={isPending}>
                      <Link href="/checkout">
                        <span className="flex items-center">
                          Checkout
                          <ExternalLink className="ml-2 h-4 w-4" />
                        </span>
                      </Link>
                    </Button>
                  </div>
                  <div className="mt-6 flex justify-center text-sm text-center text-gray-500">
                    <p>
                      or{' '}
                      <Button
                        variant="link"
                        className="text-primary font-medium"
                        onClick={onClose}
                      >
                        Continue Shopping<span aria-hidden="true"> &rarr;</span>
                      </Button>
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
