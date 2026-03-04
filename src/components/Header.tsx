import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../theme/ThemeContext";

type RootStackParamList = {
  Home: undefined;
  Search: undefined;
  ScreenOne: undefined;
  ScreenTwo: undefined;
};

type HeaderNavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function Header() {
  const navigation = useNavigation<HeaderNavigationProp>();

  const handleSearchPress = () => {
    navigation.navigate("Search");
  };

  const { isDark, toggleTheme, theme } = useTheme();

  return (
    <View style={[styles.header, { backgroundColor: theme.background }]}>
      <View style={styles.logo}>
        {/* <Ionicons name="musical-notes" size={28} color="#FF7A00" /> */}
        <Image
          source={require("../../assets/icon/mume.png")}
          style={styles.logoIcon}
          resizeMode="contain"
        />
        <Text style={[styles.title, { color: theme.text }]}>Mume</Text>
      </View>

      <TouchableOpacity onPress={toggleTheme} style={styles.toggleButton}>
        <Text style={{ color: theme.text, fontSize: 14 }}>
          {isDark ? 'Light' : 'Dark'}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={handleSearchPress}>
        <Ionicons name="search" size={24} color={theme.text} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 12,
    marginBottom:5
  },
  // background is set inline using theme
  toggleButton: {
    padding: 8,
  },
  logo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#000",
  },

  logoIcon: {
    width: 60,
    height: 60,
  },
});
