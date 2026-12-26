// A tiny orthographic 3D camera, shared by the solids and the vectors. z points up.

export type V3 = [number, number, number];

export interface Camera {
  yaw: number;
  pitch: number;
}

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const times = (a: V3, n: number): V3 => [a[0] * n, a[1] * n, a[2] * n];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const length = (a: V3) => Math.hypot(a[0], a[1], a[2]);

/** The angle between two vectors in degrees, or null if either has no length. */
export function angleBetween(a: V3, b: V3): number | null {
  const size = length(a) * length(b);
  if (size < 1e-12) return null;
  return (Math.acos(Math.max(-1, Math.min(1, dot(a, b) / size))) * 180) / Math.PI;
}

/** Screen right, screen up, and depth away from the viewer. */
export function project([x, y, z]: V3, { yaw, pitch }: Camera): V3 {
  const right = x * Math.cos(yaw) - y * Math.sin(yaw);
  const back = x * Math.sin(yaw) + y * Math.cos(yaw);
  return [right, z * Math.cos(pitch) + back * Math.sin(pitch), back * Math.cos(pitch) - z * Math.sin(pitch)];
}

/** A drag on screen as a move in space, at constant depth. */
export function unproject(right: number, up: number, { yaw, pitch }: Camera): V3 {
  const back = up * Math.sin(pitch);
  return [right * Math.cos(yaw) + back * Math.sin(yaw), -right * Math.sin(yaw) + back * Math.cos(yaw), up * Math.cos(pitch)];
}

export const orbit = (camera: Camera, dx: number, dy: number): Camera => ({
  yaw: camera.yaw - dx * 0.011,
  pitch: Math.max(-1.35, Math.min(1.35, camera.pitch + dy * 0.009)),
});
