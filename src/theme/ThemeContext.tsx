import { lightTheme } from "./lightTheme";
import { darkTheme } from "./darkTheme";
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { toggle } from '../store/themeSlice';

// keep the same signature so existing imports stay valid
export const useTheme = () => {
  const isDark = useAppSelector((state) => state.theme.isDark);
  const dispatch = useAppDispatch();

  const toggleTheme = () => {
    dispatch(toggle());
  };

  return {
    theme: isDark ? darkTheme : lightTheme,
    isDark,
    toggleTheme,
  };
};