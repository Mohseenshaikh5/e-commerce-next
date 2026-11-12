import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '@/store';
import { User } from '@/types/user';

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const mockUser: User = {
  id: 'usr-1',
  name: 'Aisha Kapoor',
  email: 'aisha.kapoor@example.com',
  phone: '9876543210',
  role: 'customer',
  savedAddresses: [
    {
      id: 'addr-1',
      fullName: 'Aisha Kapoor',
      pincode: '110001',
      addressLine1: 'Flat 402, Rosewood Apartments, Connaught Place',
      city: 'New Delhi',
      state: 'Delhi',
      isDefault: true,
    },
  ],
};

const initialState: AuthState = {
  user: mockUser,
  isAuthenticated: true,
  isAdmin: true, // For demo store administration
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
      state.isAdmin = action.payload?.role === 'admin';
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.isAdmin = false;
    },
    toggleAdminRole: (state) => {
      state.isAdmin = !state.isAdmin;
      if (state.user) {
        state.user.role = state.isAdmin ? 'admin' : 'customer';
      }
    },
  },
});

export const { setUser, logout, toggleAdminRole } = authSlice.actions;

export const selectAuthUser = (state: RootState) => state.auth.user;
export const selectIsAuthenticated = (state: RootState) =>
  state.auth.isAuthenticated;
export const selectIsAdmin = (state: RootState) => state.auth.isAdmin;

export default authSlice.reducer;

