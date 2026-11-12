'use client';

import * as React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Button,
  IconButton,
  Chip,
  Radio,
  RadioGroup,
  FormControlLabel,
  Card,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import Link from 'next/link';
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
import { useGetProductsQuery } from '@/store/api/productsApi';
import { ProductIllustration } from '@/components/common/ProductIllustration';
import { formatPrice } from '@/lib/format';

const questions = [
  {
    title: 'What is your primary skin type?',
    key: 'skinType',
    options: ['Oily', 'Dry', 'Combination', 'Sensitive'],
  },
  {
    title: 'What is your main skin concern?',
    key: 'concern',
    options: [
      'Acne and blemishes',
      'Dark spots',
      'Dryness',
      'Sun protection',
      'Fine lines',
      'Dullness',
    ],
  },
  {
    title: 'What texture do you prefer?',
    key: 'texture',
    options: ['Lightweight Gel', 'Hydrating Milk/Cream', 'Rich Balm', 'Weightless Water'],
  },
];

export const SkinQuizModal = React.memo(function SkinQuizModal() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector(selectIsSkinQuizOpen);
  const { step, answers } = useAppSelector(selectSkinQuizState);

  // Only query products when the quiz is actively open
  const { data: allProducts } = useGetProductsQuery(undefined, { skip: !isOpen });

  // Matched recommendations
  const matchedProducts = React.useMemo(() => {
    if (!allProducts?.items) return [];
    const items = allProducts.items;
    const concern = answers.concerns?.[0] || (answers as any).concern;
    const skinType = answers.skinType;

    let filtered = items.filter((p) => {
      if (concern && p.concerns.includes(concern)) return true;
      if (skinType && p.skinTypes.includes(skinType)) return true;
      return false;
    });

    if (filtered.length === 0) {
      filtered = items.slice(0, 3);
    }
    return filtered.slice(0, 3);
  }, [allProducts, answers]);

  if (!isOpen) return null;

  const currentQ = questions[step];
  const isFinished = step >= questions.length;

  const handleSelectOption = (key: string, value: string) => {
    dispatch(updateSkinQuizAnswers({ [key]: value }));
  };

  const handleNext = () => {
    if (step < questions.length) {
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

  return (
    <Dialog
      open={isOpen}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          borderRadius: 4,
          p: { xs: 1.5, sm: 2.5 },
          backgroundColor: 'background.default',
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontFamily: 'var(--font-fraunces), serif',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AutoAwesomeIcon sx={{ color: 'primary.main' }} />
          <span>Skin Routine Quiz</span>
        </Box>
        <IconButton onClick={handleClose} aria-label="close quiz">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ py: 2 }}>
        {!isFinished ? (
          <Box>
            <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 700, mb: 1, display: 'block' }}>
              STEP {step + 1} OF {questions.length}
            </Typography>

            <Typography
              variant="h5"
              sx={{
                fontFamily: 'var(--font-fraunces), serif',
                fontWeight: 600,
                mb: 3,
              }}
            >
              {currentQ.title}
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {currentQ.options.map((option) => {
                const selected = (answers as any)[currentQ.key] === option;
                return (
                  <Box
                    key={option}
                    onClick={() => handleSelectOption(currentQ.key, option)}
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      border: '1px solid',
                      borderColor: selected ? 'primary.main' : 'divider',
                      backgroundColor: selected ? 'blushSurface' : '#FFFFFF',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      transition: 'all 0.15s ease',
                      '&:hover': {
                        borderColor: 'primary.main',
                      },
                    }}
                  >
                    <Typography variant="body1" sx={{ fontWeight: selected ? 600 : 400 }}>
                      {option}
                    </Typography>
                    <Radio checked={selected} color="primary" sx={{ p: 0 }} />
                  </Box>
                );
              })}
            </Box>
          </Box>
        ) : (
          <Box>
            <Typography
              variant="h5"
              sx={{
                fontFamily: 'var(--font-fraunces), serif',
                fontWeight: 600,
                mb: 1,
              }}
            >
              Your Custom Glow Routine
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
              Based on your answers, our dermatologists recommend this simple 3-step routine:
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 3 }}>
              {matchedProducts.map((prod, idx) => (
                <Card
                  key={prod.id}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    p: 1.5,
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: 2,
                      backgroundColor: prod.tintBg,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <ProductIllustration type={prod.illustrationType} image={prod.image} alt={prod.name} size={44} />
                  </Box>

                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 700 }}>
                      STEP {idx + 1}
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {prod.name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {formatPrice(prod.price)}
                    </Typography>
                  </Box>
                </Card>
              ))}
            </Box>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        {!isFinished ? (
          <>
            {step > 0 && (
              <Button onClick={handleBack} variant="outlined" color="inherit">
                Back
              </Button>
            )}
            <Button
              onClick={handleNext}
              variant="contained"
              color="primary"
              disabled={!(answers as any)[currentQ.key]}
              sx={{ ml: 'auto', px: 3 }}
            >
              {step === questions.length - 1 ? 'See Routine' : 'Next'}
            </Button>
          </>
        ) : (
          <Box sx={{ width: '100%', display: 'flex', gap: 2 }}>
            <Button
              onClick={() => dispatch(setSkinQuizStep(0))}
              variant="outlined"
              color="inherit"
              sx={{ flexGrow: 1 }}
            >
              Retake quiz
            </Button>
            <Button
              onClick={handleAddRoutineToCart}
              variant="contained"
              color="primary"
              sx={{ flexGrow: 2 }}
            >
              Add routine to bag
            </Button>
          </Box>
        )}
      </DialogActions>
    </Dialog>
  );
});

