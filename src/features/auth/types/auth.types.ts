import { User } from '@/types/user';

export type { User } from '@/types/user';
export type { LoginFormData } from '../schemas/loginSchema';

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  authChecked: boolean;
  adminUser: User | null;
  isAdmin: boolean;
  adminAuthChecked: boolean;
}
