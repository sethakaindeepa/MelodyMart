
import { useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { uploadProductImage } from "../supabase/storageService";

export default function StorageTestScreen() {
  const [image, setImage] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permission required", "Please allow photo library access.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      setUploadedUrl(null);
    }
  };

  const handleUpload = async () => {
    if (!image) {
      Alert.alert("Select an image first");
      return;
    }

    try {
      setLoading(true);

      const fileName = `product-${Date.now()}.jpg`;
      const url = await uploadProductImage(image, fileName);

      setUploadedUrl(url);
      Alert.alert("Success", "Image uploaded to Supabase!");
    } catch (error) {
      console.error(error);
      Alert.alert(
        "Upload failed",
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>MelodyMart Storage Test</Text>

      <TouchableOpacity style={styles.button} onPress={pickImage}>
        <Text style={styles.buttonText}>Select Product Image</Text>
      </TouchableOpacity>

      {image && (
        <Image source={{ uri: image }} style={styles.image} />
      )}

      {image && (
        <TouchableOpacity
          style={styles.button}
          onPress={handleUpload}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Upload to Supabase</Text>
          )}
        </TouchableOpacity>
      )}

      {uploadedUrl && (
        <>
          <Text style={styles.success}>Upload successful!</Text>
          <Image
            source={{ uri: uploadedUrl }}
            style={styles.image}
          />
          <Text selectable style={styles.url}>
            {uploadedUrl}
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
    backgroundColor: "#FFF8EA",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 30,
    color: "#14284D",
  },
  button: {
    backgroundColor: "#14284D",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginVertical: 12,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  image: {
    width: "100%",
    height: 220,
    resizeMode: "contain",
    marginVertical: 15,
  },
  success: {
    color: "green",
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 15,
  },
  url: {
    fontSize: 11,
    marginTop: 10,
    color: "#14284D",
  },
});
