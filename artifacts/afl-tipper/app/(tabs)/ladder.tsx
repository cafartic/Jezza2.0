import React from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  Pressable,
  Platform,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "@/constants/colors";
import { StripedHeader } from "@/components/StripedHeader";
import { FormDots } from "@/components/FormDots";
import { TeamLogo } from "@/components/TeamLogo";
import { SkeletonLoader } from "@/components/SkeletonLoader";
import { getStandings } from "@workspace/api-client-react";
import type { StandingEntry } from "@workspace/api-client-react";

function PositionBadge({ position }: { position: number }) {
  const isTop4 = position <= 4;
  const isTop8 = position <= 8;
  const bg = isTop4 ? Colors.navy : isTop8 ? Colors.backgroundCardAlt : "transparent";
  const border = isTop4 ? Colors.navyLight : isTop8 ? Colors.border : Colors.border;

  return (
    <View style={[styles.posBadge, { backgroundColor: bg, borderColor: border }]}>
      <Text style={[styles.posText, isTop4 && { color: Colors.white }]}>
        {position}
      </Text>
    </View>
  );
}

function LadderRow({ entry, index }: { entry: StandingEntry; index: number }) {
  const isGeelong = entry.team === "Geelong Cats";
  return (
    <View
      style={[
        styles.row,
        index % 2 === 0 && styles.rowAlt,
        isGeelong && styles.rowGeelong,
        entry.position === 4 && styles.rowBorderBottom,
        entry.position === 8 && styles.rowBorderBottom,
      ]}
    >
      <PositionBadge position={entry.position} />

      <TeamLogo team={entry.team} size={34} />

      <View style={styles.teamInfo}>
        <Text style={[styles.teamName, isGeelong && styles.teamNameGeelong]} numberOfLines={1}>
          {entry.team}
        </Text>
        <Text style={styles.teamStats}>
          P{entry.played} · {entry.wins}W {entry.losses}L
        </Text>
      </View>

      <View style={styles.statsCol}>
        <Text style={styles.ptsText}>{entry.points}</Text>
        <Text style={styles.statsLabel}>pts</Text>
      </View>

      <View style={styles.statsCol}>
        <Text style={styles.pctText}>{entry.percentage.toFixed(1)}%</Text>
        <Text style={styles.statsLabel}>%</Text>
      </View>

      <FormDots form={entry.form as any} size="sm" />
    </View>
  );
}

export default function LadderScreen() {
  const insets = useSafeAreaInsets();
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const { data: standings, isLoading, isError, refetch } = useQuery({
    queryKey: ["standings"],
    queryFn: () => getStandings(),
  });

  const renderSkeleton = () => (
    <View style={styles.skeletonContainer}>
      {Array.from({ length: 10 }).map((_, i) => (
        <View key={i} style={styles.skeletonRow}>
          <SkeletonLoader width={30} height={30} borderRadius={6} />
          <SkeletonLoader width={34} height={34} borderRadius={17} />
          <SkeletonLoader width={120} height={12} style={{ flex: 1 }} />
          <SkeletonLoader width={30} height={12} />
          <SkeletonLoader width={50} height={12} />
        </View>
      ))}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: Colors.background }]}>
      <StripedHeader title="AFL Ladder" subtitle="2026 Season — Round 3" />

      <View style={styles.tableHeader}>
        <View style={styles.posBadge} />
        <View style={{ width: 34 }} />
        <Text style={[styles.tableHeaderText, { flex: 1 }]}>Team</Text>
        <Text style={styles.tableHeaderText}>PTS</Text>
        <Text style={styles.tableHeaderText}>%</Text>
        <Text style={styles.tableHeaderText}>Form</Text>
      </View>

      {isLoading && renderSkeleton()}
      {isError && (
        <View style={styles.errorContainer}>
          <Feather name="wifi-off" size={32} color={Colors.textMuted} />
          <Text style={styles.errorText}>Failed to load ladder</Text>
          <Pressable style={styles.retryBtn} onPress={() => refetch()}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      )}

      {standings && (
        <FlatList
          data={standings}
          keyExtractor={(item: StandingEntry) => item.team}
          renderItem={({ item, index }) => <LadderRow entry={item} index={index} />}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: bottomPad + 100 }}
        />
      )}

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.navy }]} />
          <Text style={styles.legendText}>Finals (Top 8)</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.navyLight }]} />
          <Text style={styles.legendText}>Top 4</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tableHeaderText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: Colors.textMuted,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    width: 50,
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 10,
  },
  rowAlt: {
    backgroundColor: Colors.backgroundCard + "55",
  },
  rowGeelong: {
    backgroundColor: "rgba(0, 48, 135, 0.15)",
    borderLeftWidth: 3,
    borderLeftColor: Colors.navy,
  },
  rowBorderBottom: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.border,
    marginBottom: 2,
  },
  posBadge: {
    width: 30,
    height: 30,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  posText: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    color: Colors.textSecondary,
  },
  teamInfo: {
    flex: 1,
    gap: 2,
  },
  teamName: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.white,
  },
  teamNameGeelong: {
    color: Colors.accentGold,
  },
  teamStats: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.textMuted,
  },
  statsCol: {
    width: 50,
    alignItems: "center",
  },
  ptsText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
  },
  pctText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: Colors.textSecondary,
  },
  statsLabel: {
    fontSize: 9,
    fontFamily: "Inter_400Regular",
    color: Colors.textMuted,
    textTransform: "uppercase",
  },
  legend: {
    flexDirection: "row",
    gap: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.background,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
  },
  skeletonContainer: {
    padding: 16,
    gap: 12,
  },
  skeletonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  errorContainer: {
    padding: 40,
    alignItems: "center",
    gap: 12,
  },
  errorText: {
    fontSize: 16,
    fontFamily: "Inter_500Medium",
    color: Colors.textSecondary,
  },
  retryBtn: {
    backgroundColor: Colors.navy,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.white,
  },
});
