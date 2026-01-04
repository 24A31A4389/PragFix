// src/utils/storage.ts
import { storage } from "@/lib/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

const ISSUE_PHOTOS_PATH = "issue-photos"; // folder name in your Firebase Storage bucket

/**
 * Get a download URL for a file in the issue-photos folder.
 * @param filePath - The file path (just the filename, not full URL)
 * @returns Download URL or undefined if failed
 */
export async function getSignedPhotoUrl(
  filePath: string | undefined
): Promise<string | undefined> {
  if (!filePath) return undefined;

  // If it's already an external http(s) URL, return as-is
  if (filePath.startsWith("http") && !filePath.includes(ISSUE_PHOTOS_PATH)) {
    return filePath;
  }

  // Extract filename from full path if needed
  let fileName = filePath;
  if (filePath.includes(`${ISSUE_PHOTOS_PATH}/`)) {
    fileName = filePath.split(`${ISSUE_PHOTOS_PATH}/`).pop() || filePath;
  }

  try {
    const fileRef = ref(storage, `${ISSUE_PHOTOS_PATH}/${fileName}`);
    const url = await getDownloadURL(fileRef);
    return url;
  } catch (error) {
    console.error("Error getting download URL:", error);
    return undefined;
  }
}

/**
 * Upload a photo to the issue-photos folder and return the file name.
 * @param file - The file to upload
 * @returns The file name (not full URL) or throws on failure
 */
export async function uploadIssuePhoto(
  file: File
): Promise<string | undefined> {
  const fileExt = file.name.split(".").pop();
  const fileName = `${Date.now()}-${Math.random()
    .toString(36)
    .substring(7)}.${fileExt}`;

  try {
    const fileRef = ref(storage, `${ISSUE_PHOTOS_PATH}/${fileName}`);
    await uploadBytes(fileRef, file);
    // store just the fileName in Firestore
    return fileName;
  } catch (error) {
    console.error("Failed to upload photo:", error);
    throw new Error("Failed to upload photo");
  }
}
