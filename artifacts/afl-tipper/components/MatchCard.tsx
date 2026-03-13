import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
} from "react-native";
import { router } from "expo-router";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { TeamLogo } from "@/components/TeamLogo";
import { FormDots } from "@/components/FormDots";
import { useTipping } from "@/context/TippingContext";
import type { Match } from "@workspace/api-client-react";

type Props = {
  match: Match;
};

function OddsBar({ homePercent, awayPercent }: { homePercent: number; awayPercent: number }) {
  return (
    <View style={styles.oddsBarContainer}>
      <View style={[styles.oddsBarHome, { flex: homePercent }]} />
      <View style={[styles.oddsBarAway, { flex: awayPercent }]} />
    </View>
  );
}

export function MatchCard({ match }: Props) {
  const { getTip, setTip, removeTip } = useTipping();
  const tip = getTip(match.id);
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const matchDate = new Date(match.dateTime);
  const dayOfWeek = matchDate.toLocaleDateString("en-AU", { weekday: "short" });
  const dateStr = matchDate.toLocaleDateString("en-AU", { day: "numeric", month: "short" });
  const timeStr = matchDate.toLocaleTimeString("en-AU", { hour: "2-digit", minute: "2-digit" });

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.98, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
    router.push({ pathname: "/match/[id]", params: { id: match.id } });
  };

  const handleTip = (team: string) => {
    if (tip?.tippedTeam === team) {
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

  const homeTipped = tip?.tippedTeam === match.homeTeam;
  const awayTipped = tip?.tippedTeam === match.awayTeam;

  const expertFavour = match.expertTips.homePercent >= match.expertTips.awayPercent
    ? match.homeTeam : match.awayTeam;
  const oddsLeader = match.homeOdds.impliedProbability >= match.awayOdds.impliedProbability
    ? match.homeTeam : match.awayTeam;

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }] }]}>
      <Pressable onPress={handlePress} style={styles.card}>
        <View style={styles.matchHeader}>
          <View style={styles.dateBlock}>
            <Text style={styles.dayText}>{dayOfWeek} {dateStr}</Text>
            <Text style={styles.timeText}>{timeStr}</Text>
          </View>
          <View style={styles.venueBlock}>
            <Feather name="map-pin" size={11} color={Colors.textMuted} />
            <Text style={styles.venueText} numberOfLines={1}>{match.venue.split(",")[0]}</Text>
          </View>
        </View>

        <View style={styles.teamsRow}>
          <Pressable
            onPress={() => handleTip(match.homeTeam)}
            style={[styles.teamSide, homeTipped && styles.teamSideTipped]}
          >
            <TeamLogo team={match.homeTeam} size={52} />
            <Text style={[styles.teamName, homeTipped && styles.teamNameTipped]} numberOfLines={2}>
              {match.homeTeam}
            </Text>
            <Text style={[styles.oddsText, homeTipped && styles.oddsTextTipped]}>
              ${match.homeOdds.odds.toFixed(2)}
            </Text>
            <FormDots form={match.homeForm.last5 as any} size="sm" />
            {homeTipped && (
              <View style={styles.tippedBadge}>
                <Feather name="check" size={10} color={Colors.white} />
                <Text style={styles.tippedText}>TIPPED</Text>
              </View>
            )}
          </Pressable>

          <View style={styles.vsBlock}>
            <Text style={styles.vsText}>VS</Text>
            <View style={styles.indicatorsCol}>
              <View style={styles.indicator}>
                <MaterialCommunityIcons name="podium" size={12} color={Colors.textMuted} />
                <Text style={styles.indicatorText} numberOfLines={1}>
                  {expertFavour.split(" ").pop()}
                </Text>
              </View>
              <View style={styles.indicator}>
                <MaterialCommunityIcons name="currency-usd" size={12} color={Colors.textMuted} />
                <Text style={styles.indicatorText} numberOfLines={1}>
                  {oddsLeader.split(" ").pop()}
                </Text>
              </View>
            </View>
          </View>

          <Pressable
            onPress={() => handleTip(match.awayTeam)}
            style={[styles.teamSide, awayTipped && styles.teamSideTipped]}
          >
            <TeamLogo team={match.awayTeam} size={52} />
            <Text style={[styles.teamName, awayTipped && styles.teamNameTipped]} numberOfLines={2}>
              {match.awayTeam}
            </Text>
            <Text style={[styles.oddsText, awayTipped && styles.oddsTextTipped]}>
              ${match.awayOdds.odds.toFixed(2)}
            </Text>
            <FormDots form={match.awayForm.last5 as any} size="sm" />
            {awayTipped && (
              <View style={styles.tippedBadge}>
                <Feather name="check" size={10} color={Colors.white} />
                <Text style={styles.tippedText}>TIPPED</Text>
              </View>
            )}
          </Pressable>
        </View>

        <View style={styles.footer}>
          <OddsBar
            homePercent={match.expertTips.homePercent}
            awayPercent={match.expertTips.awayPercent}
          />
          <View style={styles.footerRow}>
            <Text style={styles.footerLabel}>
              Experts: {match.expertTips.homePercent}%
            </Text>
            <Text style={styles.footerTip}>Tap team to tip • Tap card for analysis</Text>
            <Text style={styles.footerLabel}>
              {match.expertTips.awayPercent}%
            </Text>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  matchHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  dateBlock: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },
  dayText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.white,
  },
  timeText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
  },
  venueBlock: {
    flexDirection: "row",
    gap: 4,
    alignItems: "center",
    flex: 1,
    justifyContent: "flex-end",
  },
  venueText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.textMuted,
    maxWidth: 120,
  },
  teamsRow: {
    flexDirection: "row",
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
  teamSide: {
    flex: 1,
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  teamSideTipped: {
    backgroundColor: "rgba(0, 48, 135, 0.3)",
    borderWidth: 1.5,
    borderColor: Colors.navy,
  },
  teamName: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 16,
  },
  teamNameTipped: {
    color: Colors.white,
  },
  oddsText: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: Colors.accent,
  },
  oddsTextTipped: {
    color: Colors.accentGold,
  },
  tippedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: Colors.navy,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  tippedText: {
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
    letterSpacing: 0.5,
  },
  vsBlock: {
    alignItems: "center",
    justifyContent: "center",
    width: 60,
    gap: 10,
  },
  vsText: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    color: Colors.textMuted,
    letterSpacing: 2,
  },
  indicatorsCol: {
    gap: 6,
    alignItems: "center",
  },
  indicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  indicatorText: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    color: Colors.textMuted,
    maxWidth: 45,
  },
  footer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 6,
  },
  oddsBarContainer: {
    flexDirection: "row",
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  oddsBarHome: {
    backgroundColor: Colors.navy,
  },
  oddsBarAway: {
    backgroundColor: Colors.textMuted,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: Colors.textSecondary,
  },
  footerTip: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    color: Colors.textMuted,
    textAlign: "center",
  },
});
