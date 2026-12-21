import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '@/store';

export interface UiState {
  isCartDrawerOpen: boolean;
  isMobileNavOpen: boolean;
  isSkinQuizOpen: boolean;
  skinQuizStep: number;
  skinQuizAnswers: {
    skinType?: string;
    concerns?: string[];
    texture?: string;
  };
  notification: {
    open: boolean;
    message: string;
    severity: 'success' | 'info' | 'warning' | 'error';
  } | null;
}

const initialState: UiState = {
  isCartDrawerOpen: false,
  isMobileNavOpen: false,
  isSkinQuizOpen: false,
  skinQuizStep: 0,
  skinQuizAnswers: {},
  notification: null,
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleCartDrawer: (state) => {
      state.isCartDrawerOpen = !state.isCartDrawerOpen;
    },
    setCartDrawerOpen: (state, action: PayloadAction<boolean>) => {
      state.isCartDrawerOpen = action.payload;
    },
    toggleMobileNav: (state) => {
      state.isMobileNavOpen = !state.isMobileNavOpen;
    },
    setMobileNavOpen: (state, action: PayloadAction<boolean>) => {
      state.isMobileNavOpen = action.payload;
    },
    openSkinQuiz: (state) => {
      state.isSkinQuizOpen = true;
      state.skinQuizStep = 0;
      state.skinQuizAnswers = {};
    },
    closeSkinQuiz: (state) => {
      state.isSkinQuizOpen = false;
    },
    setSkinQuizStep: (state, action: PayloadAction<number>) => {
      state.skinQuizStep = action.payload;
    },
    updateSkinQuizAnswers: (
      state,
      action: PayloadAction<Partial<UiState['skinQuizAnswers']>>
    ) => {
      state.skinQuizAnswers = { ...state.skinQuizAnswers, ...action.payload };
    },
    showNotification: (
      state,
      action: PayloadAction<{
        message: string;
        severity?: 'success' | 'info' | 'warning' | 'error';
      }>
    ) => {
      state.notification = {
        open: true,
        message: action.payload.message,
        severity: action.payload.severity || 'success',
      };
    },
    closeNotification: (state) => {
      if (state.notification) {
        state.notification.open = false;
      }
    },
  },
});

export const {
  toggleCartDrawer,
  setCartDrawerOpen,
  toggleMobileNav,
  setMobileNavOpen,
  openSkinQuiz,
  closeSkinQuiz,
  setSkinQuizStep,
  updateSkinQuizAnswers,
  showNotification,
  closeNotification,
} = uiSlice.actions;

export const selectIsCartDrawerOpen = (state: RootState) =>
  state.ui.isCartDrawerOpen;
export const selectIsMobileNavOpen = (state: RootState) =>
  state.ui.isMobileNavOpen;
export const selectIsSkinQuizOpen = (state: RootState) => state.ui.isSkinQuizOpen;
export const selectSkinQuizState = (state: RootState) => ({
  step: state.ui.skinQuizStep,
  answers: state.ui.skinQuizAnswers,
});
export const selectNotification = (state: RootState) => state.ui.notification;

export default uiSlice.reducer;

