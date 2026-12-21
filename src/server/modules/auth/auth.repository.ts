import 'server-only';
import { Prisma, UserRole } from '@prisma/client';
import { prisma } from '../../db/prisma';

export type UserWithAddresses = Prisma.UserGetPayload<{
  include: {
    addresses: {
      orderBy: { isDefault: 'desc' };
    };
  };
}>;

export class AuthRepository {
  async findByEmail(email: string): Promise<UserWithAddresses | null> {
    return prisma.user.findFirst({
      where: {
        email: email.toLowerCase().trim(),
        deletedAt: null,
      },
      include: {
        addresses: {
          orderBy: { isDefault: 'desc' },
        },
      },
    });
  }

  async findById(id: string): Promise<UserWithAddresses | null> {
    return prisma.user.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        addresses: {
          orderBy: { isDefault: 'desc' },
        },
      },
    });
  }

  async findByPhone(normalizedPhone: string): Promise<UserWithAddresses | null> {
    const candidates = await prisma.user.findMany({
      where: {
        deletedAt: null,
        phone: { not: null },
      },
      include: {
        addresses: {
          orderBy: { isDefault: 'desc' },
        },
      },
    });

    return (
      candidates.find((u) => {
        if (!u.phone) return false;
        const digits = u.phone.replace(/\D/g, '');
        const clean = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
        return clean === normalizedPhone;
      }) || null
    );
  }

  async createCustomer(data: {
    firstName: string;
    lastName: string;
    name: string;
    email: string;
    passwordHash: string;
    phone: string;
  }): Promise<UserWithAddresses> {
    return prisma.user.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        name: data.name,
        email: data.email.toLowerCase().trim(),
        passwordHash: data.passwordHash,
        phone: data.phone,
        role: UserRole.CUSTOMER,
      },
      include: {
        addresses: {
          orderBy: { isDefault: 'desc' },
        },
      },
    });
  }
}

export const authRepository = new AuthRepository();
