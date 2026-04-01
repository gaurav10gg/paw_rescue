import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = `https://${process.env.EXPO_PUBLIC_DOMAIN}`;

export interface AppUser {
  id: number;
  name: string;
  avatarUrl?: string | null;
  city?: string | null;
  reportsFiled: number;
  rescuesMarked: number;
  volunteerPoints: number;
  badges: string[];
  createdAt: string;
}

interface AuthContextType {
  user: AppUser | null;
  isGuest: boolean;
  isLoading: boolean;
  signInAsGuest: () => void;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    try {
      const stored = await AsyncStorage.getItem("pawrescue_user");
      const guestMode = await AsyncStorage.getItem("pawrescue_guest");
      if (stored) {
        setUser(JSON.parse(stored));
      } else if (guestMode === "true") {
        setIsGuest(true);
      }
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }

  async function signInAsGuest() {
    await AsyncStorage.setItem("pawrescue_guest", "true");
    setIsGuest(true);
  }

  async function signInWithGoogle() {
    // In a real app this would use Google OAuth via Supabase
    // For demo, create a user with a test name
    const names = ["Priya Rajan", "Karthik Suresh", "Meera Iyer", "Arjun Krishnan"];
    const randomName = names[Math.floor(Math.random() * names.length)];

    try {
      const res = await fetch(`${BASE_URL}/api/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: randomName, city: "Chennai" }),
      });
      const newUser: AppUser = await res.json();
      await AsyncStorage.setItem("pawrescue_user", JSON.stringify(newUser));
      await AsyncStorage.removeItem("pawrescue_guest");
      setUser(newUser);
      setIsGuest(false);
    } catch {
      // fallback to local user
      const fallback: AppUser = {
        id: 1,
        name: randomName,
        avatarUrl: null,
        city: "Chennai",
        reportsFiled: 0,
        rescuesMarked: 0,
        volunteerPoints: 0,
        badges: [],
        createdAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem("pawrescue_user", JSON.stringify(fallback));
      setUser(fallback);
      setIsGuest(false);
    }
  }

  async function signOut() {
    await AsyncStorage.removeItem("pawrescue_user");
    await AsyncStorage.removeItem("pawrescue_guest");
    setUser(null);
    setIsGuest(false);
  }

  async function refreshUser() {
    if (!user) return;
    try {
      const res = await fetch(`${BASE_URL}/api/users/${user.id}/profile`);
      const updated = await res.json();
      const merged = { ...updated };
      await AsyncStorage.setItem("pawrescue_user", JSON.stringify(merged));
      setUser(merged);
    } catch {
      // ignore
    }
  }

  return (
    <AuthContext.Provider value={{ user, isGuest, isLoading, signInAsGuest, signInWithGoogle, signOut, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
