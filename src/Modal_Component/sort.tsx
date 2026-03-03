import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { useTheme } from "../theme/ThemeContext";
import Seperator from "../components/seperator";

interface SortModalProps {
  visible: boolean;
  options: string[];
  selected: string;
  onClose: () => void;
  onSelect: (option: string) => void;
}

const SortModal: React.FC<SortModalProps> = ({
  visible,
  options,
  selected,
  onClose,
  onSelect,
}) => {
  const { theme } = useTheme();
  if (!visible) return null;
  return (
    <View style={[styles.popup, { backgroundColor: theme.text === '#FFFFFF' ? '#1F222A' : theme.background }]}>
      {options.map((option, index) => (
        <>
          <TouchableOpacity
            key={option}
            style={styles.optionRow}
            onPress={() => {
              onSelect(option);
              onClose();
            }}
          >
            <Text style={[styles.optionText, { color: theme.text }]}>{option}</Text>

            <View
              style={[
                styles.radio,
                selected === option && styles.radioActive,
              ]}
            >
              {selected === option && <View style={styles.radioDot} />}
            </View>
          </TouchableOpacity>
          {index < options.length - 1 && <Seperator />}
        </>
      ))}
    </View>
  );
};

export default SortModal;

const styles = StyleSheet.create({
  popup: {
    position: "absolute",
    top: 50,
    right: 10,
    width: 160,
    borderRadius: 8,
    paddingVertical: 8,
    zIndex: 100,
  },
  optionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  optionText: {
    fontSize: 15,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#FF7A00",
    alignItems: "center",
    justifyContent: "center",
  },
  radioActive: {
    borderColor: "#FF7A00",
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FF7A00",
  },
});
