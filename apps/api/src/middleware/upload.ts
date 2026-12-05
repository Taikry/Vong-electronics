import multer from 'multer';
import type { NextFunction, Request, Response } from 'express';
import { getEnv } from '../config/env.js';
import { detectImageMagicBytes } from '../services/storage.service.js';
import { AppError } from './errorHandler.js';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function createImageUploadMiddleware(maxFiles = 5) {
  const maxBytes = getEnv().MAX_UPLOAD_SIZE_MB * 1024 * 1024;
  return multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: maxBytes,
      files: maxFiles
    },
    fileFilter(_req, file, cb) {
      if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
        cb(new AppError(400, 'INVALID_FILE_TYPE', 'Only JPEG, PNG, and WebP images are permitted'));
        return;
      }
      cb(null, true);
    }
  });
}

export function validateUploadedImageBuffers(req: Request, _res: Response, next: NextFunction): void {
  const files: Express.Multer.File[] = [];
  if (req.file) files.push(req.file);
  if (Array.isArray(req.files)) files.push(...req.files);

  for (const file of files) {
    const detected = detectImageMagicBytes(file.buffer);
    if (!detected) {
      next(
        new AppError(
          400,
          'INVALID_IMAGE_CONTENT',
          `File "${file.originalname}" failed image binary signature verification`
        )
      );
      return;
    }
  }
  next();
}
