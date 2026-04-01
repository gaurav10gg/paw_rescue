import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Linking } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

interface Org {
  id: number;
  name: string;
  type: string;
  distanceKm?: number;
  contactPhone?: string | null;
  contactWhatsapp?: string | null;
  operatingHours?: string | null;
  isActive?: boolean;
}

export default function OrgCard({ org }: { org: Org }) {
  const colors = useColors();

  const typeColor =
    org.type === "NGO"
      ? { bg: colors.secondary, color: colors.primaryDark }
      : org.type === "VET"
      ? { bg: "#EBF3FF", color: "#1A56A5" }
      : { bg: "#FFF3DC", color: "#B07D00" };

  function callOrg() {
    if (org.contactPhone) Linking.openURL(`tel:${org.contactPhone}`);
  }

  function whatsappOrg() {
    if (org.contactWhatsapp) {
      const num = org.contactWhatsapp.replace(/\D/g, "");
      Linking.openURL(`https://wa.me/${num}`);
    }
  }

  return (
    <View style={[styles.card, { backgroundColor: colors.card }]}>
      {/* Top section */}
      <View style={styles.header}>
        <View style={[styles.typeBadge, { backgroundColor: typeColor.bg }]}>
          <Text style={[styles.typeText, { color: typeColor.color }]}>{org.type}</Text>
        </View>
        {org.isActive && (
          <View style={styles.activeDot}>
            <View style={[styles.dot, { backgroundColor: colors.primary }]} />
            <Text style={[styles.activeText, { color: colors.primary }]}>Active</Text>
          </View>
        )}
      </View>

      {/* Name — fixed 2-line height so all cards are uniform */}
      <Text style={[styles.name, { color: colors.primaryDark }]} numberOfLines={2}>
        {org.name}
      </Text>

      {/* Meta info */}
      <View style={styles.metaSection}>
        {org.distanceKm !== undefined && (
          <View style={styles.row}>
            <Feather name="map-pin" size={11} color={colors.mutedForeground} />
            <Text style={[styles.meta, { color: colors.mutedForeground }]}>
              {org.distanceKm.toFixed(1)} km
            </Text>
          </View>
        )}
        {org.operatingHours && (
          <View style={styles.row}>
            <Feather name="clock" size={11} color={colors.mutedForeground} />
            <Text style={[styles.meta, { color: colors.mutedForeground }]} numberOfLines={1}>
              {org.operatingHours}
            </Text>
          </View>
        )}
      </View>

      {/* Spacer pushes buttons to bottom */}
      <View style={styles.spacer} />

      {/* Buttons — always at the bottom */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: colors.primary }]}
          onPress={callOrg}
          activeOpacity={0.8}
        >
          <Feather name="phone" size={13} color="#fff" />
          <Text style={styles.actionBtnText}>Call</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: "#25D366" }]}
          onPress={whatsappOrg}
          activeOpacity={0.8}
        >
          <Feather name="message-circle" size={13} color="#fff" />
          <Text style={styles.actionBtnText}>WhatsApp</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 190,
    height: 186,
    borderRadius: 14,
    padding: 14,
    marginRight: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    flexDirection: "column",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  typeText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  activeDot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  activeText: {
    fontSize: 10,
    fontWeight: "600",
  },
  name: {
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 18,
    height: 36,
    marginBottom: 6,
  },
  metaSection: {
    gap: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  meta: {
    fontSize: 11,
    flex: 1,
  },
  spacer: {
    flex: 1,
  },
  actions: {
    flexDirection: "row",
    gap: 6,
    marginTop: 10,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 7,
    borderRadius: 8,
    gap: 4,
  },
  actionBtnText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },
});
