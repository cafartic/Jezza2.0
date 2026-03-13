import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Colors } from "@/constants/colors";

type FormResult = "W" | "L" | "D";

type Props = {
  form: FormResult[];
  size?: "sm" | "md";
};

export function FormDots({ form, size = "md" }: Props) {
  const dotSize = size === "sm" ? 18 : 22;
  const fontSize = size === "sm" ? 9 : 11;

  return (
    <View style={styles.container}>
      {form.map((result, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            {
              width: dotSize,
              height: dotSize,
              borderRadius: dotSize / 2,
              backgroundColor:
                result === "W" ? Colors.win :
                result === "L" ? Colors.loss :
                Colors.draw,
            },
          ]}
        >
          <Text style={[styles.letter, { fontSize }]}>{result}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 4,
  },
  dot: {
    alignItems: "center",
    justifyContent: "center",
  },
  letter: {
    color: Colors.white,
    fontFamily: "Inter_700Bold",
  },
});
