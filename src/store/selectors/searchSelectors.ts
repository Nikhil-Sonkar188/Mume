import { RootState } from '../index';
import { createSelector } from '@reduxjs/toolkit';

// Base selector
export const selectSearchState = (state: RootState) => state.search;

// Memoized selectors
export const selectRecentSearches = createSelector(
  [selectSearchState],
  (search) => search.recent
);

export const selectSearchResults = createSelector(
  [selectSearchState],
  (search) => search.results
);

// Derived selectors
export const selectHasRecentSearches = createSelector(
  [selectRecentSearches],
  (recent) => recent.length > 0
);

export const selectRecentSearchesCount = createSelector(
  [selectRecentSearches],
  (recent) => recent.length
);

export const selectHasSearchResults = createSelector(
  [selectSearchResults],
  (results) => results.length > 0
);

export const selectSearchResultsCount = createSelector(
  [selectSearchResults],
  (results) => results.length
);
