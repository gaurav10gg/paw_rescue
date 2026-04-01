import React, { useEffect, useRef } from "react";
import { View, Animated, StyleSheet, ViewStyle } from "react-native";
import { useColors } from "@/hooks/useColors";

interface SkeletonLoaderProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export default function SkeletonLoader({ width = "100%", height = 16, borderRadius = 8, style }: SkeletonLoaderProps) {
  const colors = useColors();
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);

  return (
    <Animated.View
      style={[
        {
          width: width as number,
          height,
          borderRadius,
          backgroundColor: colors.border,
          opacity,
        },
        style,
      ]}
    />
  );
}

export function OrgCardSkeleton() {
  return (
    <View style={skeletonStyles.card}>
      <SkeletonLoader width={120} height={14} borderRadius={7} />
      <SkeletonLoader width={60} height={20} borderRadius={10} style={{ marginTop: 8 }} />
      <SkeletonLoader width="80%" height={12} borderRadius={6} style={{ marginTop: 8 }} />
      <View style={skeletonStyles.row}>
        <SkeletonLoader width={70} height={32} borderRadius={8} />
        <SkeletonLoader width={70} height={32} borderRadius={8} />
      </View>
    </View>
  );
}

export function ReportCardSkeleton() {
  return (
    <View style={skeletonStyles.reportCard}>
      <View style={skeletonStyles.row}>
        <SkeletonLoader width={36} height={36} borderRadius={18} />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <SkeletonLoader width="50%" height={12} borderRadius={6} />
          <SkeletonLoader width="30%" height={10} borderRadius={5} style={{ marginTop: 6 }} />
        </View>
      </View>
      <SkeletonLoader width="100%" height={160} borderRadius={10} style={{ marginTop: 12 }} />
      <SkeletonLoader width="90%" height={12} borderRadius={6} style={{ marginTop: 10 }} />
      <SkeletonLoader width="70%" height={12} borderRadius={6} style={{ marginTop: 6 }} />
    </View>
  );
}

const skeletonStyles = StyleSheet.create({
  card: {
    width: 180,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginRight: 12,
  },
  reportCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
});
