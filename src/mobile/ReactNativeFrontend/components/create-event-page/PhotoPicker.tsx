import React from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

type Props = {
  imageUri: string;
  onPickImage: () => void;
};

const PhotoPicker = ({ imageUri, onPickImage }: Props) => {
  return (
    <TouchableOpacity style={styles.imageUpload} onPress={onPickImage}>
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.image} />
      ) : (
        <View style={{ alignItems: "center" }}>
          <Image
            source={require("../../assets/images/profilna.png")}
            style={styles.iconImage}
            resizeMode="contain"
          />
          <Text style={styles.uploadText}>Dodaj fotografiju</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  imageUpload: {
    height: 150,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#B8651B",
    borderRadius: 2,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    marginBottom: 20,
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 8,
  },
  iconImage: {
    width: 32,
    height: 32,
    marginBottom: 6,
  },
  uploadText: {
    fontFamily: "Rubik",
    color: "#B8651B",
  },
});

export default PhotoPicker;