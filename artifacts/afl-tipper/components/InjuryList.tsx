import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";

type InjuryStatus = "out" | "doubtful" | "questionable" | "probable";

type Injury = {
  player: string;
  status: InjuryStatus;
  injury: string;
};

type Props = {
  injuries: Injury[];
  teamName: string;
};

const STATUS_CONFIG: Record<InjuryStatus, { color: string; icon: string; label: string }> = {
  out: { color: Colors.accentRed, icon: "close-circle", label: "OUT" },
  doubtful: { color: Colors.accentOrange, icon: "alert-circle", label: "DOUBT" },
  questionable: { color: Colors.accentGold, icon: "help-circle", label: "QUES" },
  probable: { color: Colors.accentGreen, icon: "check-circle", label: "PROB" },
};

export function InjuryList({ injuries, teamName }: Props) {
  if (injuries.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <MaterialCommunityIcons name="check-circle-outline" size={16} color={Colors.accentGreen} />
        <Text style={styles.emptyText}>No injuries reported</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {injuries.map((injury, idx) => {
        const config = STATUS_CONFIG[injury.status];
        return (
          <View key={idx} style={styles.injuryRow}>
            <MaterialCommunityIcons name={config.icon as any} size={16} color={config.color} />
            <View style={styles.injuryInfo}>
              <Text style={styles.playerName}>{injury.player}</Text>
              <Text style={styles.injuryType}>{injury.injury}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: config.color + "22", borderColor: config.color }]}>
              <Text style={[styles.statusText, { color: config.color }]}>{config.label}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  emptyContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 4,
  },
  emptyText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.accentGreen,
  },
  injuryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  injuryInfo: {
    flex: 1,
  },
  playerName: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.white,
  },
  injuryType: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
    textTransform: "capitalize",
  },
  statusBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.3,
  },
});
