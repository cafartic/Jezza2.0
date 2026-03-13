import React, { useState } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  Pressable,
  Platform,
  Animated,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "@/constants/colors";
import { TeamLogo } from "@/components/TeamLogo";
import { FormDots } from "@/components/FormDots";
import { InjuryList } from "@/components/InjuryList";
import { ConfidenceMeter } from "@/components/ConfidenceMeter";
import { SkeletonLoader } from "@/components/SkeletonLoader";
import { useTipping } from "@/context/TippingContext";
import { getMatches, getMatchTip } from "@workspace/api-client-react";
import type { Match, TipRecommendation } from "@workspace/api-client-react";

function SectionCard({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeader}>
        <MaterialCommunityIcons name={icon as any} size={18} color={Colors.accent} />
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

function TipButton({ team, isRecommended, isTipped, onPress }: {
  team: string;
  isRecommended: boolean;
  isTipped: boolean;
  onPress: () => void;
}) {
  const scale = React.useRef(new Animated.Value(1)).current;
  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.95, duration: 80, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
    onPress();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={handlePress}
        style={[
          styles.tipButton,
          isTipped && styles.tipButtonActive,
          isRecommended && !isTipped && styles.tipButtonRecommended,
        ]}
      >
        {isRecommended && (
          <MaterialCommunityIcons
            name="robot"
            size={14}
            color={isTipped ? Colors.white : Colors.accentGold}
          />
        )}
        <Text style={[
          styles.tipButtonText,
          isTipped && styles.tipButtonTextActive,
        ]}>
          {isTipped ? "TIPPED" : isRecommended ? "AI RECOMMENDS" : "TIP THIS TEAM"}
        </Text>
        {isTipped && <Feather name="check" size={14} color={Colors.white} />}
      </Pressable>
    </Animated.View>
  );
}

function TeamCompare({ match, aiPick }: { match: Match; aiPick?: string }) {
  return (
    <View style={styles.teamCompare}>
      <View style={styles.compareTeam}>
        <TeamLogo team={match.homeTeam} size={68} />
        <Text style={styles.compareTeamName}>{match.homeTeam}</Text>
        <Text style={styles.compareOdds}>${match.homeOdds.odds.toFixed(2)}</Text>
        <Text style={styles.comparePct}>
          {Math.round(match.homeOdds.impliedProbability * 100)}% implied
        </Text>
        <FormDots form={match.homeForm.last5 as any} size="sm" />
      </View>

      <View style={styles.compareCenter}>
        <Text style={styles.compareVs}>VS</Text>
        <View style={styles.h2hContainer}>
          <Text style={styles.h2hTitle}>H2H</Text>
          <Text style={styles.h2hRecord}>
            {match.headToHead.homeWins}–{match.headToHead.awayWins}
          </Text>
          <Text style={styles.h2hLast} numberOfLines={2}>
            Last: {match.headToHead.lastResult}
          </Text>
        </View>
      </View>

      <View style={styles.compareTeam}>
        <TeamLogo team={match.awayTeam} size={68} />
        <Text style={styles.compareTeamName}>{match.awayTeam}</Text>
        <Text style={styles.compareOdds}>${match.awayOdds.odds.toFixed(2)}</Text>
        <Text style={styles.comparePct}>
          {Math.round(match.awayOdds.impliedProbability * 100)}% implied
        </Text>
        <FormDots form={match.awayForm.last5 as any} size="sm" />
      </View>
    </View>
  );
}

function WeatherCard({ weather }: { weather: Match["weather"] }) {
  const icons: Record<string, string> = {
    Sunny: "weather-sunny",
    "Partly Cloudy": "weather-partly-cloudy",
    Overcast: "weather-cloudy",
    "Light Rain": "weather-rainy",
    Windy: "weather-windy",
    Clear: "weather-night-clear",
  };
  return (
    <View style={styles.weatherRow}>
      <MaterialCommunityIcons
        name={(icons[weather.condition] || "weather-partly-cloudy") as any}
        size={22}
        color={Colors.accent}
      />
      <Text style={styles.weatherText}>{weather.condition}</Text>
      <Text style={styles.weatherTemp}>{weather.tempCelsius}°C</Text>
      <View style={styles.weatherSep} />
      <MaterialCommunityIcons name="weather-windy" size={18} color={Colors.textMuted} />
      <Text style={styles.weatherWind}>{weather.windKph} km/h</Text>
      {weather.windKph > 30 && (
        <View style={styles.windWarning}>
          <Text style={styles.windWarningText}>HIGH WIND</Text>
        </View>
      )}
    </View>
  );
}

export default function MatchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const { getTip, setTip, removeTip } = useTipping();

  const round = id?.split("-")[1] || "Round 3";

  const { data: matches, isLoading: matchLoading } = useQuery({
    queryKey: ["matches", round],
    queryFn: () => getMatches({ round }),
  });

  const { data: tip, isLoading: tipLoading } = useQuery({
    queryKey: ["tip", id],
    queryFn: () => getMatchTip(id!),
    enabled: !!id,
  });

  const match: Match | undefined = matches?.find((m: Match) => m.id === id);
  const myTip = match ? getTip(match.id) : undefined;

  const handleTip = (team: string) => {
    if (!match) return;
    if (myTip?.tippedTeam === team) {
      removeTip(match.id);
    } else {
      setTip(match.id, {
        matchId: match.id,
        round: match.round,
        homeTeam: match.homeTeam,
        awayTeam: match.awayTeam,
        tippedTeam: team,
        matchCompleted: false,
        dateTime: match.dateTime,
      });
    }
  };

  if (matchLoading || !match) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: topPad + 20, backgroundColor: Colors.background }]}>
        <Pressable onPress={() => router.back()} style={[styles.backBtn, { top: topPad + 12 }]}>
          <Feather name="arrow-left" size={22} color={Colors.white} />
        </Pressable>
        <View style={{ padding: 16, gap: 16, marginTop: 60 }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonLoader key={i} height={i === 0 ? 120 : 60} />
          ))}
        </View>
      </View>
    );
  }

  const matchDate = new Date(match.dateTime);
  const dateStr = matchDate.toLocaleDateString("en-AU", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const timeStr = matchDate.toLocaleTimeString("en-AU", { hour: "2-digit", minute: "2-digit" });

  return (
    <View style={[styles.container, { backgroundColor: Colors.background }]}>
      <View style={[styles.navBar, { paddingTop: topPad + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={Colors.white} />
        </Pressable>
        <View style={styles.navInfo}>
          <Text style={styles.navRound}>{match.round}</Text>
          <Text style={styles.navDate}>{dateStr}</Text>
        </View>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad + 40 }]}
      >
        <View style={styles.matchMeta}>
          <Feather name="map-pin" size={12} color={Colors.textMuted} />
          <Text style={styles.venueText}>{match.venue}</Text>
          <Text style={styles.timeDot}>·</Text>
          <Text style={styles.timeText}>{timeStr}</Text>
        </View>

        <TeamCompare match={match} aiPick={tip?.recommendedTeam} />

        {tip && !tipLoading && (
          <SectionCard title="AI Recommendation" icon="robot">
            <View style={styles.aiRecommended}>
              <TeamLogo team={tip.recommendedTeam} size={48} />
              <View style={styles.aiTeamInfo}>
                <Text style={styles.aiLabel}>RECOMMENDED PICK</Text>
                <Text style={styles.aiTeamName}>{tip.recommendedTeam}</Text>
              </View>
            </View>
            <ConfidenceMeter confidence={tip.confidence} riskLevel={tip.riskLevel} />
            <View style={styles.reasoningBox}>
              <Text style={styles.reasoningText}>{tip.reasoning}</Text>
            </View>
            <View style={styles.keyFactors}>
              <Text style={styles.keyFactorsTitle}>Key Factors</Text>
              {tip.keyFactors.map((factor: string, i: number) => (
                <View key={i} style={styles.factorRow}>
                  <View style={styles.factorBullet} />
                  <Text style={styles.factorText}>{factor}</Text>
                </View>
              ))}
            </View>
          </SectionCard>
        )}

        {tipLoading && (
          <View style={styles.sectionCard}>
            <SkeletonLoader height={140} borderRadius={12} />
          </View>
        )}

        <SectionCard title="Expert & Public Tips" icon="podium">
          <View style={styles.tipsComparison}>
            <View style={styles.tipsGroup}>
              <Text style={styles.tipsGroupLabel}>Expert Tipsters</Text>
              <View style={styles.tipsBar}>
                <View style={[styles.tipsBarHome, { flex: match.expertTips.homePercent }]} />
                <View style={[styles.tipsBarAway, { flex: match.expertTips.awayPercent }]} />
              </View>
              <View style={styles.tipsNumbers}>
                <Text style={styles.tipsHome}>{match.expertTips.homePercent}%</Text>
                <Text style={styles.tipsTotal}>{match.expertTips.totalExperts} experts</Text>
                <Text style={styles.tipsAway}>{match.expertTips.awayPercent}%</Text>
              </View>
            </View>
            <View style={styles.tipsGroup}>
              <Text style={styles.tipsGroupLabel}>Public Tips</Text>
              <View style={styles.tipsBar}>
                <View style={[styles.tipsBarHome, { flex: match.publicTips.homePercent }]} />
                <View style={[styles.tipsBarAway, { flex: match.publicTips.awayPercent }]} />
              </View>
              <View style={styles.tipsNumbers}>
                <Text style={styles.tipsHome}>{match.publicTips.homePercent}%</Text>
                <Text style={styles.tipsTotal}>public</Text>
                <Text style={styles.tipsAway}>{match.publicTips.awayPercent}%</Text>
              </View>
            </View>
          </View>
          <View style={styles.tipsTeamLabels}>
            <Text style={styles.tipsTeamLabel} numberOfLines={1}>{match.homeTeam}</Text>
            <Text style={[styles.tipsTeamLabel, { textAlign: "right" }]} numberOfLines={1}>{match.awayTeam}</Text>
          </View>
        </SectionCard>

        <SectionCard title="Match Conditions" icon="weather-partly-cloudy">
          <WeatherCard weather={match.weather} />
        </SectionCard>

        <View style={styles.injurySection}>
          <SectionCard title={`${match.homeTeam} Injuries`} icon="medical-bag">
            <InjuryList injuries={match.homeInjuries as any} teamName={match.homeTeam} />
          </SectionCard>
          <SectionCard title={`${match.awayTeam} Injuries`} icon="medical-bag">
            <InjuryList injuries={match.awayInjuries as any} teamName={match.awayTeam} />
          </SectionCard>
        </View>

        <View style={styles.tipActions}>
          <TipButton
            team={match.homeTeam}
            isRecommended={tip?.recommendedTeam === match.homeTeam}
            isTipped={myTip?.tippedTeam === match.homeTeam}
            onPress={() => handleTip(match.homeTeam)}
          />
          <TipButton
            team={match.awayTeam}
            isRecommended={tip?.recommendedTeam === match.awayTeam}
            isTipped={myTip?.tippedTeam === match.awayTeam}
            onPress={() => handleTip(match.awayTeam)}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
  },
  navBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: Colors.navyDark,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 12,
  },
  backBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: Colors.backgroundCard,
  },
  navInfo: {
    flex: 1,
    alignItems: "center",
  },
  navRound: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
  },
  navDate: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
  },
  scrollContent: {
    padding: 16,
    gap: 14,
  },
  matchMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 4,
  },
  venueText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
  },
  timeDot: {
    color: Colors.textMuted,
  },
  timeText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.white,
  },
  teamCompare: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: 16,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  compareTeam: {
    flex: 1,
    alignItems: "center",
    gap: 8,
  },
  compareTeamName: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.white,
    textAlign: "center",
  },
  compareOdds: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: Colors.accent,
  },
  comparePct: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
  },
  compareCenter: {
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 8,
  },
  compareVs: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    color: Colors.textMuted,
    letterSpacing: 2,
  },
  h2hContainer: {
    alignItems: "center",
    backgroundColor: Colors.backgroundCardAlt,
    borderRadius: 10,
    padding: 10,
    minWidth: 70,
    gap: 3,
  },
  h2hTitle: {
    fontSize: 9,
    fontFamily: "Inter_600SemiBold",
    color: Colors.textMuted,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  h2hRecord: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
  },
  h2hLast: {
    fontSize: 9,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
    textAlign: "center",
    maxWidth: 70,
  },
  sectionCard: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: 16,
    padding: 16,
    gap: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
  },
  aiRecommended: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: Colors.backgroundCardAlt,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.navyLight + "44",
  },
  aiTeamInfo: {
    flex: 1,
    gap: 4,
  },
  aiLabel: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    color: Colors.accentGold,
    letterSpacing: 1,
  },
  aiTeamName: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
  },
  reasoningBox: {
    backgroundColor: Colors.backgroundCardAlt,
    borderRadius: 10,
    padding: 14,
    borderLeftWidth: 3,
    borderLeftColor: Colors.accent,
  },
  reasoningText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  keyFactors: {
    gap: 10,
  },
  keyFactorsTitle: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  factorRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  factorBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.navy,
    marginTop: 6,
  },
  factorText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.white,
    lineHeight: 20,
  },
  tipsComparison: {
    gap: 14,
  },
  tipsGroup: {
    gap: 8,
  },
  tipsGroupLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  tipsBar: {
    height: 12,
    borderRadius: 6,
    overflow: "hidden",
    flexDirection: "row",
  },
  tipsBarHome: {
    backgroundColor: Colors.navy,
  },
  tipsBarAway: {
    backgroundColor: Colors.backgroundCardAlt,
  },
  tipsNumbers: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tipsHome: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: Colors.navyLight,
  },
  tipsAway: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: Colors.textSecondary,
  },
  tipsTotal: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.textMuted,
  },
  tipsTeamLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  tipsTeamLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.textSecondary,
    flex: 1,
  },
  weatherRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },
  weatherText: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    color: Colors.white,
    flex: 1,
  },
  weatherTemp: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
  },
  weatherSep: {
    width: 1,
    height: 16,
    backgroundColor: Colors.border,
  },
  weatherWind: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
  },
  windWarning: {
    backgroundColor: Colors.accentOrange + "22",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: Colors.accentOrange,
  },
  windWarningText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    color: Colors.accentOrange,
    letterSpacing: 0.5,
  },
  injurySection: {
    gap: 14,
  },
  tipActions: {
    gap: 10,
    paddingTop: 8,
  },
  tipButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.backgroundCard,
  },
  tipButtonActive: {
    backgroundColor: Colors.navy,
    borderColor: Colors.navyLight,
  },
  tipButtonRecommended: {
    borderColor: Colors.accentGold,
    borderStyle: "dashed",
  },
  tipButtonText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: Colors.textSecondary,
    letterSpacing: 0.8,
  },
  tipButtonTextActive: {
    color: Colors.white,
  },
});
