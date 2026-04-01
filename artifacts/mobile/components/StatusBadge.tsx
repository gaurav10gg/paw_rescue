import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

interface StatusBadgeProps {
  status: "OPEN" | "IN_PROGRESS" | "RESCUED" | string;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const colors = useColors();

  if (status === "RESCUED") {
    return (
      <View style={[styles.badge, { backgroundColor: colors.mintTint }]}>
        <Feather name="check-circle" size={11} color={colors.primary} />
        <Text style={[styles.text, { color: colors.primary }]}>Rescued</Text>
      </View>
    );
  }
  if (status === "IN_PROGRESS") {
    return (
      <View style={[styles.badge, { backgroundColor: "#FFF3DC" }]}>
        <Feather name="clock" size={11} color={colors.amber} />
        <Text style={[styles.text, { color: "#B07D00" }]}>In Progress</Text>
      </View>
    );
  }
  return (
    <View style={[styles.badge, { backgroundColor: "#F0F0EE" }]}>
      <Feather name="alert-circle" size={11} color={colors.mutedForeground} />
      <Text style={[styles.text, { color: colors.mutedForeground }]}>Open</Text>
    </View>
  );
}

export function UrgencyBadge({ urgency }: { urgency: string }) {
  const colors = useColors();
  const config =
    urgency === "CRITICAL"
      ? { bg: "#FFE8E0", color: colors.deepCoral, label: "Critical" }
      : urgency === "STABLE"
      ? { bg: "#E8F5F0", color: colors.primary, label: "Stable" }
      : { bg: "#FFF3DC", color: "#B07D00", label: "Moderate" };

  return (
    <View style={[styles.badge, { backgroundColor: config.bg }]}>
      <Text style={[styles.text, { color: config.color }]}>{config.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 4,
  },
  text: {
    fontSize: 11,
    fontWeight: "600",
  },
});
