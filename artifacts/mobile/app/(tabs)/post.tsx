import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Switch,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/context/AuthContext";
import { useLocation } from "@/context/LocationContext";
import { useCreateReport } from "@/hooks/useApi";

const ANIMAL_TYPES = ["Dog", "Cat", "Bird", "Cattle", "Wildlife", "Other"];
const URGENCY_LEVELS = [
  { key: "CRITICAL", label: "Critical", color: "#D85A30", bg: "#FFE8E0" },
  { key: "MODERATE", label: "Moderate", color: "#B07D00", bg: "#FFF3DC" },
  { key: "STABLE", label: "Stable", color: "#1D9E75", bg: "#E1F5EE" },
];

const ANIMAL_FEATHER_ICONS: Record<string, "feather" | "wind" | "sun" | "truck" | "alert-triangle" | "more-horizontal"> = {
  Dog: "feather",
  Cat: "wind",
  Bird: "sun",
  Cattle: "truck",
  Wildlife: "alert-triangle",
  Other: "more-horizontal",
};

export default function PostScreen() {
  const colors = useColors();
  const { user } = useAuth();
  const { location } = useLocation();
  const createReport = useCreateReport();

  const [animalType, setAnimalType] = useState("Dog");
  const [urgency, setUrgency] = useState("MODERATE");
  const [description, setDescription] = useState("");
  const [isVolunteer, setIsVolunteer] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [reportId, setReportId] = useState<number | null>(null);

  const topPad = Platform.OS === "web" ? 67 : 0;

  async function handlePickImage() {
    if (photos.length >= 4) {
      Alert.alert("Max photos reached", "You can upload up to 4 photos");
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.7,
    });
    if (!res.canceled) {
      const uris = res.assets.slice(0, 4 - photos.length).map((a) => a.uri);
      setPhotos((prev) => [...prev, ...uris]);
    }
  }

  async function handleTakePhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Camera access is needed to take photos");
      return;
    }
    const res = await ImagePicker.launchCameraAsync({
      quality: 0.7,
      allowsEditing: true,
    });
    if (!res.canceled && photos.length < 4) {
      setPhotos((prev) => [...prev, res.assets[0].uri]);
    }
  }

  async function handleSubmit() {
    if (!description.trim()) {
      Alert.alert("Description required", "Please describe the animal's condition");
      return;
    }

    if (!user) {
      Alert.alert(
        "Sign in required",
        "Please sign in to file a rescue report",
        [{ text: "OK" }]
      );
      return;
    }

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const result = await createReport.mutateAsync({
        reporterId: user.id,
        lat: location.lat,
        lng: location.lng,
        addressText: location.city,
        animalType,
        description: description.trim(),
        urgency,
        photoUrls: photos,
        isVolunteer,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setReportId(result.id);
      setSubmitted(true);
    } catch (e) {
      Alert.alert("Error", "Failed to submit report. Please try again.");
    }
  }

  if (submitted && reportId) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top", "bottom"]}>
        <View style={styles.successContainer}>
          <View style={[styles.successIcon, { backgroundColor: colors.mintTint }]}>
            <Feather name="check-circle" size={48} color={colors.primary} />
          </View>
          <Text style={[styles.successTitle, { color: colors.primaryDark }]}>Report Submitted!</Text>
          <Text style={[styles.successSubtitle, { color: colors.mutedForeground }]}>
            Your report #{reportId} has been filed. Nearby volunteers and organizations have been notified.
          </Text>
          <View style={styles.successActions}>
            <TouchableOpacity
              style={[styles.successBtn, { backgroundColor: colors.primary }]}
              onPress={() => {
                setSubmitted(false);
                setDescription("");
                setPhotos([]);
                router.push("/(tabs)/feed");
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.successBtnText}>View in Feed</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.successBtnOutline, { borderColor: colors.primary }]}
              onPress={() => {
                setSubmitted(false);
                setDescription("");
                setPhotos([]);
              }}
              activeOpacity={0.85}
            >
              <Text style={[styles.successBtnOutlineText, { color: colors.primary }]}>
                File Another Report
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["top"]} style={{ backgroundColor: colors.card }}>
        <View style={[styles.header, { paddingTop: topPad + 8 }]}>
          <Text style={[styles.title, { color: colors.primaryDark }]}>Report an Animal in Need</Text>
        </View>
      </SafeAreaView>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Animal Type */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.foreground }]}>Animal Type</Text>
          <View style={styles.animalGrid}>
            {ANIMAL_TYPES.map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.animalBtn,
                  {
                    backgroundColor: animalType === type ? colors.primary : colors.card,
                    borderColor: animalType === type ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setAnimalType(type)}
                activeOpacity={0.8}
              >
                <Feather
                  name={ANIMAL_FEATHER_ICONS[type]}
                  size={15}
                  color={animalType === type ? "#fff" : colors.primaryDark}
                />
                <Text
                  style={[
                    styles.animalBtnText,
                    { color: animalType === type ? "#fff" : colors.foreground },
                  ]}
                >
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Urgency */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.foreground }]}>Urgency Level</Text>
          <View style={styles.urgencyRow}>
            {URGENCY_LEVELS.map((u) => (
              <TouchableOpacity
                key={u.key}
                style={[
                  styles.urgencyChip,
                  {
                    backgroundColor: urgency === u.key ? u.bg : colors.card,
                    borderColor: urgency === u.key ? u.color : colors.border,
                    borderWidth: urgency === u.key ? 2 : 1,
                  },
                ]}
                onPress={() => setUrgency(u.key)}
                activeOpacity={0.8}
              >
                <Text style={[styles.urgencyText, { color: u.color }]}>{u.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Photos */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.foreground }]}>Photos ({photos.length}/4)</Text>
          <View style={styles.photoRow}>
            <TouchableOpacity
              style={[styles.photoAdd, { borderColor: colors.border, backgroundColor: colors.card }]}
              onPress={handleTakePhoto}
              activeOpacity={0.8}
            >
              <Feather name="camera" size={22} color={colors.primary} />
              <Text style={[styles.photoAddText, { color: colors.mutedForeground }]}>Camera</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.photoAdd, { borderColor: colors.border, backgroundColor: colors.card }]}
              onPress={handlePickImage}
              activeOpacity={0.8}
            >
              <Feather name="image" size={22} color={colors.primary} />
              <Text style={[styles.photoAddText, { color: colors.mutedForeground }]}>Gallery</Text>
            </TouchableOpacity>
            {photos.map((p, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.photoThumb, { borderColor: colors.primary }]}
                onPress={() => setPhotos((prev) => prev.filter((_, idx) => idx !== i))}
                activeOpacity={0.8}
              >
                <Feather name="check-circle" size={14} color={colors.primary} />
                <Text style={[styles.photoThumbText, { color: colors.primary }]}>
                  Photo {i + 1}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.foreground }]}>Description</Text>
          <TextInput
            style={[
              styles.textArea,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.foreground,
              },
            ]}
            placeholder="Describe the animal's condition, exact location, any visible injuries..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={5}
            value={description}
            onChangeText={setDescription}
            textAlignVertical="top"
          />
        </View>

        {/* Location */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.foreground }]}>Location</Text>
          <View style={[styles.locationBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="map-pin" size={16} color={colors.primary} />
            <Text style={[styles.locationText, { color: colors.foreground }]}>{location.city}</Text>
            <Text style={[styles.locationCoords, { color: colors.mutedForeground }]}>
              {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
            </Text>
          </View>
        </View>

        {/* Volunteer toggle */}
        <View style={styles.section}>
          <View style={[styles.toggleRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.toggleInfo}>
              <Feather name="user-check" size={18} color={colors.primary} />
              <View>
                <Text style={[styles.toggleLabel, { color: colors.foreground }]}>
                  I'm helping right now
                </Text>
                <Text style={[styles.toggleSub, { color: colors.mutedForeground }]}>
                  Let others know you're a volunteer on the scene
                </Text>
              </View>
            </View>
            <Switch
              value={isVolunteer}
              onValueChange={setIsVolunteer}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[
            styles.submitBtn,
            {
              backgroundColor: createReport.isPending ? colors.mutedForeground : colors.primary,
            },
          ]}
          onPress={handleSubmit}
          disabled={createReport.isPending}
          activeOpacity={0.85}
        >
          <Feather name="send" size={18} color="#fff" />
          <Text style={styles.submitBtnText}>
            {createReport.isPending ? "Submitting..." : "Post Report"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: Platform.OS === "web" ? 140 : 120,
    gap: 4,
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 10,
  },
  animalGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  animalBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  animalBtnText: {
    fontSize: 13,
    fontWeight: "600",
  },
  urgencyRow: {
    flexDirection: "row",
    gap: 10,
  },
  urgencyChip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
  },
  urgencyText: {
    fontSize: 13,
    fontWeight: "700",
  },
  photoRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  photoAdd: {
    width: 90,
    height: 80,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  photoAddText: {
    fontSize: 11,
  },
  photoThumb: {
    width: 90,
    height: 80,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    backgroundColor: "#f8fff8",
  },
  photoThumbText: {
    fontSize: 11,
    fontWeight: "600",
  },
  textArea: {
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 14,
    fontSize: 14,
    minHeight: 120,
    lineHeight: 20,
  },
  locationBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  locationText: {
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
  },
  locationCoords: {
    fontSize: 11,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: 12,
  },
  toggleInfo: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
    flex: 1,
  },
  toggleLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  toggleSub: {
    fontSize: 12,
    lineHeight: 16,
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 8,
  },
  submitBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  successContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 16,
  },
  successIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  successTitle: {
    fontSize: 26,
    fontWeight: "800",
    textAlign: "center",
  },
  successSubtitle: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
  },
  successActions: {
    width: "100%",
    gap: 12,
    marginTop: 16,
  },
  successBtn: {
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: "center",
  },
  successBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  successBtnOutline: {
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 2,
  },
  successBtnOutlineText: {
    fontSize: 16,
    fontWeight: "700",
  },
});
