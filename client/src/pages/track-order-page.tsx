import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Package, 
  Truck, 
  MapPin, 
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  Search
} from 'lucide-react';
import { format } from 'date-fns';
import { apiRequest } from '@/lib/queryClient';

interface TrackingInfo {
  orderNumber: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
  estimatedDelivery?: string;
  trackingNumber?: string;
  shippingAddress: string;
  statusHistory: Array<{
    status: string;
    timestamp: string;
    description: string;
    location?: string;
  }>;
}

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: trackingInfo, isLoading, error, refetch } = useQuery({
    queryKey: ['/api/track', searchQuery],
    queryFn: () => apiRequest('GET', `/api/track/${searchQuery}`),
    enabled: !!searchQuery,
    retry: false,
  });

  const handleTrackOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderNumber.trim()) {
      setSearchQuery(orderNumber.trim());
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'processing':
        return <Package className="h-5 w-5 text-blue-500" />;
      case 'shipped':
        return <Truck className="h-5 w-5 text-purple-500" />;
      case 'delivered':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'cancelled':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Package className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'shipped':
        return 'bg-purple-100 text-purple-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Track Your Order</h1>
          <p className="text-gray-600">Enter your order number to track your shipment</p>
        </div>

        {/* Search Form */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <form onSubmit={handleTrackOrder} className="flex gap-4">
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="Enter your order number (e.g., ORD-2025-001)"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  className="w-full"
                />
              </div>
              <Button 
                type="submit" 
                disabled={!orderNumber.trim() || isLoading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Search className="h-4 w-4 mr-2" />
                {isLoading ? 'Tracking...' : 'Track Order'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Error State */}
        {error && (
          <Card className="mb-8">
            <CardContent className="p-6 text-center">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Order Not Found</h3>
              <p className="text-gray-600 mb-4">
                We couldn't find an order with that number. Please check your order number and try again.
              </p>
              <p className="text-sm text-gray-500">
                Order numbers are usually in the format: ORD-YYYY-XXX
              </p>
            </CardContent>
          </Card>
        )}

        {/* Tracking Results */}
        {trackingInfo && (
          <div className="space-y-6">
            {/* Order Summary */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Order #{trackingInfo.orderNumber}
                  </CardTitle>
                  <Badge className={getStatusColor(trackingInfo.status)}>
                    {trackingInfo.status.charAt(0).toUpperCase() + trackingInfo.status.slice(1)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <div className="text-sm font-medium text-gray-500">Order Date</div>
                    <div className="text-sm text-gray-900">
                      {format(new Date(trackingInfo.createdAt), 'MMM d, yyyy')}
                    </div>
                  </div>
                  
                  {trackingInfo.trackingNumber && (
                    <div>
                      <div className="text-sm font-medium text-gray-500">Tracking Number</div>
                      <div className="text-sm text-gray-900 font-mono">
                        {trackingInfo.trackingNumber}
                      </div>
                    </div>
                  )}
                  
                  {trackingInfo.estimatedDelivery && (
                    <div>
                      <div className="text-sm font-medium text-gray-500">Estimated Delivery</div>
                      <div className="text-sm text-gray-900">
                        {format(new Date(trackingInfo.estimatedDelivery), 'MMM d, yyyy')}
                      </div>
                    </div>
                  )}
                </div>

                <Separator />

                <div>
                  <div className="text-sm font-medium text-gray-500 mb-2">Shipping Address</div>
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                    <div className="text-sm text-gray-900">
                      {trackingInfo.shippingAddress}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tracking Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="h-5 w-5" />
                  Tracking History
                </CardTitle>
              </CardHeader>
              <CardContent>
                {trackingInfo.statusHistory && trackingInfo.statusHistory.length > 0 ? (
                  <div className="space-y-4">
                    {trackingInfo.statusHistory
                      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                      .map((update, index) => (
                        <div key={index} className="flex items-start gap-4">
                          <div className="flex-shrink-0">
                            {getStatusIcon(update.status)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <h4 className="font-medium text-gray-900">
                                {update.status.charAt(0).toUpperCase() + update.status.slice(1)}
                              </h4>
                              <div className="flex items-center gap-1 text-sm text-gray-500">
                                <Calendar className="h-3 w-3" />
                                {format(new Date(update.timestamp), 'MMM d, yyyy h:mm a')}
                              </div>
                            </div>
                            <p className="text-sm text-gray-600 mt-1">
                              {update.description}
                            </p>
                            {update.location && (
                              <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                                <MapPin className="h-3 w-3" />
                                {update.location}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Clock className="h-8 w-8 mx-auto mb-3 text-gray-400" />
                    <p>No tracking updates yet</p>
                    <p className="text-sm">Check back later for tracking information</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Help Section */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Need Help?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-gray-600 space-y-2">
              <p>• Order numbers can be found in your confirmation email</p>
              <p>• Tracking information is updated every few hours</p>
              <p>• For urgent inquiries, please contact our customer support</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}