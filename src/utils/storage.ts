import { supabase } from '@/integrations/supabase/client';

const SIGNED_URL_EXPIRY = 3600; // 1 hour in seconds

/**
 * Get a signed URL for a file in the issue-photos bucket
 * @param filePath - The file path (just the filename, not full URL)
 * @returns Signed URL or undefined if failed
 */
export async function getSignedPhotoUrl(filePath: string | undefined): Promise<string | undefined> {
  if (!filePath) return undefined;

  // If it's already a signed URL or external URL, return as is
  if (filePath.startsWith('http') && !filePath.includes('/object/public/')) {
    return filePath;
  }

  // Extract filename from full URL if needed
  let fileName = filePath;
  if (filePath.includes('/issue-photos/')) {
    fileName = filePath.split('/issue-photos/').pop() || filePath;
  }

  try {
    const { data, error } = await supabase.storage
      .from('issue-photos')
      .createSignedUrl(fileName, SIGNED_URL_EXPIRY);

    if (error) {
      console.error('Error creating signed URL:', error);
      return undefined;
    }

    return data.signedUrl;
  } catch (error) {
    console.error('Error getting signed URL:', error);
    return undefined;
  }
}

/**
 * Upload a photo to the issue-photos bucket and return the file path
 * @param file - The file to upload
 * @returns The file path (not full URL) or undefined if failed
 */
export async function uploadIssuePhoto(file: File): Promise<string | undefined> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
  
  const { error } = await supabase.storage
    .from('issue-photos')
    .upload(fileName, file);

  if (error) {
    console.error('Failed to upload photo:', error);
    throw new Error('Failed to upload photo');
  }

  // Return just the filename, not the full URL
  return fileName;
}
