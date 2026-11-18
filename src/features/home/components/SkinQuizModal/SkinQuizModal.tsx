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
  Radio,
  Card,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { ProductIllustration } from '@/components/common/ProductIllustration';
import { formatPrice } from '@/lib/format';
import { SkinQuizModalProps } from './SkinQuizModal.types';
import { QUIZ_QUESTIONS } from './SkinQuizModal.constants';
import { useSkinQuizModal } from './useSkinQuizModal';
import {
  paperStyles,
  titleStyles,
  titleGroupStyles,
  stepBadgeStyles,
  questionTitleStyles,
  optionsContainerStyles,
  getOptionBoxStyles,
  recommendedCardStyles,
  getThumbnailBoxStyles,
} from './SkinQuizModal.styles';

export const SkinQuizModal = React.memo(function SkinQuizModal(_props: SkinQuizModalProps) {
  const {
    isOpen,
    step,
    answers,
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
  } = useSkinQuizModal();

  if (!isOpen) return null;

  return (
    <Dialog
      open={isOpen}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: paperStyles,
      }}
    >
      <DialogTitle sx={titleStyles}>
        <Box sx={titleGroupStyles}>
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
            <Typography variant="caption" sx={stepBadgeStyles}>
              STEP {step + 1} OF {QUIZ_QUESTIONS.length}
            </Typography>

            <Typography variant="h5" sx={questionTitleStyles}>
              {currentQ.title}
            </Typography>

            <Box sx={optionsContainerStyles}>
              {currentQ.options.map((option) => {
                const selected = answers[currentQ.key] === option;
                return (
                  <Box
                    key={option}
                    onClick={() => handleSelectOption(currentQ.key, option)}
                    sx={getOptionBoxStyles(selected)}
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
                <Card key={prod.id} sx={recommendedCardStyles}>
                  <Box sx={getThumbnailBoxStyles(prod.tintBg)}>
                    <ProductIllustration
                      type={prod.illustrationType}
                      image={prod.image}
                      alt={prod.name}
                      size={44}
                    />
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
              disabled={!isCurrentAnswerSelected}
              sx={{ ml: 'auto', px: 3 }}
            >
              {step === QUIZ_QUESTIONS.length - 1 ? 'See Routine' : 'Next'}
            </Button>
          </>
        ) : (
          <Box sx={{ width: '100%', display: 'flex', gap: 2 }}>
            <Button
              onClick={handleRetake}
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

