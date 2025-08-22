import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, Image, ImageSourcePropType } from "react-native";

interface EventOrganizerProps {
  name: string;
  // Možeš proslediti ili string URL ili klasičan ImageSource (npr. require(...))
  image?: string | ImageSourcePropType;
  circleColor?: string;
  circleSize?: number;
}

const EventOrganizer: React.FC<EventOrganizerProps> = ({
  name,
  image,
  circleColor = "#ccc",
  circleSize = 40,
}) => {
  const [imgError, setImgError] = useState(false);

  const source: ImageSourcePropType | undefined = useMemo(() => {
    if (!image || imgError) return undefined;
    if (typeof image === "string") {
      if (!image.trim()) return undefined;
      // RN <Image> ne renderuje .svg → zadrži fallback krug
      if (/\.svg(\?|$)/i.test(image)) return undefined;
      return { uri: image };
    }
    return image;
  }, [image, imgError]);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {source ? (
          <Image
            source={source}
            style={[styles.image, { width: circleSize, height: circleSize, borderRadius: circleSize / 2 }]}
            resizeMode="cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <View
            style={[
              styles.circle,
              { backgroundColor: circleColor, width: circleSize, height: circleSize, marginRight: 5 },
            ]}
          />
        )}
        <View style={styles.textContainer}>
          <Text style={styles.name}>{name}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { paddingHorizontal: 2, borderRadius: 10 },
  title: { fontSize: 14, color: "#B8651B", fontFamily: "Rubik-Medium", marginBottom: 8 },
  content: { flexDirection: "row", alignItems: "center" },
  image: { marginRight: 10, backgroundColor: "#fff" },
  textContainer: { flex: 1, justifyContent: "center" },
  name: { fontSize: 14, fontFamily: "Rubik", color: "#333", marginLeft: 8 },
  circle: { borderRadius: 50, justifyContent: "center", alignItems: "center" },
});

export default EventOrganizer;
