import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import * as Location from "expo-location";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface LocationData {
  lat: number;
  lng: number;
  city: string;
}

interface LocationContextType {
  location: LocationData;
  isLoadingLocation: boolean;
  requestLocation: () => Promise<void>;
  setManualCity: (city: string, lat: number, lng: number) => void;
}

const DEFAULT_LOCATION: LocationData = {
  lat: 13.0827,
  lng: 80.2707,
  city: "Chennai",
};

const LocationContext = createContext<LocationContextType | null>(null);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<LocationData>(DEFAULT_LOCATION);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  useEffect(() => {
    loadSavedLocation();
  }, []);

  async function loadSavedLocation() {
    const saved = await AsyncStorage.getItem("pawrescue_location");
    if (saved) {
      setLocation(JSON.parse(saved));
    }
  }

  async function requestLocation() {
    setIsLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = loc.coords;

      const geocode = await Location.reverseGeocodeAsync({ latitude, longitude });
      const city = geocode[0]?.city || geocode[0]?.subregion || "Current Location";

      const newLocation = { lat: latitude, lng: longitude, city };
      setLocation(newLocation);
      await AsyncStorage.setItem("pawrescue_location", JSON.stringify(newLocation));
    } catch {
      // keep default
    } finally {
      setIsLoadingLocation(false);
    }
  }

  function setManualCity(city: string, lat: number, lng: number) {
    const newLocation = { lat, lng, city };
    setLocation(newLocation);
    AsyncStorage.setItem("pawrescue_location", JSON.stringify(newLocation));
  }

  return (
    <LocationContext.Provider value={{ location, isLoadingLocation, requestLocation, setManualCity }}>
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error("useLocation must be used within LocationProvider");
  return ctx;
}
