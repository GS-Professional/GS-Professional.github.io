// Scroll maps to two scenes, while local motion runs independently.
export const AVATAR_ASSETS = [
  '/sequence/avatar-greet.webp',
  '/sequence/campus.webp',
  '/sequence/walk.webp',
] as const;
export const FRAME_COUNT = 90;
export const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));
export const smooth = (value: number) => { const t = clamp(value); return t * t * (3 - 2 * t); };
export function frameForProgress(progress: number) { return Math.round(clamp(progress) * (FRAME_COUNT - 1)); }
export function cover(sw: number, sh: number, dw: number, dh: number, zoom = 1, anchorX = .68, anchorY = .38) {
  const scale = Math.max(dw / sw, dh / sh) * zoom;
  const width = sw * scale, height = sh * scale;
  return { x: (dw - width) * anchorX, y: (dh - height) * anchorY, width, height };
}
export function sceneMix(progress:number) {
  return smooth((progress-.16)/.22);
}

// Map distance, gait and perspective to one reversible scroll position.
export function approach(progress:number) {
  const t = clamp((progress-.34)/.63);
  const distance = 1 - (1-t)/(1+1.6*t);
  return {
    frame: Math.floor(t*32)%8,
    distance,
    height: .37-.30*distance,
    feet: .963-.216*distance-.038*smooth((t-.67)/.32),
    opacity: 1-smooth((t-.91)/.09),
  };
}
// 3 waves followed by a brief resting beat; swaying is limited to the hand.
export function waveSway(seconds: number) {
  const phase = ((seconds % 4.5) + 4.5) % 4.5;
  if (phase >= 3.2) return 0;
  return Math.sin(phase * Math.PI * 2 * 1.05) * Math.sin(Math.PI * phase / 3.2);
}
export type AvatarRect = { x:number; y:number; width:number; height:number; compact:boolean };
export function avatarRect(sw: number, sh: number, dw: number, dh: number, progress: number): AvatarRect {
  const p = smooth(progress);
  const compact = dw / dh < .85 || dw < 650;
  const maxH = dh * (compact ? .58 : .87);
  const maxW = dw * (compact ? .94 : .53);
  const scale = Math.min(maxH / sh, maxW / sw) * (1 + .025 * p);
  const width = sw * scale, height = sh * scale;
  const center = dw * (compact ? .5 : .727 - .005 * p);
  const y = dh * (compact ? .085 - .01 * p : .095 - .01 * p);
  return { x: center - width / 2, y, width, height, compact };
}
