import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { ThemeProvider } from '@mui/material/styles';
import { makeStore } from '@/store';
import { theme } from '@/theme/theme';
import {
  AdminLoginView,
  LoginForm,
  authReducer,
  setUser,
  setAdminUser,
  logout,
  logoutAdmin,
} from '@/features/auth';
import { ProfileSection } from '@/features/account';
import { registerFormSchema } from '@/features/auth/schemas/loginSchema';
import { FlipCard, BannerControls } from '@/features/home/components/HeroBanner';
import type { HeroBanner as HeroBannerType } from '@/types/banner';

describe('registerFormSchema validation', () => {
  const validPayload = {
    firstName: 'Aisha',
    lastName: 'Kapoor',
    email: 'aisha.new@example.com',
    phone: '9876543210',
    password: 'Password1',
    confirmPassword: 'Password1',
    acceptTerms: true,
  };

  it('accepts valid registration data', () => {
    const res = registerFormSchema.safeParse(validPayload);
    expect(res.success).toBe(true);
  });

  it('rejects mismatched passwords, weak passwords, and unchecked terms', () => {
    const mismatch = registerFormSchema.safeParse({
      ...validPayload,
      confirmPassword: 'DifferentPassword1',
    });
    expect(mismatch.success).toBe(false);

    const weak = registerFormSchema.safeParse({
      ...validPayload,
      password: 'weak',
      confirmPassword: 'weak',
    });
    expect(weak.success).toBe(false);

    const noTerms = registerFormSchema.safeParse({
      ...validPayload,
      acceptTerms: false,
    });
    expect(noTerms.success).toBe(false);
  });
});

describe('FlipCard & BannerControls', () => {
  const mockBanner: HeroBannerType = {
    id: 'b-1',
    title: 'Velvet Glow Collection',
    subtitle: 'Hydrating velvet lip tint with botanical squalane.',
    badgeText: 'NEW LAUNCH',
    imageUrl: '/images/products/01_velvet_matte_lipstick.png',
    ctaText: 'Shop Now',
    ctaUrl: '/shop/makeup',
    backTitle: 'Formula Highlight',
    backDescription: 'Cruelty-free satin pigment.',
    gradientTheme: 'rose',
    isActive: true,
    startsAt: null,
    endsAt: null,
    displayOrder: 0,
    createdAt: '',
    updatedAt: '',
  };

  it('renders front & back content and toggles flip handler', () => {
    const onToggleFlip = vi.fn();
    const onOpenSkinQuiz = vi.fn();

    render(
      <ThemeProvider theme={theme}>
        <FlipCard
          banner={mockBanner}
          isFlipped={false}
          onToggleFlip={onToggleFlip}
          onOpenSkinQuiz={onOpenSkinQuiz}
        />
      </ThemeProvider>
    );

    expect(screen.getByText('Velvet Glow Collection')).toBeInTheDocument();
    expect(screen.getByText('Formula Highlight')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /formula highlights/i }));
    expect(onToggleFlip).toHaveBeenCalledTimes(1);
  });

  it('handles previous, next, and pagination clicks', () => {
    const onPrev = vi.fn();
    const onNext = vi.fn();
    const onSelect = vi.fn();
    const onTogglePause = vi.fn();

    render(
      <ThemeProvider theme={theme}>
        <BannerControls
          total={3}
          activeIndex={0}
          isPaused={false}
          onPrev={onPrev}
          onNext={onNext}
          onSelect={onSelect}
          onTogglePause={onTogglePause}
        />
      </ThemeProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /next banner/i }));
    fireEvent.click(screen.getByRole('button', { name: /previous banner/i }));
    fireEvent.click(screen.getByRole('tab', { name: /slide 2 of 3/i }));

    expect(onNext).toHaveBeenCalledTimes(1);
    expect(onPrev).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(1);
  });
});

describe('Customer & Admin Login Separation', () => {
  it('Customer LoginForm contains no admin login links or demo admin buttons', () => {
    const store = makeStore();
    render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <LoginForm />
        </ThemeProvider>
      </Provider>
    );

    expect(screen.queryByText(/sign in as admin/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/demo access/i)).not.toBeInTheDocument();
    expect(screen.getByText(/create an account/i)).toBeInTheDocument();
  });

  it('AdminLoginView contains only login fields and no registration links', () => {
    const store = makeStore();
    render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <AdminLoginView />
        </ThemeProvider>
      </Provider>
    );

    expect(screen.getByLabelText(/admin email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in to dashboard/i })).toBeInTheDocument();
    expect(screen.queryByText(/create an account/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: /register/i })).not.toBeInTheDocument();
  });

  it('Customer ProfileSection does not display any admin toggle or dashboard link', () => {
    render(
      <ThemeProvider theme={theme}>
        <ProfileSection
          user={{
            id: 'usr_1',
            name: 'Aisha Kapoor',
            email: 'aisha.k@example.com',
            phone: '9876543210',
            role: 'customer',
          }}
        />
      </ThemeProvider>
    );

    expect(screen.getByRole('link', { name: /view orders/i })).toBeInTheDocument();
    expect(screen.queryByText(/toggle admin role/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/admin dashboard/i)).not.toBeInTheDocument();
  });

  it('authSlice isolates customer user state from adminUser state completely', () => {
    const adminPayload = {
      id: 'adm_1',
      name: 'Store Owner',
      email: 'owner@glowandco.com',
      role: 'admin' as const,
    };
    const customerPayload = {
      id: 'cust_1',
      name: 'Aisha Kapoor',
      email: 'aisha.k@example.com',
      role: 'customer' as const,
    };

    // Logging in as admin sets ONLY adminUser/isAdmin, never customer user/isAuthenticated
    let state = authReducer(undefined, setAdminUser(adminPayload));
    expect(state.isAdmin).toBe(true);
    expect(state.adminUser?.email).toBe('owner@glowandco.com');
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();

    // Passing an admin object into setUser (customer slot) is rejected
    const blockedState = authReducer(undefined, setUser(adminPayload));
    expect(blockedState.isAuthenticated).toBe(false);
    expect(blockedState.user).toBeNull();

    // Customer login sets customer user without altering adminUser; logging out customer keeps admin isolated
    state = authReducer(state, setUser(customerPayload));
    expect(state.isAuthenticated).toBe(true);
    expect(state.user?.email).toBe('aisha.k@example.com');
    state = authReducer(state, logout());
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();
    expect(state.isAdmin).toBe(true);

    // Logging out admin clears only adminUser
    state = authReducer(state, logoutAdmin());
    expect(state.isAdmin).toBe(false);
    expect(state.adminUser).toBeNull();
  });
});
