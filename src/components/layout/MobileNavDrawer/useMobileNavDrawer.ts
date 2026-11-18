import * as React from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectIsMobileNavOpen, setMobileNavOpen } from '@/features/ui/uiSlice';

export function useMobileNavDrawer() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector(selectIsMobileNavOpen);

  const handleClose = React.useCallback(() => {
    dispatch(setMobileNavOpen(false));
  }, [dispatch]);

  return {
    isOpen,
    handleClose,
  };
}

