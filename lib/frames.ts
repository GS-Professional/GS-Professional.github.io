// 90 logical frames across two original WebP keyframes.
// Replace this list with an ordered full frame sequence to use the same renderer.
export const KEYFRAMES = ['/sequence/keyframe-00.webp', '/sequence/keyframe-01.webp'];
export const FRAME_COUNT = 90;
export const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));
export const smooth = (value: number) => { const t = clamp(value); return t * t * (3 - 2 * t); };
export function frameForProgress(progress: number) { return Math.round(clamp(progress) * (FRAME_COUNT - 1)); }
export function cover(sw: number, sh: number, dw: number, dh: number, zoom = 1, anchorX = .68, anchorY = .38) {
  const scale = Math.max(dw / sw, dh / sh) * zoom;
  const width = sw * scale, height = sh * scale;
  return { x: (dw - width) * anchorX, y: (dh - height) * anchorY, width, height };
}
