import React from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  Platform,
} from "react-native";
import { MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "@/constants/colors";
import { StripedHeader } from "@/components/StripedHeader";
import { FormDots } from "@/components/FormDots";
import { TeamLogo } from "@/components/TeamLogo";
import { useTipping } from "@/context/TippingContext";

function StatCard({
  icon,
  label,
  value,
  subValue,
  color,
}: {
  icon: string;
  label: string;
  value: string | number;
  subValue?: string;
  color: string;
}) {
  return (
    <View style={[styles.statCard, { borderTopColor: color, borderTopWidth: 3 }]}>
      <MaterialCommunityIcons name={icon as any} size={24} color={color} />
      <Text style={styles.statValue}>{value}</Text>
      {subValue ? <Text style={styles.statSubValue}>{subValue}</Text> : null}
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function TipRow({ tip }: { tip: any }) {
  const isCorrect = tip.isCorrect === true;
  const isWrong = tip.isCorrect === false;
  const isPending = !tip.matchCompleted;

  const matchDate = new Date(tip.dateTime);
  const dateStr = matchDate.toLocaleDateString("en-AU", { day: "numeric", month: "short" });

  return (
    <View style={[styles.tipRow, isPending && styles.tipRowPending]}>
      <View style={styles.tipTeams}>
        <TeamLogo team={tip.tippedTeam} size={32} />
        <View style={styles.tipInfo}>
          <Text style={styles.tipTeamName}>{tip.tippedTeam}</Text>
          <Text style={styles.tipRound}>
            {tip.round} · {dateStr}
          </Text>
          <Text style={styles.tipMatchup} numberOfLines={1}>
            {tip.homeTeam} vs {tip.awayTeam}
          </Text>
        </View>
      </View>
      <View
        style={[
          styles.tipResult,
          isCorrect && styles.tipResultCorrect,
          isWrong && styles.tipResultWrong,
          isPending && styles.tipResultPending,
        ]}
      >
        {isPending ? (
          <Feather name="clock" size={16} color={Colors.textSecondary} />
        ) : isCorrect ? (
          <Feather name="check" size={16} color={Colors.win} />
        ) : (
          <Feather name="x" size={16} color={Colors.loss} />
        )}
        <Text
          style={[
            styles.tipResultText,
            isCorrect && { color: Colors.win },
            isWrong && { color: Colors.loss },
            isPending && { color: Colors.textSecondary },
          ]}
        >
          {isPending ? "PENDING" : isCorrect ? "CORRECT" : "WRONG"}
        </Text>
      </View>
    </View>
  );
}

export default function RecordScreen() {
  const insets = useSafeAreaInsets();
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const { tips, stats } = useTipping();

  const tipsArray = Object.values(tips).sort(
    (a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime()
  );

  const completedTips = tipsArray.filter((t) => t.matchCompleted);
  const recentForm = completedTips.slice(0, 5).map((t) =>
    t.isCorrect === true ? "W" : t.isCorrect === false ? "L" : "D"
  ) as Array<"W" | "L" | "D">;

  const streak = (() => {
    let count = 0;
    for (const tip of completedTips) {
      if (tip.isCorrect === true) count++;
      else break;
    }
    return count;
  })();

  return (
    <View style={[styles.container, { backgroundColor: Colors.background }]}>
      <StripedHeader
        title="My Record"
        subtitle={stats.total > 0 ? `${stats.accuracy}% accuracy · ${stats.total} tips placed` : "Start tipping to track your record"}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: bottomPad + 100 }]}
      >
        {stats.total === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="trophy-outline" size={60} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No tips yet</Text>
            <Text style={styles.emptyText}>
              Go to the Tips tab and tap on a team to place your first tip.
              Track your accuracy and beat the competition!
            </Text>
          </View>
        ) : (
          <>
            <View style={styles.statsGrid}>
              <StatCard
                icon="trophy"
                label="Correct"
                value={stats.correct}
                color={Colors.accentGreen}
              />
              <StatCard
                icon="close-circle"
                label="Wrong"
                value={stats.incorrect}
                color={Colors.accentRed}
              />
              <StatCard
                icon="clock-outline"
                label="Pending"
                value={stats.pending}
                color={Colors.accentGold}
              />
              <StatCard
                icon="percent"
                label="Accuracy"
                value={`${stats.accuracy}%`}
                color={Colors.navy}
              />
            </View>

            {streak > 0 && (
              <View style={styles.streakCard}>
                <MaterialCommunityIcons name="fire" size={28} color={Colors.accentOrange} />
                <View style={styles.streakInfo}>
                  <Text style={styles.streakValue}>{streak} in a row!</Text>
                  <Text style={styles.streakLabel}>Current correct streak</Text>
                </View>
              </View>
            )}

            {recentForm.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Recent Form</Text>
                <View style={styles.formContainer}>
                  <FormDots form={recentForm} size="md" />
                  <Text style={styles.formText}>
                    Last {recentForm.length} completed tips
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>All Tips ({tipsArray.length})</Text>
              <View style={styles.tipsList}>
                {tipsArray.map((tip) => (
                  <TipRow key={tip.matchId} tip={tip} />
                ))}
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 20,
  },
  emptyState: {
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 32,
    gap: 16,
  },
  emptyTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
  },
  emptyText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: Colors.backgroundCard,
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
  },
  statSubValue: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  streakCard: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: 14,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderWidth: 1,
    borderColor: Colors.accentOrange + "44",
  },
  streakInfo: {
    flex: 1,
  },
  streakValue: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
  },
  streakLabel: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
  },
  formContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: Colors.backgroundCard,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  formText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
  },
  tipsList: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  tipRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tipRowPending: {
    opacity: 0.7,
  },
  tipTeams: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  tipInfo: {
    flex: 1,
    gap: 2,
  },
  tipTeamName: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.white,
  },
  tipRound: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.textMuted,
  },
  tipMatchup: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
  },
  tipResult: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tipResultCorrect: {
    backgroundColor: Colors.win + "22",
    borderColor: Colors.win + "44",
  },
  tipResultWrong: {
    backgroundColor: Colors.loss + "22",
    borderColor: Colors.loss + "44",
  },
  tipResultPending: {
    backgroundColor: Colors.backgroundCardAlt,
  },
  tipResultText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
});
