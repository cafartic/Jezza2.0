import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import { Colors } from "@/constants/colors";

type Props = {
  confidence: number;
  riskLevel: "low" | "medium" | "high";
  size?: "sm" | "lg";
};

export function ConfidenceMeter({ confidence, riskLevel, size = "lg" }: Props) {
  const animValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animValue, {
      toValue: confidence / 100,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [confidence]);

  const color = Colors.risk[riskLevel];
  const barWidth = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  if (size === "sm") {
    return (
      <View style={styles.smContainer}>
        <View style={styles.smBar}>
          <Animated.View
            style={[styles.smFill, { width: barWidth, backgroundColor: color }]}
          />
        </View>
        <Text style={[styles.smText, { color }]}>{confidence}%</Text>
      </View>
    );
  }

  return (
    <View style={styles.lgContainer}>
      <View style={styles.lgHeader}>
        <Text style={styles.lgLabel}>Confidence</Text>
        <View style={[styles.riskBadge, { backgroundColor: color + "22", borderColor: color }]}>
          <Text style={[styles.riskText, { color }]}>{riskLevel.toUpperCase()} RISK</Text>
        </View>
      </View>
      <View style={styles.lgBarTrack}>
        <Animated.View
          style={[styles.lgBarFill, { width: barWidth, backgroundColor: color }]}
        />
      </View>
      <View style={styles.lgFooter}>
        <Text style={styles.lgPercent}>{confidence}%</Text>
        <Text style={styles.lgSubtext}>confidence score</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  smContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  smBar: {
    flex: 1,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    overflow: "hidden",
  },
  smFill: {
    height: "100%",
    borderRadius: 2,
  },
  smText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    width: 36,
    textAlign: "right",
  },
  lgContainer: {
    gap: 10,
  },
  lgHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  lgLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.textSecondary,
  },
  riskBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  riskText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.8,
  },
  lgBarTrack: {
    height: 10,
    backgroundColor: Colors.border,
    borderRadius: 5,
    overflow: "hidden",
  },
  lgBarFill: {
    height: "100%",
    borderRadius: 5,
  },
  lgFooter: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
  },
  lgPercent: {
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
  },
  lgSubtext: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
  },
});
