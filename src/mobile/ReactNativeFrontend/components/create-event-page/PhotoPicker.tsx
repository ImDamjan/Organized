import React from "react";
import { View, TouchableOpacity, Text, Image, StyleSheet, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";

type Props = {
  imageUri: string;
  onPickImage: (uri: string) => void;
};

const PhotoPicker = ({ imageUri, onPickImage }: Props) => {
  const pickImage = async () => {
    // Traži dozvolu za galeriju
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Dozvola odbijena", "Morate dati dozvolu za pristup galeriji.");
      return;
    }

    // Otvori galeriju za biranje slike
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images, // OVO JE DOBRO
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      onPickImage(result.assets[0].uri);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={pickImage} style={[styles.button, styles.buttonContent]}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.image} />
        ) : (
          <>
            <Image source={require("../../assets/images/profilna.png")} style={styles.img} />
            <Text style={styles.buttonText}>Izaberi sliku</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { alignItems: "center", marginVertical: 20 },
  button: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#B8651B",
    width:300,
    height: 200,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
    overflow: "hidden"
  },
  buttonText: { color: "#B8651B", fontWeight: "bold" },
  image: { width: 300, height: 200, borderRadius: 10 },
  img:{
    width: 40,
    height: 40,
    resizeMode: "contain"
  },
  buttonContent: {
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
},
});

export default PhotoPicker;