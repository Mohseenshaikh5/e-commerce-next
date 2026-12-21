import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '@/store';
import { SortOption } from '@/types/product';

export interface FiltersState {
  categories: string[];
  concerns: string[];
  skinTypes: string[];
  minPrice: number | null;
  maxPrice: number | null;
  rating: number | null;
  inStockOnly: boolean;
  onOfferOnly: boolean;
  search: string;
  sort: SortOption;
  page: number;
}

const initialState: FiltersState = {
  categories: [],
  concerns: [],
  skinTypes: [],
  minPrice: null,
  maxPrice: null,
  rating: null,
  inStockOnly: false,
  onOfferOnly: false,
  search: '',
  sort: 'popularity',
  page: 1,
};

export const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    toggleCategory: (state, action: PayloadAction<string>) => {
      const cat = action.payload;
      if (state.categories.includes(cat)) {
        state.categories = state.categories.filter((c) => c !== cat);
      } else {
        state.categories.push(cat);
      }
      state.page = 1;
    },
    toggleConcern: (state, action: PayloadAction<string>) => {
      const con = action.payload;
      if (state.concerns.includes(con)) {
        state.concerns = state.concerns.filter((c) => c !== con);
      } else {
        state.concerns.push(con);
      }
      state.page = 1;
    },
    toggleSkinType: (state, action: PayloadAction<string>) => {
      const type = action.payload;
      if (state.skinTypes.includes(type)) {
        state.skinTypes = state.skinTypes.filter((t) => t !== type);
      } else {
        state.skinTypes.push(type);
      }
      state.page = 1;
    },
    setPriceRange: (
      state,
      action: PayloadAction<{ min: number | null; max: number | null }>
    ) => {
      state.minPrice = action.payload.min;
      state.maxPrice = action.payload.max;
      state.page = 1;
    },
    setRating: (state, action: PayloadAction<number | null>) => {
      state.rating = action.payload;
      state.page = 1;
    },
    toggleInStockOnly: (state) => {
      state.inStockOnly = !state.inStockOnly;
      state.page = 1;
    },
    toggleOnOfferOnly: (state) => {
      state.onOfferOnly = !state.onOfferOnly;
      state.page = 1;
    },
    setSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
      state.page = 1;
    },
    setSort: (state, action: PayloadAction<SortOption>) => {
      state.sort = action.payload;
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
    resetFilters: () => ({
      ...initialState,
    }),
    setFiltersFromParams: (state, action: PayloadAction<Partial<FiltersState>>) => {
      return { ...state, ...action.payload, page: 1 };
    },
  },
});

export const {
  toggleCategory,
  toggleConcern,
  toggleSkinType,
  setPriceRange,
  setRating,
  toggleInStockOnly,
  toggleOnOfferOnly,
  setSearch,
  setSort,
  setPage,
  resetFilters,
  setFiltersFromParams,
} = filtersSlice.actions;

export const selectFilters = (state: RootState) => state.filters;
export const selectActiveFilterCount = (state: RootState) => {
  let count = 0;
  if (state.filters.categories.length > 0) count += state.filters.categories.length;
  if (state.filters.concerns.length > 0) count += state.filters.concerns.length;
  if (state.filters.skinTypes.length > 0) count += state.filters.skinTypes.length;
  if (state.filters.minPrice !== null || state.filters.maxPrice !== null) count += 1;
  if (state.filters.rating !== null) count += 1;
  if (state.filters.inStockOnly) count += 1;
  if (state.filters.onOfferOnly) count += 1;
  return count;
};

export default filtersSlice.reducer;

