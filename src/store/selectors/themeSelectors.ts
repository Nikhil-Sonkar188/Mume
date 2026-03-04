import { RootState } from '../index';
import { createSelector } from '@reduxjs/toolkit';

// Base selector
export const selectThemeState = (state: RootState) => state.theme;

// Memoized selectors
export const selectIsDarkTheme = createSelector(
  [selectThemeState],
  (theme) => theme.isDark
);

export const selectIsLightTheme = createSelector(
  [selectThemeState],
  (theme) => !theme.isDark
);
