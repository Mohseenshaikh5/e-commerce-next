'use client';

import * as React from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectFilters,
  toggleCategory,
  toggleConcern,
  toggleSkinType,
  setPriceRange,
  setRating,
  toggleInStockOnly,
  toggleOnOfferOnly,
  resetFilters,
} from '../../store/filtersSlice';

export function useFilterSidebar() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectFilters);

  const [minPrice, setMinPrice] = React.useState(filters.minPrice?.toString() || '');
  const [maxPrice, setMaxPrice] = React.useState(filters.maxPrice?.toString() || '');

  React.useEffect(() => {
    setMinPrice(filters.minPrice?.toString() || '');
    setMaxPrice(filters.maxPrice?.toString() || '');
  }, [filters.minPrice, filters.maxPrice]);

  const handlePriceApply = () => {
    dispatch(
      setPriceRange({
        min: minPrice ? Number(minPrice) : null,
        max: maxPrice ? Number(maxPrice) : null,
      })
    );
  };

  const handleClearAll = () => {
    dispatch(resetFilters());
    setMinPrice('');
    setMaxPrice('');
  };

  const handleToggleCategory = (cat: string) => {
    dispatch(toggleCategory(cat));
  };

  const handleToggleConcern = (concern: string) => {
    dispatch(toggleConcern(concern));
  };

  const handleToggleSkinType = (skinType: string) => {
    dispatch(toggleSkinType(skinType));
  };

  const handleSetRating = (rating: number | null) => {
    dispatch(setRating(rating));
  };

  const handleToggleInStock = () => {
    dispatch(toggleInStockOnly());
  };

  const handleToggleOnOffer = () => {
    dispatch(toggleOnOfferOnly());
  };

  return {
    filters,
    minPrice,
    maxPrice,
    setMinPrice,
    setMaxPrice,
    handlePriceApply,
    handleClearAll,
    handleToggleCategory,
    handleToggleConcern,
    handleToggleSkinType,
    handleSetRating,
    handleToggleInStock,
    handleToggleOnOffer,
  };
}

