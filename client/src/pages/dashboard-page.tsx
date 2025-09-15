import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { Order } from '@shared/schema';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { formatCurrency } from '@/lib/utils';
import { 
  UserCircle, 
  ShoppingBag, 
  Heart, 
  MapPin, 
  LogOut,
  PackageCheck,
  Truck,
  CheckCircle,
  Loader2
} from 'lucide-react';
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

// Form schema for user profile
const userProfileSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  email: z.string().email("Please enter a valid email"),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  postalCode: z.string().optional(),
});

type UserProfileFormValues = z.infer<typeof userProfileSchema>;

interface DashboardPageProps {
  section?: string;
}

export default function DashboardPage({ section = 'account' }: DashboardPageProps) {
  const [, navigate] = useLocation();
  const { user, logoutMutation } = useAuth();
  const { toast } = useToast();
  const [activeView, setActiveView] = useState(section);
  const [isUpdating, setIsUpdating] = useState(false);
  
  // Set active view based on section prop
  useEffect(() => {
    setActiveView(section);
  }, [section]);
  
  // Fetch orders for the user
  const { data: orders, isLoading: isLoadingOrders } = useQuery<Order[]>({
    queryKey: ['/api/orders'],
    queryFn: async () => {
      const res = await fetch('/api/orders', {
        credentials: 'include',
      });
      if (!res.ok) {
        throw new Error('Failed to fetch orders');
      }
      return res.json();
    },
  });
  
  // Form setup for profile
  const form = useForm<UserProfileFormValues>({
    resolver: zodResolver(userProfileSchema),
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
      phone: user?.phone || "",
      address: user?.address || "",
      city: user?.city || "",
      state: user?.state || "",
      postalCode: user?.postalCode || "",
    },
  });
  
  // Update profile when user data changes
  useEffect(() => {
    if (user) {
      form.reset({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.address || "",
        city: user.city || "",
        state: user.state || "",
        postalCode: user.postalCode || "",
      });
    }
  }, [user, form]);
  
  // Handle form submission
  const onSubmit = async (values: UserProfileFormValues) => {
    if (!user) return;
    
    setIsUpdating(true);
    
    try {
      await apiRequest('PUT', `/api/users/${user.id}`, values);
      
      // Update local user data
      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
      
      toast({
        title: "Profile updated",
        description: "Your profile has been updated successfully",
      });
    } catch (error) {
      toast({
        title: "Update failed",
        description: error instanceof Error ? error.message : "Failed to update profile",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };
  
  // Handle logout
  const handleLogout = () => {
    logoutMutation.mutate();
  };
  
  // Format order date
  const formatOrderDate = (dateString: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };
  
  // Get status badge color
  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">Pending</Badge>;
      case 'processing':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-300">Processing</Badge>;
      case 'shipped':
        return <Badge variant="outline" className="bg-indigo-100 text-indigo-800 border-indigo-300">Shipped</Badge>;
      case 'delivered':
        return <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300">Delivered</Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="bg-red-100 text-red-800 border-red-300">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };
  
  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return <Loader2 className="h-8 w-8 text-yellow-500" />;
      case 'processing':
        return <PackageCheck className="h-8 w-8 text-blue-500" />;
      case 'shipped':
        return <Truck className="h-8 w-8 text-indigo-500" />;
      case 'delivered':
        return <CheckCircle className="h-8 w-8 text-green-500" />;
      default:
        return <ShoppingBag className="h-8 w-8 text-gray-500" />;
    }
  };
  
  // If user is null, return null
  if (!user) return null;

  return (
    <section className="bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-12 lg:gap-x-5">
          {/* Sidebar */}
          <aside className="py-6 lg:col-span-3">
            <nav className="space-y-1">
              <a 
                href="#account" 
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/dashboard");
                }}
                className={`${
                  activeView === 'account' 
                    ? 'bg-gray-50 text-primary border-primary' 
                    : 'text-gray-900 hover:bg-gray-50 hover:text-gray-900 border-transparent'
                } group border-l-4 px-3 py-2 flex items-center text-sm font-medium`}
              >
                <UserCircle className={`${
                  activeView === 'account' 
                    ? 'text-primary' 
                    : 'text-gray-400 group-hover:text-gray-500'
                  } mr-3 flex-shrink-0 h-6 w-6`} 
                />
                <span className="truncate">Account</span>
              </a>
              
              <a 
                href="#orders" 
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/dashboard/orders");
                }}
                className={`${
                  activeView === 'orders' 
                    ? 'bg-gray-50 text-primary border-primary' 
                    : 'text-gray-900 hover:bg-gray-50 hover:text-gray-900 border-transparent'
                } group border-l-4 px-3 py-2 flex items-center text-sm font-medium`}
              >
                <ShoppingBag className={`${
                  activeView === 'orders' 
                    ? 'text-primary' 
                    : 'text-gray-400 group-hover:text-gray-500'
                  } mr-3 flex-shrink-0 h-6 w-6`} 
                />
                <span className="truncate">Orders</span>
              </a>
              
              <a 
                href="#wishlist" 
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/dashboard/wishlist");
                }}
                className={`${
                  activeView === 'wishlist' 
                    ? 'bg-gray-50 text-primary border-primary' 
                    : 'text-gray-900 hover:bg-gray-50 hover:text-gray-900 border-transparent'
                } group border-l-4 px-3 py-2 flex items-center text-sm font-medium`}
              >
                <Heart className={`${
                  activeView === 'wishlist' 
                    ? 'text-primary' 
                    : 'text-gray-400 group-hover:text-gray-500'
                  } mr-3 flex-shrink-0 h-6 w-6`} 
                />
                <span className="truncate">Wishlist</span>
              </a>
              
              <a 
                href="#addresses" 
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/dashboard/addresses");
                }}
                className={`${
                  activeView === 'addresses' 
                    ? 'bg-gray-50 text-primary border-primary' 
                    : 'text-gray-900 hover:bg-gray-50 hover:text-gray-900 border-transparent'
                } group border-l-4 px-3 py-2 flex items-center text-sm font-medium`}
              >
                <MapPin className={`${
                  activeView === 'addresses' 
                    ? 'text-primary' 
                    : 'text-gray-400 group-hover:text-gray-500'
                  } mr-3 flex-shrink-0 h-6 w-6`} 
                />
                <span className="truncate">Addresses</span>
              </a>
              
              <a 
                href="#" 
                onClick={(e) => {
                  e.preventDefault();
                  handleLogout();
                }}
                className="text-gray-900 hover:bg-gray-50 hover:text-gray-900 border-transparent group border-l-4 px-3 py-2 flex items-center text-sm font-medium"
              >
                <LogOut className="text-gray-400 group-hover:text-gray-500 mr-3 flex-shrink-0 h-6 w-6" />
                <span className="truncate">Sign out</span>
              </a>
            </nav>
          </aside>
          
          {/* Content area */}
          <div className="space-y-6 sm:px-6 lg:px-0 lg:col-span-9">
            {/* Account */}
            {activeView === 'account' && (
              <div className="shadow sm:rounded-md sm:overflow-hidden">
                <div className="bg-white py-6 px-4 space-y-6 sm:p-6">
                  <div>
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Account Information</h3>
                    <p className="mt-1 text-sm text-gray-500">Update your account details and preferences.</p>
                  </div>
                  
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      <div className="grid grid-cols-6 gap-6">
                        <FormField
                          control={form.control}
                          name="firstName"
                          render={({ field }) => (
                            <FormItem className="col-span-6 sm:col-span-3">
                              <FormLabel>First name</FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="lastName"
                          render={({ field }) => (
                            <FormItem className="col-span-6 sm:col-span-3">
                              <FormLabel>Last name</FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem className="col-span-6 sm:col-span-4">
                              <FormLabel>Email address</FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem className="col-span-6 sm:col-span-3">
                              <FormLabel>Phone number</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Optional" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <Separator className="col-span-6" />
                        
                        <div className="col-span-6">
                          <h4 className="text-md font-medium text-gray-900">Address Information</h4>
                        </div>
                        
                        <FormField
                          control={form.control}
                          name="address"
                          render={({ field }) => (
                            <FormItem className="col-span-6">
                              <FormLabel>Street address</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Optional" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="city"
                          render={({ field }) => (
                            <FormItem className="col-span-6 sm:col-span-2">
                              <FormLabel>City</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Optional" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="state"
                          render={({ field }) => (
                            <FormItem className="col-span-6 sm:col-span-2">
                              <FormLabel>State / Province</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Optional" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="postalCode"
                          render={({ field }) => (
                            <FormItem className="col-span-6 sm:col-span-2">
                              <FormLabel>ZIP / Postal code</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Optional" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <div className="flex justify-end">
                        <Button 
                          type="submit" 
                          className="px-6"
                          disabled={isUpdating}
                        >
                          {isUpdating ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Saving...
                            </>
                          ) : (
                            'Save Changes'
                          )}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </div>
              </div>
            )}
            
            {/* Orders */}
            {activeView === 'orders' && (
              <div className="shadow sm:rounded-md sm:overflow-hidden">
                <div className="bg-white py-6 px-4 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Order History</h3>
                  <p className="mt-1 text-sm text-gray-500">View and track your recent orders.</p>
                  
                  {isLoadingOrders ? (
                    <div className="mt-6 border-t border-gray-200 divide-y divide-gray-200">
                      {[1, 2].map((i) => (
                        <div key={i} className="py-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <Skeleton className="h-5 w-32 mb-2" />
                              <Skeleton className="h-4 w-48" />
                            </div>
                            <Skeleton className="h-6 w-24" />
                          </div>
                          
                          <div className="mt-4 border border-gray-200 rounded-lg overflow-hidden">
                            <div className="p-4 flex items-center">
                              <Skeleton className="flex-shrink-0 w-16 h-16 rounded-md" />
                              <div className="ml-4 flex-1">
                                <Skeleton className="h-5 w-48 mb-2" />
                                <Skeleton className="h-4 w-16" />
                              </div>
                              <Skeleton className="h-5 w-16" />
                            </div>
                          </div>
                          
                          <div className="mt-4 flex justify-between">
                            <Skeleton className="h-5 w-24" />
                            <Skeleton className="h-5 w-32" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : orders && orders.length > 0 ? (
                    <div className="mt-6 border-t border-gray-200 divide-y divide-gray-200">
                      {orders.map((order) => (
                        <div key={order.id} className="py-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="text-sm font-medium text-gray-900">Order #{order.id}</h4>
                              <p className="mt-1 text-sm text-gray-500">Placed on {formatOrderDate(order.createdAt)}</p>
                            </div>
                            {getStatusBadge(order.status)}
                          </div>
                          
                          <div className="mt-4 border border-gray-200 rounded-lg overflow-hidden">
                            <div className="p-4 flex items-center">
                              <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center">
                                {getStatusIcon(order.status)}
                              </div>
                              <div className="ml-4 flex-1">
                                <h5 className="text-sm font-medium text-gray-900">
                                  {order.status === 'pending' ? 'Processing Order' :
                                   order.status === 'processing' ? 'Preparing Shipment' :
                                   order.status === 'shipped' ? 'Order Shipped' :
                                   order.status === 'delivered' ? 'Order Delivered' :
                                   'Order Status'}
                                </h5>
                                <p className="mt-1 text-sm text-gray-500">
                                  {order.status === 'pending' ? 'Your order has been received and is being processed.' :
                                   order.status === 'processing' ? 'Your order is being prepared for shipment.' :
                                   order.status === 'shipped' ? 'Your order is on its way to you.' :
                                   order.status === 'delivered' ? 'Your order has been delivered.' :
                                   'Check back for updates on your order.'}
                                </p>
                              </div>
                            </div>
                          </div>
                          
                          <div className="mt-4 flex justify-between">
                            <span className="text-sm font-medium text-gray-900">Total: {formatCurrency(order.total)}</span>
                            <div>
                              <Button 
                                variant="link" 
                                asChild
                                className="text-sm font-medium text-primary hover:text-primary-dark"
                              >
                                <Link href={`/orders/${order.id}`}>
                                  View Order Details
                                </Link>
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-6 border-t border-gray-200 pt-6 text-center">
                      <ShoppingBag className="mx-auto h-12 w-12 text-gray-400" />
                      <h3 className="mt-2 text-sm font-medium text-gray-900">No orders found</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        You haven't placed any orders yet.
                      </p>
                      <div className="mt-6">
                        <Button asChild>
                          <Link href="/products">Start Shopping</Link>
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Wishlist */}
            {activeView === 'wishlist' && (
              <div className="shadow sm:rounded-md sm:overflow-hidden">
                <div className="bg-white py-6 px-4 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Wishlist</h3>
                  <p className="mt-1 text-sm text-gray-500">Products you've saved for later.</p>
                  
                  <div className="mt-6 border-t border-gray-200 pt-6 text-center">
                    <Heart className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">Your wishlist is empty</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Save items you're interested in for later.
                    </p>
                    <div className="mt-6">
                      <Button asChild>
                        <Link href="/products">Explore Products</Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Addresses */}
            {activeView === 'addresses' && (
              <div className="shadow sm:rounded-md sm:overflow-hidden">
                <div className="bg-white py-6 px-4 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Saved Addresses</h3>
                  <p className="mt-1 text-sm text-gray-500">Manage your shipping and billing addresses.</p>
                  
                  <div className="mt-6 border-t border-gray-200 pt-6 text-center">
                    <MapPin className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No addresses saved</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Add addresses to make checkout faster.
                    </p>
                    <div className="mt-6">
                      <Button>Add New Address</Button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
