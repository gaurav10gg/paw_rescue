import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  Modal,
  Pressable,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import StatusBadge, { UrgencyBadge } from "@/components/StatusBadge";
import { useMarkRescued, useLikeReport } from "@/hooks/useApi";
import { useAuth } from "@/context/AuthContext";

interface Report {
  id: number;
  animalType: string;
  description: string;
  addressText?: string | null;
  urgency: string;
  status: string;
  photoUrls: string[];
  likeCount: number;
  commentCount: number;
  createdAt: string;
  reporter?: { id: number; name: string; avatarUrl?: string | null } | null;
  reporterId?: number | null;
}

const ANIMAL_FEATHER_ICONS: Record<string, "feather" | "wind" | "sun" | "truck" | "alert-triangle" | "more-horizontal"> = {
  Dog: "feather",
  Cat: "wind",
  Bird: "sun",
  Cattle: "truck",
  Wildlife: "alert-triangle",
  Other: "more-horizontal",
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function ReportCard({ report, onPress }: { report: Report; onPress?: () => void }) {
  const colors = useColors();
  const { user } = useAuth();
  const markRescued = useMarkRescued();
  const likeReport = useLikeReport();
  const [imageExpanded, setImageExpanded] = useState(false);

  const isOwn = user && report.reporterId === user.id;
  const animalIcon = ANIMAL_FEATHER_ICONS[report.animalType] ?? "more-horizontal";

  function handleMarkRescued() {
    if (!user) {
      Alert.alert("Sign in required", "Please sign in to mark animals as rescued.");
      return;
    }
    Alert.alert(
      "Mark as Rescued",
      "Did you or someone rescue this animal?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          style: "default",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            markRescued.mutate({ reportId: report.id, userId: user.id });
          },
        },
      ]
    );
  }

  function handleLike() {
    if (!user) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    likeReport.mutate({ reportId: report.id, userId: user.id });
  }

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card }]}
      onPress={onPress}
      activeOpacity={0.95}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={styles.avatarText}>
            {report.reporter?.name?.charAt(0).toUpperCase() ?? "?"}
          </Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={[styles.reporterName, { color: colors.foreground }]}>
            {report.reporter?.name ?? "Anonymous"}
          </Text>
          <View style={styles.metaRow}>
            <Feather name="map-pin" size={10} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              {report.addressText ?? "Unknown location"}
            </Text>
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              · {timeAgo(report.createdAt)}
            </Text>
          </View>
        </View>
        <View style={styles.statusRow}>
          <StatusBadge status={report.status} />
        </View>
      </View>

      {/* Tags */}
      <View style={styles.tagsRow}>
        <View style={[styles.animalTag, { backgroundColor: colors.secondary }]}>
          <Feather name={animalIcon} size={11} color={colors.primaryDark} />
          <Text style={[styles.animalType, { color: colors.primaryDark }]}>{report.animalType}</Text>
        </View>
        <UrgencyBadge urgency={report.urgency} />
      </View>

      {/* Photo */}
      {report.photoUrls && report.photoUrls.length > 0 ? (
        <>
          <TouchableOpacity onPress={() => setImageExpanded(true)} activeOpacity={0.9}>
            <Image source={{ uri: report.photoUrls[0] }} style={styles.photo} resizeMode="cover" />
          </TouchableOpacity>
          <Modal visible={imageExpanded} transparent animationType="fade">
            <Pressable style={styles.modalOverlay} onPress={() => setImageExpanded(false)}>
              <Image source={{ uri: report.photoUrls[0] }} style={styles.expandedImage} resizeMode="contain" />
            </Pressable>
          </Modal>
        </>
      ) : (
        <View style={[styles.photoPlaceholder, { backgroundColor: colors.muted }]}>
          <Feather name={animalIcon} size={28} color={colors.mutedForeground} />
          <Text style={[styles.photoPlaceholderText, { color: colors.mutedForeground }]}>No photo</Text>
        </View>
      )}

      {/* Description */}
      <Text style={[styles.description, { color: colors.foreground }]} numberOfLines={3}>
        {report.description}
      </Text>

      {/* Actions */}
      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.actionBtn} onPress={handleLike} activeOpacity={0.7}>
          <Feather name="thumbs-up" size={15} color={colors.mutedForeground} />
          <Text style={[styles.actionCount, { color: colors.mutedForeground }]}>{report.likeCount}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} activeOpacity={0.7}>
          <Feather name="message-circle" size={15} color={colors.mutedForeground} />
          <Text style={[styles.actionCount, { color: colors.mutedForeground }]}>{report.commentCount}</Text>
        </TouchableOpacity>

        {report.status !== "RESCUED" && !isOwn && (
          <TouchableOpacity
            style={[styles.rescueBtn, { backgroundColor: colors.mintTint }]}
            onPress={handleMarkRescued}
            activeOpacity={0.8}
          >
            <Feather name="check-circle" size={13} color={colors.primary} />
            <Text style={[styles.rescueBtnText, { color: colors.primary }]}>Mark Rescued</Text>
          </TouchableOpacity>
        )}

        {isOwn && (
          <TouchableOpacity style={styles.actionBtn} activeOpacity={0.7}>
            <Feather name="edit-2" size={14} color={colors.mutedForeground} />
            <Text style={[styles.actionCount, { color: colors.mutedForeground }]}>Edit</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  avatarText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  headerInfo: {
    flex: 1,
  },
  reporterName: {
    fontSize: 14,
    fontWeight: "600",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
    flexWrap: "wrap",
  },
  metaText: {
    fontSize: 11,
  },
  statusRow: {
    marginLeft: 8,
  },
  tagsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  animalTag: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 5,
  },
  animalType: {
    fontSize: 11,
    fontWeight: "600",
  },
  photo: {
    width: "100%",
    height: 180,
    borderRadius: 10,
    marginBottom: 10,
  },
  photoPlaceholder: {
    width: "100%",
    height: 100,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
    gap: 6,
  },
  photoPlaceholderText: {
    fontSize: 12,
  },
  description: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 12,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  actionCount: {
    fontSize: 13,
  },
  rescueBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginLeft: "auto",
  },
  rescueBtnText: {
    fontSize: 12,
    fontWeight: "700",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.85)",
    alignItems: "center",
    justifyContent: "center",
  },
  expandedImage: {
    width: "100%",
    height: "80%",
  },
});
