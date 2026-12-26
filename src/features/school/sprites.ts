/**
 * Procedural students in the school uniform (navy blazer, gold piping). Every look × direction ×
 * walk frame is drawn once into a small canvas; a frame then costs one drawImage per student.
 */

export type Look = 'boy' | 'girl';
export type Dir = 'down' | 'up' | 'left' | 'right';

export const SPRITE_W = 44;
export const SPRITE_H = 60;
/** Where the feet are inside the sprite. */
const FX = 22, FY = 54;
const FRAMES = 4;

const SKIN = '#f1c9a5';
const BLAZER = '#14204a';
const GOLD = '#d8b25a';

function draw(c: CanvasRenderingContext2D, look: Look, dir: Dir, frame: number) {
  const swing = frame === 1 ? 1 : frame === 3 ? -1 : 0;
  const bob = frame % 2 === 1 ? -1 : 0;
  const side = dir === 'left' || dir === 'right';
  c.save();
  if (dir === 'left') { c.translate(SPRITE_W, 0); c.scale(-1, 1); }

  // Shadow.
  c.fillStyle = 'rgba(0,0,0,0.28)';
  c.beginPath(); c.ellipse(FX, FY, 12, 4.5, 0, 0, Math.PI * 2); c.fill();

  // Legs.
  c.fillStyle = look === 'girl' ? '#f3efe8' : '#1b2238';
  if (side) {
    c.fillRect(FX - 4 + swing * 3, FY - 12, 5, 11);
    c.fillRect(FX - 1 - swing * 3, FY - 12, 5, 11);
  } else {
    c.fillRect(FX - 6, FY - 12 + (swing > 0 ? -1 : 0), 5, 11);
    c.fillRect(FX + 1, FY - 12 + (swing < 0 ? -1 : 0), 5, 11);
  }
  c.fillStyle = '#20150e';
  if (side) { c.fillRect(FX - 5 + swing * 3, FY - 3, 7, 3); c.fillRect(FX - 2 - swing * 3, FY - 3, 7, 3); }
  else { c.fillRect(FX - 7, FY - 3, 6, 3); c.fillRect(FX + 1, FY - 3, 6, 3); }
  c.fillStyle = 'rgba(255,255,255,0.35)';
  if (!side) { c.fillRect(FX - 6, FY - 3, 2, 1); c.fillRect(FX + 2, FY - 3, 2, 1); }

  const by = FY - 30 + bob;
  // Skirt (girl) under the blazer.
  if (look === 'girl') {
    c.fillStyle = '#7a1f2b';
    c.beginPath(); c.moveTo(FX - 10, by + 14); c.lineTo(FX + 10, by + 14); c.lineTo(FX + 12, by + 21); c.lineTo(FX - 12, by + 21); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(216,178,90,0.6)'; c.lineWidth = 1;
    for (let k = -8; k <= 8; k += 4) { c.beginPath(); c.moveTo(FX + k, by + 14); c.lineTo(FX + k * 1.2, by + 21); c.stroke(); }
  }
  // School bag: seen on the back from behind, as a strap from the side.
  if (dir === 'up') {
    c.fillStyle = '#5a3418'; c.beginPath(); c.roundRect(FX - 8, by + 1, 16, 15, 4); c.fill();
    c.fillStyle = '#6e4423'; c.fillRect(FX - 6, by + 9, 12, 5); c.fillStyle = GOLD; c.fillRect(FX - 1, by + 10, 2, 2);
  }
  // Blazer.
  c.fillStyle = BLAZER;
  c.beginPath(); c.roundRect(FX - (side ? 8 : 10), by, side ? 16 : 20, look === 'girl' ? 16 : 19, 5); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 1.2; c.stroke();
  // Arms swing.
  c.fillStyle = BLAZER;
  if (side) { c.fillStyle = '#3d2412'; c.fillRect(FX - 7, by + 1, 3, 12); c.fillStyle = BLAZER; c.beginPath(); c.roundRect(FX - 3 - swing * 3, by + 2, 6, 13, 3); c.fill(); c.fillStyle = SKIN; c.fillRect(FX - 2 - swing * 3, by + 14, 4, 3); }
  else { c.fillRect(FX - 13, by + 2 - swing, 4, 13); c.fillRect(FX + 9, by + 2 + swing, 4, 13); c.fillStyle = SKIN; c.fillRect(FX - 13, by + 14 - swing, 4, 3); c.fillRect(FX + 9, by + 14 + swing, 4, 3); }
  if (dir === 'down') {
    // Shirt, tie or bow, crest.
    c.fillStyle = '#fbfbfd';
    c.beginPath(); c.moveTo(FX - 4, by); c.lineTo(FX + 4, by); c.lineTo(FX, by + 7); c.closePath(); c.fill();
    c.fillStyle = look === 'girl' ? '#b3263a' : '#b3263a';
    if (look === 'boy') { c.fillRect(FX - 1.2, by + 3, 2.4, 9); }
    else { c.beginPath(); c.moveTo(FX, by + 3); c.lineTo(FX - 4, by + 1); c.lineTo(FX - 4, by + 5); c.closePath(); c.moveTo(FX, by + 3); c.lineTo(FX + 4, by + 1); c.lineTo(FX + 4, by + 5); c.closePath(); c.fill(); }
    c.fillStyle = GOLD; c.beginPath(); c.arc(FX + 5.5, by + 6, 1.8, 0, Math.PI * 2); c.fill();
    // Lapels and buttons.
    c.strokeStyle = 'rgba(216,178,90,0.8)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(FX - 4.5, by + 0.5); c.lineTo(FX - 1, by + 9); c.moveTo(FX + 4.5, by + 0.5); c.lineTo(FX + 1, by + 9); c.stroke();
    c.fillStyle = GOLD; c.fillRect(FX - 0.8, by + 11, 1.6, 1.6); c.fillRect(FX - 0.8, by + 14, 1.6, 1.6);
  }

  // Head.
  const hy = by - 11;
  c.fillStyle = SKIN;
  c.beginPath(); c.arc(FX, hy, 11, 0, Math.PI * 2); c.fill();
  // Hair.
  c.fillStyle = look === 'girl' ? '#3a2416' : '#1d1410';
  if (dir === 'up') {
    c.beginPath(); c.arc(FX, hy, 11.5, 0, Math.PI * 2); c.fill();
    if (look === 'girl') { c.beginPath(); c.roundRect(FX - 8, hy, 16, 18, 6); c.fill(); }
  } else {
    c.beginPath(); c.arc(FX, hy - 2, 11.5, Math.PI * 0.95, Math.PI * 2.05); c.fill();
    if (side) { c.beginPath(); c.arc(FX - 4, hy - 1, 9, Math.PI * 0.5, Math.PI * 1.6); c.fill(); }
    else { c.fillRect(FX - 11.5, hy - 3, 4, 6); c.fillRect(FX + 7.5, hy - 3, 4, 6); }
    if (look === 'girl') {
      if (side) { c.beginPath(); c.roundRect(FX - 13, hy - 4, 7, 20, 4); c.fill(); }
      else { c.beginPath(); c.roundRect(FX - 13, hy - 4, 5, 19, 3); c.roundRect(FX + 8, hy - 4, 5, 19, 3); c.fill(); }
      c.fillStyle = '#b3263a'; c.beginPath(); c.arc(FX + (side ? -6 : 7), hy - 9, 2.6, 0, Math.PI * 2); c.fill();
    }
    // Face.
    c.fillStyle = '#20150e';
    if (side) { c.beginPath(); c.ellipse(FX + 6, hy + 1, 1.6, 2.2, 0, 0, Math.PI * 2); c.fill(); }
    else {
      c.beginPath(); c.ellipse(FX - 4, hy + 1, 1.7, 2.3, 0, 0, Math.PI * 2); c.ellipse(FX + 4, hy + 1, 1.7, 2.3, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff'; c.fillRect(FX - 4, hy, 1, 1); c.fillRect(FX + 4, hy, 1, 1);
      c.fillStyle = 'rgba(232,120,120,0.45)'; c.beginPath(); c.arc(FX - 7, hy + 5, 2, 0, Math.PI * 2); c.arc(FX + 7, hy + 5, 2, 0, Math.PI * 2); c.fill();
    }
  }
  // Hair shine.
  if (dir !== 'up') { c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 1.5; c.beginPath(); c.arc(FX - 2, hy - 4, 7, Math.PI * 1.15, Math.PI * 1.5); c.stroke(); }
  c.restore();
}

/** Pixel art has no soft edges: every pixel is either fully drawn or empty. */
export function hardEdges(c: CanvasRenderingContext2D, w: number, h: number) {
  const img = c.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0;
  c.putImageData(img, 0, 0);
}

const cache = new Map<string, HTMLCanvasElement>();

export function sprite(look: Look, dir: Dir, walk: number, moving: boolean): HTMLCanvasElement {
  const frame = moving ? Math.floor(walk) % FRAMES : 0;
  const key = `${look}-${dir}-${frame}`;
  let s = cache.get(key);
  if (!s) {
    s = document.createElement('canvas');
    s.width = SPRITE_W; s.height = SPRITE_H; // one sprite pixel per world pixel, scaled up crisply
    const c = s.getContext('2d')!;
    // A one-pixel dark outline keeps the student readable on any floor.
    const o = document.createElement('canvas'); o.width = s.width; o.height = s.height;
    const oc = o.getContext('2d')!; draw(oc, look, dir, frame);
    oc.globalCompositeOperation = 'source-in'; oc.fillStyle = 'rgba(8,10,24,0.85)'; oc.fillRect(0, 0, o.width, o.height);
    for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) c.drawImage(o, ox, oy);
    draw(c, look, dir, frame);
    hardEdges(c, s.width, s.height);
    cache.set(key, s);
  }
  return s;
}

/** Draws a student with the feet at (x, y); `ring` marks squad or clan mates. */
export function drawStudent(c: CanvasRenderingContext2D, look: Look, dir: Dir, walk: number, moving: boolean, x: number, y: number, ring?: string) {
  if (ring) {
    c.strokeStyle = ring; c.lineWidth = 2.5;
    c.beginPath(); c.ellipse(x, y, 16, 6, 0, 0, Math.PI * 2); c.stroke();
  }
  c.drawImage(sprite(look, dir, walk, moving), Math.round(x - FX), Math.round(y - FY), SPRITE_W, SPRITE_H);
}

export function drawTag(c: CanvasRenderingContext2D, text: string, x: number, y: number, color = '#fff') {
  c.font = '700 11px Manrope, sans-serif';
  const w = Math.min(120, c.measureText(text).width + 10);
  c.fillStyle = 'rgba(8,12,28,0.72)';
  c.beginPath(); c.roundRect(x - w / 2, y - 62, w, 15, 7); c.fill();
  c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, x, y - 54.5, 112);
}
