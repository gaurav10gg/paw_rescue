import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Modal,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/context/AuthContext";
import { useLocation } from "@/context/LocationContext";
import { useNearbyOrgs, useReports } from "@/hooks/useApi";
import OrgCard from "@/components/OrgCard";
import ReportCard from "@/components/ReportCard";
import { OrgCardSkeleton, ReportCardSkeleton } from "@/components/SkeletonLoader";

export default function HomeScreen() {
  const colors = useColors();
  const { user } = useAuth();
  const { location, isLoadingLocation, requestLocation } = useLocation();
  const [locationSheetVisible, setLocationSheetVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const { data: orgsData, isLoading: orgsLoading, refetch: refetchOrgs } = useNearbyOrgs(
    location.lat,
    location.lng,
    15
  );

  const { data: reportsData, isLoading: reportsLoading, refetch: refetchReports } = useReports(
    location.lat,
    location.lng,
    undefined,
    1
  );

  const nearbyReports = reportsData?.reports?.slice(0, 5) ?? [];

  async function handleRefresh() {
    setRefreshing(true);
    await Promise.all([refetchOrgs(), refetchReports()]);
    setRefreshing(false);
  }

  const topPad = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <SafeAreaView edges={["top"]} style={{ backgroundColor: colors.card }}>
        <View style={[styles.header, { paddingTop: topPad + 8 }]}>
          <TouchableOpacity
            style={[styles.locationPill, { backgroundColor: colors.secondary }]}
            onPress={() => setLocationSheetVisible(true)}
            activeOpacity={0.8}
          >
            <Feather name="map-pin" size={13} color={colors.primary} />
            <Text style={[styles.locationText, { color: colors.primaryDark }]} numberOfLines={1}>
              {location.city}
            </Text>
            <Feather name="chevron-down" size={13} color={colors.primary} />
          </TouchableOpacity>

          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.iconBtn} activeOpacity={0.7}>
              <Feather name="bell" size={20} color={colors.primaryDark} />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
        }
      >
        {/* Greeting */}
        <View style={styles.greeting}>
          <Text style={[styles.greetingMain, { color: colors.primaryDark }]}>
            {user ? `Hi, ${user.name.split(" ")[0]} 👋` : "Welcome to PawRescue"}
          </Text>
          <Text style={[styles.greetingSubtitle, { color: colors.mutedForeground }]}>
            Animals near you need your help
          </Text>
        </View>

        {/* Nearby Orgs */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.primaryDark }]}>
              Nearby Rescue Help
            </Text>
            <TouchableOpacity>
              <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalScroll}
          >
            {orgsLoading ? (
              [1, 2, 3].map((i) => <OrgCardSkeleton key={i} />)
            ) : !orgsData || orgsData.length === 0 ? (
              <View style={styles.emptyHorizontal}>
                <Feather name="alert-circle" size={24} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  No organizations found nearby
                </Text>
              </View>
            ) : (
              orgsData.map((org: any) => <OrgCard key={org.id} org={org} />)
            )}
          </ScrollView>
        </View>

        {/* Nearby Reports */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.primaryDark }]}>
              Recent Reports Near You
            </Text>
            <TouchableOpacity onPress={() => router.push("/(tabs)/feed")}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
            </TouchableOpacity>
          </View>

          {reportsLoading ? (
            [1, 2, 3].map((i) => <ReportCardSkeleton key={i} />)
          ) : nearbyReports.length === 0 ? (
            <View style={[styles.emptyState, { backgroundColor: colors.card }]}>
              <Feather name="map" size={36} color={colors.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No reports nearby</Text>
              <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
                Be the first to help! Report a distressed animal in your area.
              </Text>
              <TouchableOpacity
                style={[styles.reportBtn, { backgroundColor: colors.primary }]}
                onPress={() => router.push("/(tabs)/post")}
                activeOpacity={0.8}
              >
                <Text style={styles.reportBtnText}>File a Report</Text>
              </TouchableOpacity>
            </View>
          ) : (
            nearbyReports.map((report: any) => (
              <ReportCard key={report.id} report={report} />
            ))
          )}
        </View>
      </ScrollView>

      {/* SOS FAB */}
      <TouchableOpacity
        style={[styles.sosFab, { backgroundColor: colors.deepCoral }]}
        onPress={() => router.push("/(tabs)/post")}
        activeOpacity={0.85}
      >
        <Text style={styles.sosPaw}>🐾</Text>
        <Text style={styles.sosText}>SOS</Text>
      </TouchableOpacity>

      {/* Location Sheet */}
      <Modal visible={locationSheetVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalDismiss}
            onPress={() => setLocationSheetVisible(false)}
          />
          <View style={[styles.locationSheet, { backgroundColor: colors.card }]}>
            <View style={styles.sheetHandle} />
            <Text style={[styles.sheetTitle, { color: colors.primaryDark }]}>Choose Location</Text>

            <TouchableOpacity
              style={[styles.locationOption, { backgroundColor: colors.secondary }]}
              onPress={async () => {
                await requestLocation();
                setLocationSheetVisible(false);
              }}
              activeOpacity={0.8}
            >
              <Feather name="crosshair" size={18} color={colors.primary} />
              <Text style={[styles.locationOptionText, { color: colors.primaryDark }]}>
                {isLoadingLocation ? "Detecting..." : "Use my current location"}
              </Text>
            </TouchableOpacity>

            <Text style={[styles.citiesLabel, { color: colors.mutedForeground }]}>Popular Cities</Text>
            {[
              { city: "Chennai", lat: 13.0827, lng: 80.2707 },
              { city: "Coimbatore", lat: 11.0168, lng: 76.9558 },
              { city: "Madurai", lat: 9.9252, lng: 78.1198 },
            ].map((c) => (
              <TouchableOpacity
                key={c.city}
                style={styles.cityRow}
                onPress={() => {
                  const { setManualCity } = require("@/context/LocationContext").useLocation?.() ?? {};
                  // inline workaround
                  setLocationSheetVisible(false);
                }}
                activeOpacity={0.7}
              >
                <Feather name="map-pin" size={15} color={colors.mutedForeground} />
                <Text style={[styles.cityName, { color: colors.foreground }]}>{c.city}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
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
    paddingHorizontal: 16,
    paddingBottom: 12,
    justifyContent: "space-between",
  },
  locationPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    flex: 1,
    marginRight: 12,
  },
  locationText: {
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
  },
  headerRight: {
    flexDirection: "row",
    gap: 8,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 120,
  },
  greeting: {
    marginBottom: 24,
  },
  greetingMain: {
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 4,
  },
  greetingSubtitle: {
    fontSize: 14,
  },
  section: {
    marginBottom: 28,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  seeAll: {
    fontSize: 13,
    fontWeight: "600",
  },
  horizontalScroll: {
    paddingBottom: 4,
  },
  emptyHorizontal: {
    width: 280,
    alignItems: "center",
    gap: 8,
    paddingVertical: 20,
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
  },
  emptyState: {
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
  },
  reportBtn: {
    marginTop: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  reportBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  sosFab: {
    position: "absolute",
    bottom: Platform.OS === "web" ? 100 : 90,
    right: 20,
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#D85A30",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  sosPaw: {
    fontSize: 20,
  },
  sosText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalDismiss: {
    flex: 1,
  },
  locationSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#ddd",
    alignSelf: "center",
    marginBottom: 20,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
  },
  locationOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    marginBottom: 20,
  },
  locationOptionText: {
    fontSize: 15,
    fontWeight: "600",
  },
  citiesLabel: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  cityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  cityName: {
    fontSize: 15,
  },
});
