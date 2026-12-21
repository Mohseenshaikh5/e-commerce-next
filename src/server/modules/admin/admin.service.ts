import 'server-only';
import { OrderStatus } from '@prisma/client';
import { adminRepository, AdminRepository } from './admin.repository';
import { AdminAnalyticsDto, AdminCustomerDto } from './admin.types';

function formatCompactInr(rupees: number): string {
  if (rupees >= 1000) {
    return `₹${(rupees / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return `₹${rupees}`;
}

export class AdminService {
  constructor(private readonly repository: AdminRepository = adminRepository) {}

  async getDashboardAnalytics(period = 'All time'): Promise<AdminAnalyticsDto> {
    const now = new Date();
    let sinceDate: Date | null = null;

    if (period === 'Today') {
      sinceDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (period === 'This week') {
      sinceDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (period === 'This month') {
      sinceDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    const [
      periodOrders,
      allOrders,
      pendingShipments,
      lowStockProducts,
      totalProducts,
      totalCustomers,
    ] = await Promise.all([
      this.repository.findOrdersSince(sinceDate),
      this.repository.findOrdersSince(null),
      this.repository.countPendingOrders(),
      this.repository.findLowStockProducts(),
      this.repository.countTotalProducts(),
      this.repository.countTotalCustomers(),
    ]);

    const nonCancelledPeriod = periodOrders.filter(
      (o) => o.status !== OrderStatus.CANCELLED
    );
    const revenue = Math.round(
      nonCancelledPeriod.reduce((sum, o) => sum + o.totalAmountPaise, 0) / 100
    );

    const nonCancelledAll = allOrders.filter(
      (o) => o.status !== OrderStatus.CANCELLED
    );
    const totalRevenue7d = Math.round(
      nonCancelledAll.reduce((sum, o) => sum + o.totalAmountPaise, 0) / 100
    );
    const averageOrderValue =
      nonCancelledAll.length > 0
        ? Math.round(totalRevenue7d / nonCancelledAll.length)
        : 0;

    // Group recent orders across 7 days (using the latest order's date or today as anchor if recent orders exist)
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const anchorDate =
      allOrders.length > 0 &&
      now.getTime() - allOrders[0].createdAt.getTime() > 7 * 24 * 60 * 60 * 1000
        ? allOrders[0].createdAt
        : now;

    const buckets = new Map<string, number>();
    const orderedKeys: string[] = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(anchorDate.getTime() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().split('T')[0];
      orderedKeys.push(key);
      buckets.set(key, 0);
    }

    for (const o of nonCancelledAll) {
      const key = o.createdAt.toISOString().split('T')[0];
      if (buckets.has(key)) {
        buckets.set(key, (buckets.get(key) || 0) + Math.round(o.totalAmountPaise / 100));
      }
    }

    const salesLast7Days = orderedKeys.map((key) => {
      const d = new Date(key);
      const rev = buckets.get(key) || 0;
      return {
        day: dayNames[d.getUTCDay()],
        revenue: rev,
        label: formatCompactInr(rev),
      };
    });

    const lowStockItems = lowStockProducts.map((p) => {
      const def = p.variants[0];
      return {
        id: p.id,
        productId: p.id,
        slug: p.slug,
        name: p.name,
        subtitle: p.subtitle || def?.title || '',
        leftCount: def?.inventory?.quantity ?? 0,
      };
    });

    return {
      period,
      totalProducts,
      totalCustomers,
      ordersCount: periodOrders.length,
      revenue,
      pendingShipments,
      lowStockCount: lowStockItems.length,
      totalRevenue7d,
      averageOrderValue,
      salesLast7Days,
      lowStockItems,
    };
  }

  async listCustomers(): Promise<AdminCustomerDto[]> {
    const users = await this.repository.findCustomersWithOrders();

    return users.map((u) => {
      const nonCancelled = u.orders.filter(
        (o) => o.status !== OrderStatus.CANCELLED
      );
      const totalSpent = Math.round(
        nonCancelled.reduce((sum, o) => sum + o.totalAmountPaise, 0) / 100
      );

      const latestOrderAddr = u.orders[0]?.shippingAddress as
        | { city?: string; state?: string }
        | undefined;
      const savedAddr = u.addresses[0];
      const location =
        savedAddr?.city ||
        latestOrderAddr?.city ||
        savedAddr?.state ||
        latestOrderAddr?.state ||
        'India';

      return {
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone || '—',
        orders: u.orders.length,
        totalSpent,
        location,
      };
    });
  }
}

export const adminService = new AdminService();
