import * as React from 'react';

export function useQuantityStepper(
  value: number,
  min: number,
  max: number,
  onChange: (val: number) => void
) {
  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (value > min) {
      onChange(value - 1);
    }
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (value < max) {
      onChange(value + 1);
    }
  };

  return {
    canDecrement: value > min,
    canIncrement: value < max,
    handleDecrement,
    handleIncrement,
  };
}

