import { QuizQuestion } from './SkinQuizModal.types';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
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

