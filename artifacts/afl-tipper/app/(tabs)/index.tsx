import React, { useState, useCallback } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  Pressable,
  RefreshControl,
  Platform,
  Image,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "@/constants/colors";
import { MatchCard } from "@/components/MatchCard";
import { MatchCardSkeleton } from "@/components/SkeletonLoader";
import { StripedHeader } from "@/components/StripedHeader";
import { useTipping } from "@/context/TippingContext";
import { fetchMatches } from "@/services/afl";
import type { Match } from "@/services/afl";

const ROUNDS = ["Round 1", "Round 2", "Round 3", "Round 4", "Round 5", "Round 6"];

export default function TipsScreen() {
  const insets = useSafeAreaInsets();
  const [selectedRound, setSelectedRound] = useState("Round 1");
  const { stats, tips } = useTipping();

  const roundNum = parseInt(selectedRound.replace(/\D/g, "")) || 1;

  const { data: matches, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ["matches", roundNum],
    queryFn: () => fetchMatches(roundNum),
  });

  const tippedCount = matches ? matches.filter((m: Match) => tips[m.id]).length : 0;
  const totalMatches = matches?.length || 0;

  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const renderItem = useCallback(({ item }: { item: Match }) => (
    <MatchCard match={item} />
  ), [tips]);

  const renderHeader = () => (
    <>
      <View style={styles.roundSelector}>
        <FlatList
          horizontal
          data={ROUNDS}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.roundList}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => setSelectedRound(item)}
              style={[
                styles.roundPill,
                selectedRound === item && styles.roundPillActive,
              ]}
            >
              <Text
                style={[
                  styles.roundPillText,
                  selectedRound === item && styles.roundPillTextActive,
                ]}
              >
                {item}
              </Text>
            </Pressable>
          )}
        />
      </View>

      {totalMatches > 0 && (
        <View style={styles.progressBar}>
          <View style={styles.progressInfo}>
            <Text style={styles.progressLabel}>
              {tippedCount}/{totalMatches} tips submitted
            </Text>
            <Text style={styles.progressPct}>
              {Math.round((tippedCount / totalMatches) * 100)}%
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${(tippedCount / totalMatches) * 100}%` as any },
              ]}
            />
          </View>
        </View>
      )}
    </>
  );

  const renderEmpty = () => {
    if (isLoading) {
      return (
        <View>
          {Array.from({ length: 4 }).map((_, i) => (
            <MatchCardSkeleton key={i} />
          ))}
        </View>
      );
    }
    if (isError) {
      return (
        <View style={styles.errorContainer}>
          <Feather name="wifi-off" size={32} color={Colors.textMuted} />
          <Text style={styles.errorTitle}>Unable to load matches</Text>
          <Text style={styles.errorText}>Check your connection and try again</Text>
          <Pressable style={styles.retryBtn} onPress={() => refetch()}>
            <Text style={styles.retryText}>Try Again</Text>
          </Pressable>
        </View>
      );
    }
    return null;
  };

  return (
    <View style={[styles.container, { backgroundColor: Colors.background }]}>
      <StripedHeader
        title="Jezza 2.0"
        subtitle={`${selectedRound} · ${stats.correct}/${stats.total > 0 ? stats.total - stats.pending : 0} correct`}
        rightElement={
          <View style={styles.jezzaFrame}>
            <Image
              source={require("@/assets/images/jezza.png")}
              style={styles.jezzaImage}
              resizeMode="cover"
            />
          </View>
        }
      />

      <FlatList
        data={isLoading ? [] : (matches || [])}
        keyExtractor={(item: Match) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: bottomPad + 100 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={Colors.white}
            colors={[Colors.navy]}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    paddingTop: 8,
  },
  roundSelector: {
    paddingBottom: 12,
  },
  roundList: {
    paddingHorizontal: 16,
    gap: 8,
  },
  roundPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.backgroundCard,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  roundPillActive: {
    backgroundColor: Colors.navy,
    borderColor: Colors.navyLight,
  },
  roundPillText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.textSecondary,
  },
  roundPillTextActive: {
    color: Colors.white,
    fontFamily: "Inter_600SemiBold",
  },
  progressBar: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: Colors.backgroundCard,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 8,
  },
  progressInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  progressLabel: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.textSecondary,
  },
  progressPct: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
  },
  progressTrack: {
    height: 6,
    backgroundColor: Colors.border,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: Colors.navy,
    borderRadius: 3,
  },
  errorContainer: {
    padding: 40,
    alignItems: "center",
    gap: 12,
  },
  errorTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    color: Colors.white,
  },
  errorText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
    textAlign: "center",
  },
  retryBtn: {
    marginTop: 8,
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
  jezzaFrame: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: Colors.white,
    overflow: "hidden",
    marginBottom: 2,
  },
  jezzaImage: {
    width: "100%",
    height: "100%",
  },
});
