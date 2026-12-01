import { uploadProductImage } from "./storageService";

export async function testStorageUpload(uri: string) {
  try {
    const fileName = `test-${Date.now()}.jpg`;

    const publicUrl = await uploadProductImage(uri, fileName);

    console.log("Upload successful!");
    console.log("Public URL:", publicUrl);

    return publicUrl;
  } catch (error) {
    console.error("Upload failed:", error);
    return null;
  }
}