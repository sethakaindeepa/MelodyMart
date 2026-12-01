import { supabase } from "./config";

const BUCKET_NAME = "melodymart-assets";

export async function uploadProductImage(
  uri: string,
  fileName: string
): Promise<string> {
  try {
    // Convert the local image URI into an ArrayBuffer
    const response = await fetch(uri);
    const arrayBuffer = await response.arrayBuffer();

    const filePath = `products/${fileName}`;

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, arrayBuffer, {
        contentType: "image/jpeg",
        upsert: true,
      });

    if (error) {
      throw error;
    }

    // Get the public URL
    const { data } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath);

    return data.publicUrl;
  } catch (error) {
    console.error("Image upload error:", error);
    throw error;
  }
}