import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { 
  Activity, 
  Users, 
  ShoppingCart, 
  TrendingUp, 
  Database, 
  Server, 
  Clock,
  MemoryStick,
  Cpu,
  HardDrive,
  Wifi,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  XCircle
} from 'lucide-react';

interface SystemMetrics {
  timestamp: string;
  cpu: number;
  memory: number;
  disk: number;
  network: number;
  activeUsers: number;
  responseTime: number;
  errorRate: number;
  throughput: number;
}

interface DatabaseMetrics {
  totalQueries: number;
  slowQueries: number;
  activeConnections: number;
  cacheHitRate: number;
  queryPerformance: Array<{
    operation: string;
    avgTime: number;
    count: number;
  }>;
}

interface BusinessMetrics {
  totalOrders: number;
  totalRevenue: number;
  activeUsers: number;
  conversionRate: number;
  popularProducts: Array<{
    name: string;
    views: number;
    sales: number;
  }>;
  categoryPerformance: Array<{
    category: string;
    revenue: number;
    orders: number;
  }>;
}

interface RealTimeMetrics {
  currentUsers: number;
  requestsPerMinute: number;
  averageResponseTime: number;
  systemStatus: 'healthy' | 'warning' | 'critical';
  uptime: string;
  lastUpdated: string;
}

export function AnalyticsDashboard() {
  const [realTimeData, setRealTimeData] = useState<SystemMetrics[]>([]);
  const [isAutoRefresh, setIsAutoRefresh] = useState(true);

  // Fetch real-time system metrics from your FOXYBD platform
  const { data: systemMetrics, refetch: refetchSystem } = useQuery<RealTimeMetrics>({
    queryKey: ['/api/analytics/real-time'],
    refetchInterval: isAutoRefresh ? 5000 : false, // Refresh every 5 seconds
    enabled: true,
  });

  // Fetch database performance metrics from PostgreSQL
  const { data: dbMetrics, refetch: refetchDb } = useQuery<DatabaseMetrics>({
    queryKey: ['/api/analytics/database'],
    refetchInterval: isAutoRefresh ? 10000 : false, // Refresh every 10 seconds
    enabled: true,
  });

  // Fetch business analytics from actual system data
  const { data: businessMetrics, refetch: refetchBusiness } = useQuery<BusinessMetrics>({
    queryKey: ['/api/analytics/business'],
    refetchInterval: isAutoRefresh ? 30000 : false, // Refresh every 30 seconds
    enabled: true,
  });

  // Fetch historical performance data
  const { data: historicalData } = useQuery<SystemMetrics[]>({
    queryKey: ['/api/analytics/historical'],
    refetchInterval: isAutoRefresh ? 60000 : false, // Refresh every minute
    enabled: true,
  });

  // Fetch current products count for real data display
  const { data: products } = useQuery<any[]>({
    queryKey: ['/api/products'],
    refetchInterval: isAutoRefresh ? 15000 : false, // Refresh every 15 seconds
  });

  // Fetch categories for real data
  const { data: categories } = useQuery({
    queryKey: ['/api/categories'],
    refetchInterval: isAutoRefresh ? 15000 : false,
  });

  // Fetch orders for real data
  const { data: orders } = useQuery({
    queryKey: ['/api/admin/orders'],
    refetchInterval: isAutoRefresh ? 15000 : false,
  });

  // Fetch users for real data
  const { data: users } = useQuery({
    queryKey: ['/api/admin/users'],
    refetchInterval: isAutoRefresh ? 15000 : false,
  });

  const { toast } = useToast();



  // Update real-time chart data
  useEffect(() => {
    if (systemMetrics && historicalData) {
      const newData = [...(historicalData || [])];
      if (newData.length > 20) {
        newData.shift(); // Keep only last 20 data points
      }
      setRealTimeData(newData);
    }
  }, [systemMetrics, historicalData]);

  const handleRefreshAll = () => {
    refetchSystem();
    refetchDb();
    refetchBusiness();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-600';
      case 'warning': return 'text-yellow-600';
      case 'critical': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      case 'critical': return <XCircle className="w-5 h-5 text-red-600" />;
      default: return <Activity className="w-5 h-5 text-gray-600" />;
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Real-Time Analytics & Performance</h1>
          <p className="text-gray-600 mt-1">Live system monitoring and business metrics</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={isAutoRefresh ? "default" : "secondary"}>
            {isAutoRefresh ? 'Auto-Refresh ON' : 'Auto-Refresh OFF'}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsAutoRefresh(!isAutoRefresh)}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            {isAutoRefresh ? 'Disable' : 'Enable'} Auto-Refresh
          </Button>
          <Button onClick={handleRefreshAll} size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh All
          </Button>
        </div>
      </div>

      {/* System Status Overview */}
      {systemMetrics && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {getStatusIcon(systemMetrics.systemStatus)}
              System Status
              <Badge variant={systemMetrics.systemStatus === 'healthy' ? 'default' : 'destructive'}>
                {systemMetrics.systemStatus.toUpperCase()}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{systemMetrics.currentUsers}</div>
                <div className="text-sm text-gray-600">Active Users</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{systemMetrics.requestsPerMinute}</div>
                <div className="text-sm text-gray-600">Requests/Min</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{systemMetrics.averageResponseTime}ms</div>
                <div className="text-sm text-gray-600">Avg Response</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-indigo-600">{systemMetrics.uptime}</div>
                <div className="text-sm text-gray-600">Uptime</div>
              </div>
            </div>
            <div className="mt-4 text-xs text-gray-500">
              Last updated: {new Date(systemMetrics.lastUpdated).toLocaleString()}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Real-Time Performance Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CPU & Memory Usage */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cpu className="w-5 h-5" />
              System Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={realTimeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="timestamp" 
                  tickFormatter={(value) => new Date(value).toLocaleTimeString()} 
                />
                <YAxis domain={[0, 100]} />
                <Tooltip 
                  labelFormatter={(value) => new Date(value).toLocaleString()}
                  formatter={(value, name) => [`${value}%`, name]}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="cpu" 
                  stroke="#8884d8" 
                  name="CPU Usage"
                  strokeWidth={2}
                />
                <Line 
                  type="monotone" 
                  dataKey="memory" 
                  stroke="#82ca9d" 
                  name="Memory Usage"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Network & Response Time */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wifi className="w-5 h-5" />
              Network Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={realTimeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="timestamp" 
                  tickFormatter={(value) => new Date(value).toLocaleTimeString()} 
                />
                <YAxis />
                <Tooltip 
                  labelFormatter={(value) => new Date(value).toLocaleString()}
                />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="responseTime" 
                  stackId="1"
                  stroke="#ffc658" 
                  fill="#ffc658"
                  name="Response Time (ms)"
                />
                <Area 
                  type="monotone" 
                  dataKey="throughput" 
                  stackId="2"
                  stroke="#ff7300" 
                  fill="#ff7300"
                  name="Throughput"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Database Performance */}
      {dbMetrics && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="w-5 h-5" />
                Database Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span>Cache Hit Rate</span>
                  <div className="flex items-center gap-2">
                    <Progress value={dbMetrics.cacheHitRate} className="w-20" />
                    <span className="text-sm font-medium">{dbMetrics.cacheHitRate}%</span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-xl font-bold text-blue-600">{dbMetrics.totalQueries}</div>
                    <div className="text-xs text-gray-600">Total Queries</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-red-600">{dbMetrics.slowQueries}</div>
                    <div className="text-xs text-gray-600">Slow Queries</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-green-600">{dbMetrics.activeConnections}</div>
                    <div className="text-xs text-gray-600">Active Connections</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Query Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={dbMetrics.queryPerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="operation" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="avgTime" fill="#8884d8" name="Avg Time (ms)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Business Metrics */}
      {businessMetrics && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Business Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span>Total Orders</span>
                  <span className="font-bold">{businessMetrics.totalOrders}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Revenue</span>
                  <span className="font-bold">৳{businessMetrics.totalRevenue.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Active Users</span>
                  <span className="font-bold">{businessMetrics.activeUsers}</span>
                </div>
                <div className="flex justify-between">
                  <span>Conversion Rate</span>
                  <span className="font-bold">{businessMetrics.conversionRate}%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Category Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={businessMetrics.categoryPerformance}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="revenue"
                    label={({ category, revenue }) => `${category}: ৳${revenue}`}
                  >
                    {businessMetrics.categoryPerformance.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Popular Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {businessMetrics.popularProducts.map((product, index) => (
                  <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <div>
                      <div className="font-medium text-sm">{product.name}</div>
                      <div className="text-xs text-gray-600">{product.views} views</div>
                    </div>
                    <Badge variant="secondary">{product.sales} sales</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* System Health Indicators */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="w-5 h-5" />
            System Health Indicators
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <MemoryStick className="w-8 h-8 mx-auto mb-2 text-blue-600" />
              <div className="text-sm text-gray-600">Memory</div>
              <div className="text-lg font-bold">
                {realTimeData.length > 0 ? `${realTimeData[realTimeData.length - 1]?.memory || 0}%` : '0%'}
              </div>
            </div>
            <div className="text-center">
              <HardDrive className="w-8 h-8 mx-auto mb-2 text-green-600" />
              <div className="text-sm text-gray-600">Disk Usage</div>
              <div className="text-lg font-bold">
                {realTimeData.length > 0 ? `${realTimeData[realTimeData.length - 1]?.disk || 0}%` : '0%'}
              </div>
            </div>
            <div className="text-center">
              <Wifi className="w-8 h-8 mx-auto mb-2 text-purple-600" />
              <div className="text-sm text-gray-600">Network</div>
              <div className="text-lg font-bold">
                {realTimeData.length > 0 ? `${realTimeData[realTimeData.length - 1]?.network || 0}%` : '0%'}
              </div>
            </div>
            <div className="text-center">
              <Clock className="w-8 h-8 mx-auto mb-2 text-orange-600" />
              <div className="text-sm text-gray-600">Error Rate</div>
              <div className="text-lg font-bold">
                {realTimeData.length > 0 ? `${realTimeData[realTimeData.length - 1]?.errorRate || 0}%` : '0%'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}