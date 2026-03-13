import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Colors } from "@/constants/colors";

const TEAM_COLORS: Record<string, { primary: string; secondary: string; abbrev: string }> = {
  "Geelong Cats": { primary: "#003087", secondary: "#FFFFFF", abbrev: "GEE" },
  "Collingwood": { primary: "#1A1A1A", secondary: "#FFFFFF", abbrev: "COL" },
  "Carlton": { primary: "#002B5C", secondary: "#FFFFFF", abbrev: "CAR" },
  "Richmond": { primary: "#1A1A1A", secondary: "#FFD700", abbrev: "RIC" },
  "Sydney Swans": { primary: "#E02020", secondary: "#FFFFFF", abbrev: "SYD" },
  "Brisbane Lions": { primary: "#7B0028", secondary: "#F4A72A", abbrev: "BRI" },
  "Melbourne": { primary: "#003087", secondary: "#CC0000", abbrev: "MEL" },
  "Hawthorn": { primary: "#4D2004", secondary: "#FBB731", abbrev: "HAW" },
  "Essendon": { primary: "#CC0000", secondary: "#1A1A1A", abbrev: "ESS" },
  "Port Adelaide": { primary: "#007A8C", secondary: "#1A1A1A", abbrev: "POR" },
  "GWS Giants": { primary: "#F47920", secondary: "#1A1A1A", abbrev: "GWS" },
  "Adelaide Crows": { primary: "#002B5C", secondary: "#E21837", abbrev: "ADE" },
  "Western Bulldogs": { primary: "#003087", secondary: "#CC0000", abbrev: "WBD" },
  "St Kilda": { primary: "#ED0F05", secondary: "#1A1A1A", abbrev: "STK" },
  "West Coast Eagles": { primary: "#003087", secondary: "#F5A623", abbrev: "WCE" },
  "Fremantle": { primary: "#4B0082", secondary: "#FFFFFF", abbrev: "FRE" },
  "North Melbourne": { primary: "#003087", secondary: "#FFFFFF", abbrev: "NME" },
  "Gold Coast Suns": { primary: "#E87722", secondary: "#CC0000", abbrev: "GCS" },
};

type Props = {
  team: string;
  size?: number;
};

export function TeamLogo({ team, size = 48 }: Props) {
  const config = TEAM_COLORS[team] || { primary: "#333", secondary: "#FFF", abbrev: team.substring(0, 3).toUpperCase() };
  const fontSize = size * 0.28;

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: config.primary,
          borderColor: config.secondary,
          borderWidth: size * 0.06,
        },
      ]}
    >
      <Text style={[styles.abbrev, { fontSize, color: config.secondary }]}>
        {config.abbrev}
      </Text>
    </View>
  );
}

export function getTeamColor(team: string): string {
  return TEAM_COLORS[team]?.primary || Colors.navy;
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  abbrev: {
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
});
