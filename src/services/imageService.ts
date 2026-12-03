import { File } from "expo-file-system";
import { supabase } from "../supabase/config";
import type { ImagePickerAsset } from "expo-image-picker";

export const uploadProductImage = async (
  image: ImagePickerAsset
): Promise<string> => {
  try {
    // Read the actual image file from the phone
    const file = new File(image.uri);
    const fileBytes = await file.bytes();

    if (fileBytes.length === 0) {
      throw new Error("Selected image is empty.");
    }

    // Determine image type
    const mimeType = image.mimeType || "image/jpeg";

    const extension =
      mimeType === "image/png"
        ? "png"
        : mimeType === "image/webp"
        ? "webp"
        : mimeType === "image/heic"
        ? "heic"
        : "jpg";

    const fileName = `products/${Date.now()}-${Math.random()
      .toString(36)
      .substring(2)}.${extension}`;

    // Upload actual image bytes to Supabase
    const { error } = await supabase.storage
      .from("melodymart-assets")
      .upload(fileName, fileBytes, {
        contentType: mimeType,
        upsert: false,
      });

    if (error) {
      throw error;
    }

    // Get public image URL
    const { data } = supabase.storage
      .from("melodymart-assets")
      .getPublicUrl(fileName);

    console.log("Image uploaded successfully:", data.publicUrl);
    console.log("Image size:", fileBytes.length, "bytes");

    return data.publicUrl;
  } catch (error) {
    console.error("Product image upload error:", error);

    throw new Error(
      error instanceof Error
        ? error.message
        : "Unable to upload product image."
    );
  }
};