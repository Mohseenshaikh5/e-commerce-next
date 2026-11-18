'use client';

import { useRouter } from 'next/navigation';
import { useAppDispatch } from '@/store/hooks';
import { openSkinQuiz } from '@/features/ui/uiSlice';

export function useConcernChips() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const handleConcernClick = (concern: string) => {
    router.push(`/shop?concerns=${encodeURIComponent(concern)}`);
  };

  const handleOpenSkinQuiz = () => {
    dispatch(openSkinQuiz());
  };

  return {
    handleConcernClick,
    handleOpenSkinQuiz,
  };
}

