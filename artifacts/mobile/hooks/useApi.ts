import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const BASE_URL = `https://${process.env.EXPO_PUBLIC_DOMAIN}`;

async function apiFetch(path: string, options?: RequestInit) {
  const res = await fetch(`${BASE_URL}/api${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export function useNearbyOrgs(lat?: number, lng?: number, radius = 10) {
  return useQuery({
    queryKey: ["orgs", lat, lng, radius],
    queryFn: () => apiFetch(`/orgs/nearby?lat=${lat}&lng=${lng}&radius=${radius}`),
    enabled: !!lat && !!lng,
    staleTime: 5 * 60 * 1000,
  });
}

export function useReports(lat?: number, lng?: number, animalType?: string, page = 1) {
  const typeParam = animalType && animalType !== "All" ? `&animal_type=${animalType}` : "";
  const latLng = lat && lng ? `lat=${lat}&lng=${lng}&` : "";
  return useQuery({
    queryKey: ["reports", lat, lng, animalType, page],
    queryFn: () => apiFetch(`/reports?${latLng}radius=50${typeParam}&page=${page}`),
    staleTime: 60 * 1000,
  });
}

export function useUserProfile(userId?: number) {
  return useQuery({
    queryKey: ["user", userId],
    queryFn: () => apiFetch(`/users/${userId}/profile`),
    enabled: !!userId,
  });
}

export function useCreateReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      apiFetch("/reports", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["reports"] });
    },
  });
}

export function useMarkRescued() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ reportId, userId }: { reportId: number; userId?: number }) =>
      apiFetch(`/reports/${reportId}/rescue`, {
        method: "PATCH",
        body: JSON.stringify({ userId }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["reports"] });
      qc.invalidateQueries({ queryKey: ["user"] });
    },
  });
}

export function useLikeReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ reportId, userId }: { reportId: number; userId: number }) =>
      apiFetch(`/reports/${reportId}/like`, {
        method: "POST",
        body: JSON.stringify({ userId }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["reports"] });
    },
  });
}
