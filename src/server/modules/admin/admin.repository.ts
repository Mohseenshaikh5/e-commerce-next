import 'server-only';
import { OrderStatus, UserRole } from '@prisma/client';
import { prisma } from '../../db/prisma';

export class AdminRepository {
  async findOrdersSince(sinceDate: Date | null) {
    return prisma.order.findMany({
      where: {
        deletedAt: null,
        ...(sinceDate ? { createdAt: { gte: sinceDate } } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async countPendingOrders() {
    return prisma.order.count({
      where: {
        deletedAt: null,
        status: {
          in: [OrderStatus.PLACED, OrderStatus.CONFIRMED, OrderStatus.PACKED],
        },
      },
    });
  }

  async countTotalProducts() {
    return prisma.product.count({
      where: { deletedAt: null },
    });
  }

  async countTotalCustomers() {
    return prisma.user.count({
      where: {
        deletedAt: null,
        role: UserRole.CUSTOMER,
      },
    });
  }

  async findLowStockProducts() {
    const products = await prisma.product.findMany({
      where: { deletedAt: null },
      include: {
        variants: {
          where: { deletedAt: null },
          orderBy: { isDefault: 'desc' },
          include: { inventory: true },
        },
      },
    });

    return products.filter((p) => {
      const def = p.variants[0];
      const qty = def?.inventory?.quantity ?? 0;
      const threshold = def?.inventory?.lowStockThreshold ?? 5;
      return qty <= threshold;
    });
  }

  async findCustomersWithOrders() {
    return prisma.user.findMany({
      where: {
        deletedAt: null,
        role: UserRole.CUSTOMER,
      },
      include: {
        addresses: {
          orderBy: { isDefault: 'desc' },
          take: 1,
        },
        orders: {
          where: { deletedAt: null },
          orderBy: { createdAt: 'desc' },
          select: {
            totalAmountPaise: true,
            status: true,
            shippingAddress: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

export const adminRepository = new AdminRepository();
