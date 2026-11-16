import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '@/lib/firebase';

export interface UploadProfileImageOptions {
  userId: string;
  file: File;
  onProgress?: (progress: number) => void;
}

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB limit
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif'];

const MIME_TO_EXTENSION: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

export const validateProfileImageFile = (file: File): { valid: boolean; error?: string } => {
  if (!file) {
    return { valid: false, error: 'No file provided.' };
  }

  if (file.size <= 0) {
    return { valid: false, error: 'Image file cannot be empty.' };
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Image file size must not exceed 5MB.',
    };
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Please upload a valid image file (JPEG, PNG, WebP, or GIF).',
    };
  }

  const extension = file.name.split('.').pop()?.toLowerCase();
  if (!extension || !ALLOWED_EXTENSIONS.includes(extension)) {
    return {
      valid: false,
      error: 'File extension does not match allowed image formats.',
    };
  }

  return { valid: true };
};

/**
 * Validates binary magic numbers to prevent MIME spoofing.
 */
export const validateImageMagicBytes = async (
  file: File
): Promise<{ valid: boolean; error?: string }> => {
  try {
    const slice = file.slice(0, 12);
    const buffer = await slice.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    if (bytes.length < 4) {
      return { valid: false, error: 'File is too small to be a valid image.' };
    }

    // JPEG: FF D8 FF
    const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;

    // PNG: 89 50 4E 47
    const isPng =
      bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;

    // GIF: GIF87a or GIF89a (47 49 46 38)
    const isGif =
      bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38;

    // WebP: RIFF (bytes 0-3) and WEBP (bytes 8-11)
    const isWebP =
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50;

    if (isJpeg || isPng || isGif || isWebP) {
      return { valid: true };
    }

    return {
      valid: false,
      error: 'File content does not match a supported image format (JPEG, PNG, WebP, GIF).',
    };
  } catch {
    return { valid: false, error: 'Unable to inspect file headers.' };
  }
};

/**
 * Uploads a profile image to Firebase Storage under the authenticated user's path:
 * `roommateProfiles/{userId}/avatar_${timestamp}.${ext}`
 */
export const uploadRoommateProfileImage = async ({
  userId,
  file,
  onProgress,
}: UploadProfileImageOptions): Promise<string> => {
  const cleanUserId = userId?.trim();
  if (!cleanUserId) {
    throw new Error('Authenticated user ID is required.');
  }

  // Prevent path traversal attacks
  if (cleanUserId.includes('/') || cleanUserId.includes('\\') || cleanUserId.includes('..')) {
    throw new Error('Invalid user ID format for storage path.');
  }

  const validation = validateProfileImageFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const magicValidation = await validateImageMagicBytes(file);
  if (!magicValidation.valid) {
    throw new Error(magicValidation.error);
  }

  // Strict MIME-derived extension prevents arbitrary extensions
  const extension = MIME_TO_EXTENSION[file.type] || 'jpg';
  const fileName = `avatar_${Date.now()}.${extension}`;
  const storagePath = `roommateProfiles/${encodeURIComponent(cleanUserId)}/${fileName}`;
  const storageRef = ref(storage, storagePath);

  const uploadTask = uploadBytesResumable(storageRef, file, {
    contentType: file.type,
    customMetadata: {
      userId: cleanUserId,
      uploadedAt: new Date().toISOString(),
    },
  });

  return new Promise<string>((resolve, reject) => {
    uploadTask.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.totalBytes > 0 && onProgress) {
          const progress = Math.round(
            (snapshot.bytesTransferred / snapshot.totalBytes) * 100
          );
          onProgress(progress);
        }
      },
      (error) => {
        reject(new Error(`Failed to upload image: ${error.message}`));
      },
      async () => {
        try {
          const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(downloadUrl);
        } catch (err) {
          reject(
            new Error(
              err instanceof Error
                ? err.message
                : 'Failed to retrieve uploaded image URL.'
            )
          );
        }
      }
    );
  });
};

/**
 * Safely removes a replaced or deleted profile image from Firebase Storage.
 */
export const deleteRoommateProfileImage = async (
  userId: string,
  imageUrl: string
): Promise<void> => {
  const cleanUserId = userId?.trim();
  if (!cleanUserId || !imageUrl?.trim()) return;

  try {
    const encodedUser = encodeURIComponent(cleanUserId);
    const decodedUrl = decodeURIComponent(imageUrl);

    // Only delete files belonging strictly to this user's storage path
    if (
      decodedUrl.includes(`roommateProfiles/${cleanUserId}/`) ||
      decodedUrl.includes(`roommateProfiles/${encodedUser}/`) ||
      decodedUrl.includes(`roommateProfiles%2F${encodedUser}%2F`)
    ) {
      const storageRef = ref(storage, imageUrl);
      await deleteObject(storageRef);
    }
  } catch {
    // Ignore deletion failures for non-existent files or external URLs
  }
};
