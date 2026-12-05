import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getEnv } from '../config/env.js';

export type DetectedImageFormat = 'jpg' | 'png' | 'webp';

export interface StoredFileResult {
  url: string;
  key: string;
  format: DetectedImageFormat;
  sizeBytes: number;
}

export function detectImageMagicBytes(buffer: Buffer): DetectedImageFormat | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png';
  }

  // WebP: RIFF .... WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }

  return null;
}

export async function storeVerifiedImage(params: {
  buffer: Buffer;
  folder: 'products' | 'repairs' | 'branding';
}): Promise<StoredFileResult> {
  const format = detectImageMagicBytes(params.buffer);
  if (!format) {
    throw new Error('INVALID_IMAGE_MAGIC_BYTES');
  }

  const env = getEnv();
  const maxBytes = env.MAX_UPLOAD_SIZE_MB * 1024 * 1024;
  if (params.buffer.length > maxBytes) {
    throw new Error('FILE_TOO_LARGE');
  }

  const filename = `${crypto.randomUUID()}.${format}`;
  const key = `${params.folder}/${filename}`;
  const mime = format === 'jpg' ? 'image/jpeg' : `image/${format}`;

  if (env.STORAGE_DRIVER === 'supabase') {
    if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error('SUPABASE_STORAGE_NOT_CONFIGURED');
    }
    const baseUrl = env.SUPABASE_URL.replace(/\/+$/, '');
    const uploadUrl = `${baseUrl}/storage/v1/object/${env.SUPABASE_STORAGE_BUCKET}/${key}`;
    const response = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        'Content-Type': mime,
        'x-upsert': 'false'
      },
      body: new Uint8Array(params.buffer)
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`SUPABASE_UPLOAD_FAILED: ${response.status} ${text}`);
    }

    const publicUrl = `${baseUrl}/storage/v1/object/public/${env.SUPABASE_STORAGE_BUCKET}/${key}`;
    return {
      url: publicUrl,
      key,
      format,
      sizeBytes: params.buffer.length
    };
  }

  // Default: isolated local disk storage
  const rootDir = path.resolve(process.cwd(), env.LOCAL_UPLOAD_DIR);
  const targetDir = path.join(rootDir, params.folder);
  await fs.mkdir(targetDir, { recursive: true });
  const targetPath = path.join(targetDir, filename);
  await fs.writeFile(targetPath, params.buffer);

  return {
    url: `/uploads/${key}`,
    key,
    format,
    sizeBytes: params.buffer.length
  };
}
