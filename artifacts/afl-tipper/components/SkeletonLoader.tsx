import React, { useEffect, useRef } from "react";
import { View, Animated, StyleSheet, ViewStyle } from "react-native";
import { Colors } from "@/constants/colors";

type Props = {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
};

export function SkeletonLoader({ width = "100%", height = 16, borderRadius = 8, style }: Props) {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 1000, useNativeDriver: true }),
        Animated.timing(shimmer, { toValue: 0, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const opacity = shimmer.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.7] });

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: Colors.border,
          opacity,
        },
        style,
      ]}
    />
  );
}

export function MatchCardSkeleton() {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <SkeletonLoader width={100} height={12} />
        <SkeletonLoader width={80} height={12} />
      </View>
      <View style={styles.teamsRow}>
        <View style={styles.teamCol}>
          <SkeletonLoader width={52} height={52} borderRadius={26} />
          <SkeletonLoader width={60} height={12} />
          <SkeletonLoader width={40} height={20} />
        </View>
        <SkeletonLoader width={30} height={20} />
        <View style={styles.teamCol}>
          <SkeletonLoader width={52} height={52} borderRadius={26} />
          <SkeletonLoader width={60} height={12} />
          <SkeletonLoader width={40} height={20} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 16,
    gap: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  teamsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  teamCol: {
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
});
