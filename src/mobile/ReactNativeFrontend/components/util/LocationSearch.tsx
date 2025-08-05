import React, { useState } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { toLatin } from "../../utils/transliteration";

type LocationSearchProps = {
  onLocationFound: (location: {
    address: string;
    lat: number;
    lng: number;
  }) => void;
  initialAddress?: string;
};

const LocationSearch: React.FC<LocationSearchProps> = ({
  onLocationFound,
  initialAddress = "",
}) => {
  const [address, setAddress] = useState(initialAddress);
  const [isSearching, setIsSearching] = useState(false);
  const [foundAddress, setFoundAddress] = useState("");

  const searchAddress = async (): Promise<void> => {
    if (!address.trim()) {
      Alert.alert("Greška", "Molimo unesite adresu");
      return;
    }

    setIsSearching(true);

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          address
        )}`,
        {
          headers: {
            Accept: "application/json",
            "User-Agent": "ReactNativeApp/1.0",
          },
        }
      );

      const data = await response.json();

      if (data?.length > 0) {
        const fullDisplayName = data[0].display_name;
        const latinized = toLatin(fullDisplayName);
        const formatted = latinized
          .split(",")
          .map((p: string) => p.trim())
          .filter((p) => p)
          .slice(0, 4)
          .join(", ");

        setFoundAddress("Adresa pronađena!");
        onLocationFound({
          address: formatted,
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
        });
      } else {
        Alert.alert("Greška", "Adresa nije pronađena!");
        setFoundAddress("");
      }
    } catch (error) {
      console.error("Geocoding error:", error);
      Alert.alert("Greška", "Došlo je do problema prilikom pretrage adrese");
      setFoundAddress("");
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="(npr. Živojina Mišića 12, Beograd)"
        value={address}
        onChangeText={setAddress}
        onSubmitEditing={searchAddress}
      />
      <TouchableOpacity
        style={styles.button}
        onPress={searchAddress}
        disabled={isSearching}
      >
        {isSearching ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>Pronađi lokaciju</Text>
        )}
      </TouchableOpacity>

      {foundAddress ? (
        <Text style={styles.foundAddressText}>{foundAddress}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 15,
  },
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
  buttonText: {
    color: "white",
    fontWeight: "bold",
    fontFamily: "Rubik",
  },
  foundAddressText: {
    marginTop: 8,
    fontFamily: "Rubik",
    color: "green",
    fontSize: 14,
    textAlign: "center",
  },
});

export default LocationSearch;
