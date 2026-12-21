import 'server-only';
import { UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';
import type { User } from '@/types/user';
import {
  ConflictError,
  ForbiddenError,
  UnauthorizedError,
} from '../../lib/errors/AppError';
import { authRepository, AuthRepository, UserWithAddresses } from './auth.repository';
import { LoginInput, normalizePhone, RegisterInput } from './auth.schema';
import {
  AuthPortal,
  clearAdminSessionCookie,
  clearCustomerSessionCookie,
  getSessionFromCookies,
  isAdminRole,
  setAdminSessionCookie,
  setCustomerSessionCookie,
  signSessionToken,
} from './session';

function mapUserToDto(u: UserWithAddresses): User {
  const userIsAdmin = isAdminRole(u.role);

  return {
    id: u.id,
    name: u.name,
    firstName: u.firstName || undefined,
    lastName: u.lastName || undefined,
    email: u.email,
    phone: u.phone || undefined,
    role: userIsAdmin ? 'admin' : 'customer',
    savedAddresses: u.addresses.map((addr) => ({
      id: addr.id,
      fullName: addr.fullName,
      pincode: addr.postalCode,
      addressLine1: addr.addressLine1,
      addressLine2: addr.addressLine2 || undefined,
      city: addr.city,
      state: addr.state,
      isDefault: addr.isDefault,
    })),
  };
}

export class AuthService {
  constructor(private readonly repository: AuthRepository = authRepository) {}

  async login(input: LoginInput): Promise<User> {
    const portal: AuthPortal = input.portal ?? 'customer';
    const user = await this.repository.findByEmail(input.email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(input.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password');
    }

    if (portal === 'admin') {
      if (!isAdminRole(user.role)) {
        throw new ForbiddenError(
          'Administrator privileges are required to sign in to the Admin Portal.'
        );
      }
      const token = signSessionToken({
        userId: user.id,
        email: user.email,
        role: user.role,
      });
      setAdminSessionCookie(token);
      return mapUserToDto(user);
    }

    // Strict customer-only portal: administrator accounts cannot log in on customer side
    if (isAdminRole(user.role)) {
      throw new ForbiddenError(
        'Administrator accounts can only sign in through the Store Admin Portal.'
      );
    }

    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    setCustomerSessionCookie(token);
    return mapUserToDto(user);
  }

  async register(input: RegisterInput): Promise<User> {
    const existingByEmail = await this.repository.findByEmail(input.email);
    if (existingByEmail) {
      throw new ConflictError('An account with this email address already exists');
    }

    const normalizedPhone = normalizePhone(input.phone);
    const existingByPhone = await this.repository.findByPhone(normalizedPhone);
    if (existingByPhone) {
      throw new ConflictError('An account with this mobile number already exists');
    }

    const firstName = input.firstName.trim();
    const lastName = input.lastName.trim();
    const fullName = `${firstName} ${lastName}`.trim();
    const passwordHash = await bcrypt.hash(input.password, 10);

    // Role is always locked to UserRole.CUSTOMER inside repository
    const created = await this.repository.createCustomer({
      firstName,
      lastName,
      name: fullName,
      email: input.email,
      passwordHash,
      phone: normalizedPhone,
    });

    const token = signSessionToken({
      userId: created.id,
      email: created.email,
      role: created.role,
    });
    setCustomerSessionCookie(token);

    return mapUserToDto(created);
  }

  async logout(portal?: AuthPortal): Promise<void> {
    if (portal === 'admin') {
      clearAdminSessionCookie();
      return;
    }
    if (portal === 'customer') {
      clearCustomerSessionCookie();
      return;
    }
    clearCustomerSessionCookie();
    clearAdminSessionCookie();
  }

  async getCurrentUser(portal: AuthPortal = 'customer'): Promise<User | null> {
    const session = getSessionFromCookies(portal);
    if (!session) return null;

    const user = await this.repository.findById(session.userId);
    if (!user) return null;

    if (portal === 'admin' && !isAdminRole(user.role)) {
      return null;
    }
    if (portal === 'customer' && user.role !== UserRole.CUSTOMER) {
      return null;
    }

    return mapUserToDto(user);
  }
}

export const authService = new AuthService();
