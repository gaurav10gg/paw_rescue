import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Image,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/context/AuthContext";

export default function OnboardingScreen() {
  const colors = useColors();
  const { signInWithGoogle, signInAsGuest } = useAuth();

  async function handleGoogleSignIn() {
    await signInWithGoogle();
    router.replace("/(tabs)");
  }

  function handleGuest() {
    signInAsGuest();
    router.replace("/(tabs)");
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.inner, Platform.OS === "web" && { paddingTop: 67 }]}>
        {/* Logo */}
        <View style={styles.logoContainer}>
          <View style={[styles.logoIcon, { backgroundColor: colors.primary }]}>
            <Text style={styles.pawEmoji}>🐾</Text>
          </View>
          <Text style={[styles.appName, { color: colors.primaryDark }]}>PawRescue</Text>
          <Text style={[styles.tagline, { color: colors.mutedForeground }]}>
            Help is one tap away
          </Text>
        </View>

        {/* Illustration Area */}
        <View style={[styles.illustrationArea, { backgroundColor: colors.card }]}>
          <Image
            source={require("@/assets/images/placeholder_dog.png")}
            style={styles.illustration}
            resizeMode="cover"
          />
          <View style={styles.illustrationOverlay}>
            <View style={[styles.statChip, { backgroundColor: colors.primary }]}>
              <Feather name="heart" size={12} color="#fff" />
              <Text style={styles.statChipText}>1,200+ animals rescued</Text>
            </View>
          </View>
        </View>

        {/* Feature points */}
        <View style={styles.features}>
          {[
            { icon: "map-pin", text: "Find nearby rescue organizations instantly" },
            { icon: "camera", text: "Report distressed animals with a photo" },
            { icon: "users", text: "Join a community of animal rescuers" },
          ].map((f, i) => (
            <View key={i} style={styles.featureRow}>
              <View style={[styles.featureIcon, { backgroundColor: colors.secondary }]}>
                <Feather name={f.icon as any} size={16} color={colors.primary} />
              </View>
              <Text style={[styles.featureText, { color: colors.foreground }]}>{f.text}</Text>
            </View>
          ))}
        </View>

        {/* Buttons */}
        <View style={styles.buttons}>
          <TouchableOpacity
            style={[styles.googleBtn, { backgroundColor: colors.foreground }]}
            onPress={handleGoogleSignIn}
            activeOpacity={0.85}
          >
            <Feather name="user" size={18} color="#fff" />
            <Text style={styles.googleBtnText}>Continue with Google</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleGuest} activeOpacity={0.7} style={styles.guestBtn}>
            <Text style={[styles.guestBtnText, { color: colors.mutedForeground }]}>
              Skip for now — browse as guest
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inner: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "space-between",
    paddingBottom: 40,
    paddingTop: 24,
  },
  logoContainer: {
    alignItems: "center",
    gap: 8,
  },
  logoIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  pawEmoji: {
    fontSize: 36,
  },
  appName: {
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 16,
    fontWeight: "400",
  },
  illustrationArea: {
    borderRadius: 20,
    overflow: "hidden",
    height: 200,
  },
  illustration: {
    width: "100%",
    height: "100%",
  },
  illustrationOverlay: {
    position: "absolute",
    bottom: 12,
    left: 12,
  },
  statChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statChipText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  features: {
    gap: 12,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: {
    fontSize: 14,
    fontWeight: "500",
    flex: 1,
  },
  buttons: {
    gap: 12,
  },
  googleBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 16,
  },
  googleBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  guestBtn: {
    alignItems: "center",
    paddingVertical: 8,
  },
  guestBtnText: {
    fontSize: 14,
  },
});
