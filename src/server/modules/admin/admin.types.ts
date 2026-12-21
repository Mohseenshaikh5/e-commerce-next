import 'server-only';

export interface AdminSalesDayPoint {
  day: string;
  revenue: number;
  label: string;
}

export interface AdminLowStockItem {
  id: string;
  productId: string;
  slug: string;
  name: string;
  subtitle: string;
  leftCount: number;
}

export interface AdminAnalyticsDto {
  period: string;
  totalProducts: number;
  totalCustomers: number;
  ordersCount: number;
  revenue: number;
  pendingShipments: number;
  lowStockCount: number;
  totalRevenue7d: number;
  averageOrderValue: number;
  salesLast7Days: AdminSalesDayPoint[];
  lowStockItems: AdminLowStockItem[];
}

export interface AdminCustomerDto {
  id: string;
  name: string;
  email: string;
  phone: string;
  orders: number;
  totalSpent: number;
  location: string;
}
