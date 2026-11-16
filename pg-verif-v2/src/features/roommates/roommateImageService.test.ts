import { describe, it, expect } from 'vitest';
import {
  validateProfileImageFile,
  validateImageMagicBytes,
  uploadRoommateProfileImage,
  deleteRoommateProfileImage,
  MAX_IMAGE_SIZE_BYTES,
} from './roommateImageService';

describe('Profile Image File Validation', () => {
  it('rejects empty or null file input', () => {
    // @ts-expect-error testing invalid input
    expect(validateProfileImageFile(null).valid).toBe(false);
    // @ts-expect-error testing invalid input
    expect(validateProfileImageFile(undefined).valid).toBe(false);
  });

  it('rejects 0-byte empty files', () => {
    const emptyFile = new File([], 'empty.jpg', { type: 'image/jpeg' });
    const result = validateProfileImageFile(emptyFile);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('cannot be empty');
  });

  it('rejects files larger than 5MB', () => {
    const largeBlob = new Uint8Array(MAX_IMAGE_SIZE_BYTES + 1024);
    const largeFile = new File([largeBlob], 'large.jpg', { type: 'image/jpeg' });
    const result = validateProfileImageFile(largeFile);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('must not exceed 5MB');
  });

  it('rejects unsupported MIME types', () => {
    const pdfFile = new File([new Uint8Array(100)], 'doc.pdf', { type: 'application/pdf' });
    const exeFile = new File([new Uint8Array(100)], 'malware.exe', { type: 'application/x-msdownload' });

    expect(validateProfileImageFile(pdfFile).valid).toBe(false);
    expect(validateProfileImageFile(exeFile).valid).toBe(false);
  });

  it('rejects files with forbidden or non-image extensions despite valid MIME type', () => {
    const spoofedFile = new File([new Uint8Array(100)], 'script.sh', { type: 'image/jpeg' });
    const result = validateProfileImageFile(spoofedFile);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('extension does not match');
  });

  it('accepts valid JPEG, PNG, WebP, and GIF files', () => {
    const validJpg = new File([new Uint8Array(100)], 'photo.jpg', { type: 'image/jpeg' });
    const validPng = new File([new Uint8Array(100)], 'photo.png', { type: 'image/png' });
    const validWebp = new File([new Uint8Array(100)], 'photo.webp', { type: 'image/webp' });
    const validGif = new File([new Uint8Array(100)], 'animation.gif', { type: 'image/gif' });

    expect(validateProfileImageFile(validJpg).valid).toBe(true);
    expect(validateProfileImageFile(validPng).valid).toBe(true);
    expect(validateProfileImageFile(validWebp).valid).toBe(true);
    expect(validateProfileImageFile(validGif).valid).toBe(true);
  });
});

describe('Image Binary Magic Bytes Verification', () => {
  it('validates JPEG headers (FF D8 FF)', async () => {
    const jpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]);
    const file = new File([jpegBytes], 'test.jpg', { type: 'image/jpeg' });
    const result = await validateImageMagicBytes(file);
    expect(result.valid).toBe(true);
  });

  it('validates PNG headers (89 50 4E 47)', async () => {
    const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
    const file = new File([pngBytes], 'test.png', { type: 'image/png' });
    const result = await validateImageMagicBytes(file);
    expect(result.valid).toBe(true);
  });

  it('validates GIF headers (47 49 46 38)', async () => {
    const gifBytes = new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x01, 0x00, 0x01, 0x00, 0x80, 0x00]);
    const file = new File([gifBytes], 'test.gif', { type: 'image/gif' });
    const result = await validateImageMagicBytes(file);
    expect(result.valid).toBe(true);
  });

  it('validates WebP headers (RIFF .... WEBP)', async () => {
    const webpBytes = new Uint8Array([
      0x52, 0x49, 0x46, 0x46, // RIFF
      0x20, 0x00, 0x00, 0x00, // size
      0x57, 0x45, 0x42, 0x50, // WEBP
    ]);
    const file = new File([webpBytes], 'test.webp', { type: 'image/webp' });
    const result = await validateImageMagicBytes(file);
    expect(result.valid).toBe(true);
  });

  it('rejects spoofed non-image binary files with .jpg extension', async () => {
    const textBytes = new Uint8Array([0x3c, 0x21, 0x44, 0x4f, 0x43, 0x54, 0x59, 0x50, 0x45, 0x20, 0x68, 0x74]); // <!DOCTYPE ht
    const fakeImage = new File([textBytes], 'fake.jpg', { type: 'image/jpeg' });
    const result = await validateImageMagicBytes(fakeImage);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('does not match a supported image format');
  });
});

describe('Storage Path & Identity Integrity', () => {
  it('rejects upload with missing or blank userId', async () => {
    const validJpg = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], 'photo.jpg', { type: 'image/jpeg' });

    await expect(uploadRoommateProfileImage({ userId: '', file: validJpg })).rejects.toThrow(
      'Authenticated user ID is required.'
    );

    await expect(uploadRoommateProfileImage({ userId: '   ', file: validJpg })).rejects.toThrow(
      'Authenticated user ID is required.'
    );
  });

  it('rejects upload with directory traversal attempts in userId', async () => {
    const validJpg = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], 'photo.jpg', { type: 'image/jpeg' });

    await expect(uploadRoommateProfileImage({ userId: '../otherUser', file: validJpg })).rejects.toThrow(
      'Invalid user ID format for storage path.'
    );

    await expect(uploadRoommateProfileImage({ userId: 'user/admin', file: validJpg })).rejects.toThrow(
      'Invalid user ID format for storage path.'
    );
  });

  it('safely ignores deleteRoommateProfileImage when URL does not belong to user path', async () => {
    // External Unsplash image or foreign user's image must not trigger deletion
    await expect(
      deleteRoommateProfileImage('user-123', 'https://images.unsplash.com/photo-123')
    ).resolves.not.toThrow();

    await expect(
      deleteRoommateProfileImage('user-123', 'https://firebasestorage.googleapis.com/.../roommateProfiles/victim-456/avatar.jpg')
    ).resolves.not.toThrow();
  });
});
