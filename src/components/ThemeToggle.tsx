import { Switch } from "react-native";
import { useTheme } from "../theme/ThemeContext";

export default function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return <Switch value={isDark} onValueChange={toggleTheme} />;
}