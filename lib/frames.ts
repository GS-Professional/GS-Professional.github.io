// 90 logical scroll steps animate the real portrait without changing its face.
export const PORTRAIT = '/sequence/portrait.webp';
export const FRAME_COUNT = 90;
export const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));
export const smooth = (value: number) => { const t = clamp(value); return t * t * (3 - 2 * t); };
export function frameForProgress(progress: number) { return Math.round(clamp(progress) * (FRAME_COUNT - 1)); }
export function cover(sw: number, sh: number, dw: number, dh: number, zoom = 1, anchorX = .68, anchorY = .38) {
  const scale = Math.max(dw / sw, dh / sh) * zoom;
  const width = sw * scale, height = sh * scale;
  return { x: (dw - width) * anchorX, y: (dh - height) * anchorY, width, height };
}
// Maintain a natural aspect ratio and keep the face above mobile text overlays.
export function portraitRect(sw: number, sh: number, dw: number, dh: number, progress: number) {
  const p = smooth(progress);
  const compact = dw / dh < .85 || dw < 650;
  const maxH = dh * (compact ? .64 : 1.00);
  const maxW = dw * (compact ? 1.23 : .64);
  const scale = Math.min(maxH / sh, maxW / sw) * (1 + .105 * p);
  const width = sw * scale, height = sh * scale;
  const center = dw * (compact ? .5 : .75 - .015 * p);
  // Zoom toward the portrait's natural center without cropping the hairline.
  const y = dh * (compact ? .065 - .018 * p : .055 - .02 * p);
  return { x: center - width / 2, y, width, height, compact };
}
