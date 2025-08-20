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
  street?: string;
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

const LocationSearch: React.FC<LocationSearchProps> = ({
  value,
  onChangeText,
  onLocationFound,
}) => {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchSuggestions = useMemo(() => debounce(async (query: string) => {
    if (!query.trim() || query.length < 2) {
      setSuggestions([]);
      return;
    }

    if (abortControllerRef.current) abortControllerRef.current.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&addressdetails=1&limit=5`,
        {
          signal: controller.signal,
          headers: { Accept: "application/json", "User-Agent": "ReactNativeApp/1.0" },
        }
      );
      const data = await response.json();
      setSuggestions(data || []);
    } catch (error: any) {
      if (error.name !== "AbortError") {
        console.error("Suggestions fetch error:", error);
        setSuggestions([]);
      }
    }
  }, 300), []);

  const getShortAddress = (item: Suggestion) => {
    const addr = item.address;
    const street = addr.road || addr.street || item.display_name.split(",")[0].trim();
    const house = addr.house_number ? ` ${addr.house_number}` : "";
    const city = addr.city || addr.town || addr.village || addr.municipality || "";
    const short = `${street}${house}`.trim();
    return toLatin(`${short}${city ? `, ${city}` : ""}`);
  };

  const getCity = (item: Suggestion) => {
    const addr = item.address;
    return toLatin(addr.city || addr.town || addr.village || addr.municipality || "");
  };


  const handleSelectSuggestion = async (item: Suggestion) => {
    const shortAddress = getShortAddress(item);
    const city = getCity(item);

    onChangeText(shortAddress);
    setSuggestions([]);
    setShowSuggestions(false);
    Keyboard.dismiss();

    setIsSearching(true);
    try {
      onLocationFound({
        address: shortAddress,
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
        city,
      });
    } catch (error) {
      console.error("Error in handleSelectSuggestion:", error);
      Alert.alert("Greška", "Došlo je do problema prilikom odabira lokacije");
    } finally {
      setIsSearching(false);
    }
  };

  // Dugme “Pronađi lokaciju”
  const searchAddress = async () => {
    if (!value.trim()) {
      Alert.alert("Greška", "Molimo unesite adresu");
      return;
    }

    setIsSearching(true);
    Keyboard.dismiss();

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(value)}&addressdetails=1&limit=1`,
        { headers: { Accept: "application/json", "User-Agent": "ReactNativeApp/1.0" } }
      );
      const data: Suggestion[] = await response.json();

      if (data.length > 0) {
        const selectedItem = data[0];
        const shortAddress = getShortAddress(selectedItem);
        const city = getCity(selectedItem);

        onChangeText(shortAddress);

        onLocationFound({
          address: shortAddress,
          lat: parseFloat(selectedItem.lat),
          lng: parseFloat(selectedItem.lon),
          city,
        });
        setSuggestions([]);
        setShowSuggestions(false);
      } else {
        Alert.alert("Nema rezultata", "Nije pronađena nijedna adresa");
      }
    } catch (error) {
      console.error("Geocoding error:", error);
      Alert.alert("Greška", "Došlo je do problema prilikom pretrage adrese");
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="(npr. Živojina Mišića 12, Beograd)"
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
          {suggestions.map((item, idx) => (
            <TouchableOpacity
              key={idx.toString()}
              style={styles.suggestionItem}
              onPress={() => handleSelectSuggestion(item)}
            >
              <Text style={styles.suggestionText}>
                {getShortAddress(item)}
              </Text>
            </TouchableOpacity>
          ))}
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
    maxHeight: 200,
    zIndex: 100,
    elevation: 3,
  },
  suggestionItem: { padding: 10, borderBottomWidth: 1, borderBottomColor: "#eee" },
  suggestionText: { fontFamily: "Rubik", fontSize: 14 },
});

export default LocationSearch;