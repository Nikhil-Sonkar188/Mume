import React from "react";
import { View, StyleSheet } from "react-native";

export default function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  separator: {
    height: 1,
    backgroundColor: "#e0e0e0",
    marginBottom: 10,
    marginHorizontal: 15,
  },
});
