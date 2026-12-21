import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { badRequest, unavailable } from '../core/errors.js';

export const PROFILE_IMAGE_MAX_BYTES = 2 * 1024 * 1024;
export type ProfileImageMime = 'image/jpeg' | 'image/png';

export const isValidProfileImage = (mime: string, bytes: Buffer): mime is ProfileImageMime => {
  if (mime === 'image/png') {
    return bytes.length >= 8
      && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  }
  return mime === 'image/jpeg'
    && bytes.length >= 3
    && bytes[0] === 0xff
    && bytes[1] === 0xd8
    && bytes[2] === 0xff;
};

export const validateProfileImage = (
  mime: string | false | null,
  bytes: unknown
): { mime: ProfileImageMime; bytes: Buffer } => {
  if (mime !== 'image/jpeg' && mime !== 'image/png') {
    throw badRequest('PROFILE_IMAGE_TYPE_INVALID', 'Choose a JPEG or PNG profile image');
  }
  if (!Buffer.isBuffer(bytes) || bytes.length === 0) {
    throw badRequest('PROFILE_IMAGE_REQUIRED', 'Profile image data is required');
  }
  if (bytes.length > PROFILE_IMAGE_MAX_BYTES) {
    throw badRequest('PROFILE_IMAGE_TOO_LARGE', 'Profile images must be 2 MB or smaller');
  }
  if (!isValidProfileImage(mime, bytes)) {
    throw badRequest('PROFILE_IMAGE_INVALID', 'The uploaded file is not a valid JPEG or PNG image');
  }
  return { mime, bytes };
};

export const resolveProfileImagePath = (directory: string, key: string): string => {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png)$/.test(key)) {
    throw unavailable('PROFILE_IMAGE_REFERENCE_INVALID', 'Stored profile image reference is invalid');
  }
  const resolvedDirectory = resolve(directory);
  const path = resolve(resolvedDirectory, key);
  if (!path.startsWith(`${resolvedDirectory}${sep}`)) {
    throw unavailable('PROFILE_IMAGE_REFERENCE_INVALID', 'Stored profile image reference is invalid');
  }
  return path;
};

export const saveProfileImage = async (
  directory: string,
  mime: ProfileImageMime,
  bytes: Buffer
): Promise<string> => {
  const key = `${randomUUID()}.${mime === 'image/jpeg' ? 'jpg' : 'png'}`;
  await mkdir(directory, { recursive: true, mode: 0o700 });
  await writeFile(resolveProfileImagePath(directory, key), bytes, { flag: 'wx', mode: 0o600 });
  return key;
};

export const readProfileImage = (directory: string, key: string): Promise<Buffer> =>
  readFile(resolveProfileImagePath(directory, key));

export const deleteProfileImage = async (directory: string, key: string): Promise<void> => {
  try {
    await unlink(resolveProfileImagePath(directory, key));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      throw unavailable('PROFILE_IMAGE_CLEANUP_FAILED', 'Profile image was stored but a previous image could not be removed');
    }
  }
};
