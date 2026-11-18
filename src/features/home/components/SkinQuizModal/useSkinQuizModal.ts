'use client';

import * as React from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectIsSkinQuizOpen,
  closeSkinQuiz,
  selectSkinQuizState,
  setSkinQuizStep,
  updateSkinQuizAnswers,
  showNotification,
} from '@/features/ui/uiSlice';
import { addToCart } from '@/features/cart/cartSlice';
import { useGetProductsQuery } from '@/features/product/services/productsApi';
import { QUIZ_QUESTIONS } from './SkinQuizModal.constants';

export function useSkinQuizModal() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector(selectIsSkinQuizOpen);
  const { step, answers } = useAppSelector(selectSkinQuizState);

  // Only query products when the quiz is actively open
  const { data: allProducts } = useGetProductsQuery(undefined, { skip: !isOpen });

  const rawAnswers = answers as Record<string, string | string[] | undefined>;

  // Matched recommendations
  const matchedProducts = React.useMemo(() => {
    if (!allProducts?.items) return [];
    const items = allProducts.items;
    const concern = Array.isArray(rawAnswers.concerns)
      ? rawAnswers.concerns[0]
      : (typeof rawAnswers.concern === 'string' ? rawAnswers.concern : undefined);
    const skinType = typeof rawAnswers.skinType === 'string' ? rawAnswers.skinType : undefined;

    let filtered = items.filter((p) => {
      if (concern && p.concerns.includes(concern)) return true;
      if (skinType && p.skinTypes.includes(skinType)) return true;
      return false;
    });

    if (filtered.length === 0) {
      filtered = items.slice(0, 3);
    }
    return filtered.slice(0, 3);
  }, [allProducts, rawAnswers]);

  const currentQ = QUIZ_QUESTIONS[step] || QUIZ_QUESTIONS[0];
  const isFinished = step >= QUIZ_QUESTIONS.length;

  const handleSelectOption = (key: string, value: string) => {
    dispatch(updateSkinQuizAnswers({ [key]: value }));
  };

  const handleNext = () => {
    if (step < QUIZ_QUESTIONS.length) {
      dispatch(setSkinQuizStep(step + 1));
    }
  };

  const handleBack = () => {
    if (step > 0) {
      dispatch(setSkinQuizStep(step - 1));
    }
  };

  const handleClose = () => {
    dispatch(closeSkinQuiz());
  };

  const handleRetake = () => {
    dispatch(setSkinQuizStep(0));
  };

  const handleAddRoutineToCart = () => {
    matchedProducts.forEach((prod) => {
      dispatch(
        addToCart({
          id: prod.id,
          productId: prod.id,
          name: prod.name,
          slug: prod.slug,
          price: prod.price,
          quantity: 1,
          illustrationType: prod.illustrationType,
          tintBg: prod.tintBg,
        })
      );
    });
    dispatch(
      showNotification({
        message: 'Personalised routine added to your bag!',
        severity: 'success',
      })
    );
    handleClose();
  };

  const isCurrentAnswerSelected = Boolean(rawAnswers[currentQ?.key]);

  return {
    isOpen,
    step,
    answers: rawAnswers,
    currentQ,
    isFinished,
    matchedProducts,
    isCurrentAnswerSelected,
    handleSelectOption,
    handleNext,
    handleBack,
    handleClose,
    handleRetake,
    handleAddRoutineToCart,
  };
}

