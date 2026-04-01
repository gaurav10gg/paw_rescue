import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/context/AuthContext";
import { useUserProfile } from "@/hooks/useApi";
import StatusBadge from "@/components/StatusBadge";
import SkeletonLoader from "@/components/SkeletonLoader";

const BADGE_DEFS = [
  { key: "first_rescuer", icon: "award", label: "First Rescuer", desc: "Filed your first report" },
  { key: "street_guardian", icon: "shield", label: "Street Guardian", desc: "10+ reports filed" },
  { key: "hero", icon: "star", label: "Hero", desc: "50+ reports filed" },
  { key: "community_champion", icon: "zap", label: "Community Champion", desc: "Marked 10+ animals as rescued" },
  { key: "early_supporter", icon: "heart", label: "Early Supporter", desc: "Joined in the first month" },
];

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

export default function ProfileScreen() {
  const colors = useColors();
  const { user, signOut, isGuest } = useAuth();
  const { data: profile, isLoading } = useUserProfile(user?.id);

  const topPad = Platform.OS === "web" ? 67 : 0;

  if (!user && !isGuest) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.guestContainer}>
          <View style={[styles.guestIcon, { backgroundColor: colors.secondary }]}>
            <Feather name="user" size={40} color={colors.primary} />
          </View>
          <Text style={[styles.guestTitle, { color: colors.primaryDark }]}>Sign in to see your profile</Text>
          <Text style={[styles.guestSubtitle, { color: colors.mutedForeground }]}>
            Track your rescues, earn badges, and be a part of the community.
          </Text>
          <TouchableOpacity
            style={[styles.signInBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/onboarding")}
            activeOpacity={0.85}
          >
            <Text style={styles.signInBtnText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (isGuest) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.guestContainer}>
          <View style={[styles.guestIcon, { backgroundColor: colors.secondary }]}>
            <Feather name="user" size={40} color={colors.primaryDark} />
          </View>
          <Text style={[styles.guestTitle, { color: colors.primaryDark }]}>You're browsing as a guest</Text>
          <Text style={[styles.guestSubtitle, { color: colors.mutedForeground }]}>
            Sign in to file reports, earn badges, and join the PawRescue community.
          </Text>
          <TouchableOpacity
            style={[styles.signInBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/onboarding")}
            activeOpacity={0.85}
          >
            <Text style={styles.signInBtnText}>Sign In with Google</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const displayUser = profile ?? user!;
  const userBadges: string[] = displayUser.badges ?? [];
  const reports = profile?.reports ?? [];

  async function handleSignOut() {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/onboarding");
        },
      },
    ]);
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["top"]} style={{ backgroundColor: colors.card }}>
        <View style={[styles.header, { paddingTop: topPad + 8 }]}>
          <Text style={[styles.title, { color: colors.primaryDark }]}>Profile</Text>
          <TouchableOpacity style={styles.editBtn} activeOpacity={0.7}>
            <Feather name="edit-2" size={16} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar + Name */}
        <View style={[styles.avatarSection, { backgroundColor: colors.card }]}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>
              {displayUser.name?.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={[styles.userName, { color: colors.primaryDark }]}>{displayUser.name}</Text>
          {displayUser.city && (
            <View style={styles.cityRow}>
              <Feather name="map-pin" size={13} color={colors.mutedForeground} />
              <Text style={[styles.cityText, { color: colors.mutedForeground }]}>{displayUser.city}</Text>
            </View>
          )}
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { value: displayUser.reportsFiled, label: "Reports Filed", icon: "file-text" },
            { value: displayUser.rescuesMarked, label: "Rescues Marked", icon: "check-circle" },
            { value: displayUser.volunteerPoints, label: "Points", icon: "star" },
          ].map((stat, i) => (
            <View key={i} style={[styles.statCard, { backgroundColor: colors.card }]}>
              <Feather name={stat.icon as any} size={18} color={colors.primary} />
              <Text style={[styles.statValue, { color: colors.primaryDark }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Badges */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.primaryDark }]}>Your Badges</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.badgeScroll}>
            {BADGE_DEFS.map((badge) => {
              const earned = userBadges.includes(badge.key);
              return (
                <View
                  key={badge.key}
                  style={[
                    styles.badge,
                    {
                      backgroundColor: earned ? colors.mintTint : colors.muted,
                      borderColor: earned ? colors.primary : colors.border,
                      borderWidth: 1.5,
                      opacity: earned ? 1 : 0.5,
                    },
                  ]}
                >
                  <Feather
                    name={badge.icon as any}
                    size={22}
                    color={earned ? colors.primary : colors.mutedForeground}
                  />
                  <Text style={[styles.badgeLabel, { color: earned ? colors.primaryDark : colors.mutedForeground }]}>
                    {badge.label}
                  </Text>
                  <Text style={[styles.badgeDesc, { color: colors.mutedForeground }]}>{badge.desc}</Text>
                </View>
              );
            })}
          </ScrollView>
        </View>

        {/* My Reports */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.primaryDark }]}>My Reports</Text>
          {isLoading ? (
            [1, 2].map((i) => (
              <View key={i} style={[styles.reportItem, { backgroundColor: colors.card }]}>
                <SkeletonLoader width="60%" height={14} borderRadius={7} />
                <SkeletonLoader width="40%" height={10} borderRadius={5} style={{ marginTop: 6 }} />
              </View>
            ))
          ) : reports.length === 0 ? (
            <View style={[styles.emptyReports, { backgroundColor: colors.card }]}>
              <Feather name="file-text" size={28} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                You haven't filed any reports yet
              </Text>
            </View>
          ) : (
            reports.map((report: any) => (
              <View key={report.id} style={[styles.reportItem, { backgroundColor: colors.card }]}>
                <View style={styles.reportItemHeader}>
                  <Text style={[styles.reportItemTitle, { color: colors.foreground }]}>
                    {report.animalType} · {report.addressText ?? "Location unknown"}
                  </Text>
                  <StatusBadge status={report.status} />
                </View>
                <Text style={[styles.reportItemDesc, { color: colors.mutedForeground }]} numberOfLines={2}>
                  {report.description}
                </Text>
                <Text style={[styles.reportItemTime, { color: colors.mutedForeground }]}>
                  {timeAgo(report.createdAt)}
                </Text>
              </View>
            ))
          )}
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.primaryDark }]}>Settings</Text>
          <View style={[styles.settingsCard, { backgroundColor: colors.card }]}>
            {[
              { icon: "bell", label: "Notifications" },
              { icon: "globe", label: "Language" },
            ].map((item, i) => (
              <TouchableOpacity
                key={i}
                style={[
                  styles.settingsRow,
                  i < 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
                ]}
                activeOpacity={0.7}
              >
                <Feather name={item.icon as any} size={18} color={colors.mutedForeground} />
                <Text style={[styles.settingsLabel, { color: colors.foreground }]}>{item.label}</Text>
                <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.signOutBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={handleSignOut}
            activeOpacity={0.8}
          >
            <Feather name="log-out" size={18} color={colors.deepCoral} />
            <Text style={[styles.signOutText, { color: colors.deepCoral }]}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
  },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: Platform.OS === "web" ? 120 : 100,
    gap: 4,
  },
  guestContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 12,
  },
  guestIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  guestTitle: {
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
  },
  guestSubtitle: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  signInBtn: {
    marginTop: 16,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 16,
  },
  signInBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  avatarSection: {
    alignItems: "center",
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "700",
  },
  userName: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 6,
  },
  cityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  cityText: {
    fontSize: 13,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontSize: 22,
    fontWeight: "800",
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "600",
    textAlign: "center",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  badgeScroll: {
    gap: 10,
    paddingBottom: 4,
  },
  badge: {
    width: 100,
    borderRadius: 16,
    padding: 12,
    alignItems: "center",
    gap: 4,
  },
  badgeLabel: {
    fontSize: 11,
    fontWeight: "700",
    textAlign: "center",
  },
  badgeDesc: {
    fontSize: 9,
    textAlign: "center",
    lineHeight: 12,
  },
  emptyReports: {
    borderRadius: 14,
    padding: 24,
    alignItems: "center",
    gap: 8,
  },
  emptyText: {
    fontSize: 13,
    textAlign: "center",
  },
  reportItem: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    gap: 6,
  },
  reportItemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  reportItemTitle: {
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
    marginRight: 8,
  },
  reportItemDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
  reportItemTime: {
    fontSize: 11,
  },
  settingsCard: {
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 12,
  },
  settingsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
  },
  settingsLabel: {
    fontSize: 15,
    flex: 1,
  },
  signOutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  signOutText: {
    fontSize: 15,
    fontWeight: "700",
  },
});
