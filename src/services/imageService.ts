import type { PhotoQuality, PhotoRecord } from '../types';
import { createId } from '../utils/format';

/**
 * Compresses and resizes user photos directly on-device so they look
 * razor-sharp on iPhone displays while keeping storage & backups compact.
 * - standard: 1600 px long edge, ~84 % quality (~250–450 KB)
 * - high:     2048 px long edge, ~88 % quality (~450–800 KB)
 */
export async function compressPhotoFile(
  file: File,
  visitId: string,
  quality: PhotoQuality
): Promise<PhotoRecord> {
  const maxDim = quality === 'high' ? 2048 : 1600;
  const jpegQuality = quality === 'high' ? 0.88 : 0.84;

  const img = await loadImageFromFile(file);
  const { width, height } = fitInside(img.naturalWidth || img.width, img.naturalHeight || img.height, maxDim);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas konnte nicht erstellt werden.');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, width, height);

  // Use JPEG for maximum compatibility with iOS Safari, html-to-image, and backups
  const dataUrl = canvas.toDataURL('image/jpeg', jpegQuality);
  const sizeBytes = Math.round((dataUrl.length * 3) / 4);

  return {
    id: createId(),
    visitId,
    dataUrl,
    width,
    height,
    sizeBytes,
    createdAt: new Date().toISOString(),
  };
}

function fitInside(w: number, h: number, maxDim: number): { width: number; height: number } {
  if (w <= maxDim && h <= maxDim) return { width: w, height: h };
  const ratio = w >= h ? maxDim / w : maxDim / h;
  return {
    width: Math.max(1, Math.round(w * ratio)),
    height: Math.max(1, Math.round(h * ratio)),
  };
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Bild konnte nicht geladen werden.'));
    };
    img.src = url;
  });
}
