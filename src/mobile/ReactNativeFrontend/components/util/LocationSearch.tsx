// src/components/util/LocationSearch.tsx
import React, { useState, useMemo, useRef } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Keyboard,
  ScrollView,
} from "react-native";
import { toLatin } from "../../utils/transliteration";

type LocationSearchProps = {
  value: string;
  onChangeText: (text: string) => void;
  onLocationFound: (location: { address: string; lat: number; lng: number; city: string }) => void;
};

type AddressDetails = {
  house_number?: string;
  road?: string;
  pedestrian?: string;
  residential?: string;
  street?: string;
  footway?: string;
  cycleway?: string;
  path?: string;

  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
  [key: string]: string | undefined;
};

type Suggestion = {
  display_name: string;
  lat: string;
  lon: string;
  address: AddressDetails;
};

const debounce = <T extends (...args: any[]) => void>(func: T, wait: number) => {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

const pickCity = (addr: AddressDetails) =>
  addr.city || addr.town || addr.village || addr.municipality || "";

const pickStreet = (addr: AddressDetails, fallbackFromDisplay?: string) =>
  addr.road ||
  addr.pedestrian ||
  addr.residential ||
  addr.street ||
  addr.footway ||
  addr.cycleway ||
  addr.path ||
  (fallbackFromDisplay || "");

/** Da li tekst u inputu izgleda kao „Ulica 10, Grad“ */
const isFullAddressInput = (text: string) => {
  const parts = (text || "").split(",");
  if (parts.length < 2) return false;
  const streetPart = parts[0].trim();
  const cityPart = parts.slice(1).join(",").trim();

  const hasNumber = /\d/.test(streetPart);                  // ima broj ulice
  const hasStreetName = /[A-Za-zÀ-ÿČĆŠĐŽčćšđž]/.test(streetPart); // ima slova
  const hasCity = /[A-Za-zÀ-ÿČĆŠĐŽčćšđž]/.test(cityPart);         // grad nije prazan

  return hasNumber && hasStreetName && hasCity;
};

const hasRequiredParts = (s: Suggestion) => {
  const addr = s.address || {};
  const street = pickStreet(addr, s.display_name.split(",")[0]?.trim());
  const houseNo = addr.house_number || "";
  const city = pickCity(addr) || "";
  return Boolean(street && houseNo && city);
};

const buildFullAddress = (s: Suggestion) => {
  const addr = s.address || {};
  const street = pickStreet(addr, s.display_name.split(",")[0]?.trim());
  const houseNo = addr.house_number ? ` ${addr.house_number}` : "";
  const city = pickCity(addr) || "";
  const combined = city ? `${street}${houseNo}, ${city}` : `${street}${houseNo}`;
  return toLatin(combined.trim());
};

const buildCity = (s: Suggestion) => toLatin(pickCity(s.address || {}) || "");

const LocationSearch: React.FC<LocationSearchProps> = ({
  value,
  onChangeText,
  onLocationFound,
}) => {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchSuggestions = useMemo(
    () =>
      debounce(async (query: string) => {
        if (!query.trim()) {
          setSuggestions([]);
          return;
        }

        if (abortControllerRef.current) abortControllerRef.current.abort();
        const controller = new AbortController();
        abortControllerRef.current = controller;

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
              query
            )}&addressdetails=1&limit=10`,
            {
              signal: controller.signal,
              headers: { Accept: "application/json", "User-Agent": "ReactNativeApp/1.0" },
            }
          );
          const data = (await response.json()) as Suggestion[];
          // i dalje nudimo SAMO pune adrese
          const filtered = (Array.isArray(data) ? data : []).filter(hasRequiredParts);
          setSuggestions(filtered);
        } catch (error: any) {
          if (error.name !== "AbortError") {
            console.error("Suggestions fetch error:", error);
            setSuggestions([]);
          }
        }
      }, 250),
    []
  );

  const commitSelection = (item: Suggestion) => {
    // uvek upiši PUNU adresu u input
    const full = buildFullAddress(item);
    const city = buildCity(item);

    // 1) input tekst
    onChangeText(full);

    // 2) zatvori listu
    setSuggestions([]);
    setShowSuggestions(false);
    Keyboard.dismiss();

    // 3) parent-u koordinate + grad + puna adresa
    onLocationFound({
      address: full,
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
      city,
    });
  };

  const handleSelectSuggestion = (item: Suggestion) => {
    // ZABRANI klik dok input NIJE punog formata
    if (!isFullAddressInput(value)) {
      Alert.alert("Unesite punu adresu", "Upišite: Ulica broj, Grad – pa izaberite sugestiju.");
      return;
    }
    try {
      commitSelection(item);
    } catch (error) {
      console.error("Error in handleSelectSuggestion:", error);
      Alert.alert("Greška", "Došlo je do problema prilikom odabira lokacije");
    }
  };

  const searchAddress = async () => {
    if (!value.trim()) {
      Alert.alert("Greška", "Molimo unesite adresu");
      return;
    }
    // ZABRANI pretragu dok input nije punog formata
    if (!isFullAddressInput(value)) {
      Alert.alert("Unesite punu adresu", "Format: Ulica broj, Grad");
      return;
    }

    setIsSearching(true);
    Keyboard.dismiss();

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          value
        )}&addressdetails=1&limit=1`,
        { headers: { Accept: "application/json", "User-Agent": "ReactNativeApp/1.0" } }
      );
      const data: Suggestion[] = await response.json();

      if (data.length > 0 && hasRequiredParts(data[0])) {
        commitSelection(data[0]);
      } else {
        Alert.alert("Nema rezultata", "Proverite da adresa sadrži broj i grad.");
      }
    } catch (error) {
      console.error("Geocoding error:", error);
      Alert.alert("Greška", "Došlo je do problema prilikom pretrage adrese");
    } finally {
      setIsSearching(false);
    }
  };

  const canSelect = isFullAddressInput(value);

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="(npr. Živojina Mišića 10, Beograd)"
        value={value}
        onChangeText={(text) => {
          onChangeText(text);
          setShowSuggestions(true);
          fetchSuggestions(text);
        }}
        onFocus={() => {
          setShowSuggestions(true);
          if (value) fetchSuggestions(value);
        }}
        onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
      />

      {showSuggestions && suggestions.length > 0 && (
        <ScrollView
          style={styles.suggestionsContainer}
          keyboardShouldPersistTaps="handled"
        >
          {!canSelect && (
            <View style={styles.lockNotice}>
              <Text style={styles.lockNoticeText}>
                Unesite „Ulica broj, Grad” da biste aktivirali izbor.
              </Text>
            </View>
          )}

          {suggestions.map((item, idx) => {
            const full = buildFullAddress(item);
            return (
              <TouchableOpacity
                key={idx.toString()}
                style={[styles.suggestionItem, !canSelect && styles.suggestionItemDisabled]}
                onPress={() => handleSelectSuggestion(item)}
                disabled={!canSelect}
              >
                <Text style={styles.suggestionText}>{full}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      <TouchableOpacity style={styles.button} onPress={searchAddress} disabled={isSearching}>
        {isSearching ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>Pronađi lokaciju</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 15, position: "relative", zIndex: 1 },
  input: {
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 6,
    padding: 10,
    marginBottom: 10,
    fontFamily: "Rubik",
  },
  button: {
    backgroundColor: "#B8651B",
    padding: 12,
    borderRadius: 5,
    alignItems: "center",
    marginBottom: 10,
  },
  buttonText: { color: "white", fontWeight: "bold", fontFamily: "Rubik" },

  suggestionsContainer: {
    position: "absolute",
    top: 50,
    left: 0,
    right: 0,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
    maxHeight: 240,
    zIndex: 100,
    elevation: 3,
  },
  lockNotice: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#FFF6ED",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  lockNoticeText: {
    color: "#B8651B",
    fontFamily: "Rubik",
    fontSize: 12,
  },
  suggestionItem: { padding: 10, borderBottomWidth: 1, borderBottomColor: "#eee" },
  suggestionItemDisabled: { opacity: 0.5 },
  suggestionText: { fontFamily: "Rubik", fontSize: 14 },
});

export default LocationSearch;
