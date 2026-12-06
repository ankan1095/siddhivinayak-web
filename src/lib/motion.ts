import { ENTER_RISE, EXIT_LIFT } from '../config';

export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function damp(
  value: number,
  target: number,
  factorPer60Fps: number,
  dtMs: number
): number {
  const dt = clamp(dtMs, 0, 100);
  const k = 1 - Math.pow(1 - factorPer60Fps, dt / 16.6667);
  return lerp(value, target, k);
}

export function smoothstep(t: number): number {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
}

export function invLerp(a: number, b: number, v: number): number {
  return clamp((v - a) / (b - a || 1));
}

export interface TimingWindow {
  enter?: [number, number];
  exit?: [number, number];
}

export interface StateStyleResult {
  opacity: number;
  y: number;
  visible: boolean;
}

export function stateStyle(progress: number, { enter, exit }: TimingWindow): StateStyleResult {
  let opacity = 1;
  let y = 0;

  if (enter && progress < enter[1]) {
    const t = smoothstep(invLerp(enter[0], enter[1], progress));
    opacity = t;
    y = lerp(ENTER_RISE, 0, t);
  } else if (exit && progress > exit[0]) {
    const t = smoothstep(invLerp(exit[0], exit[1], progress));
    opacity = 1 - t;
    y = lerp(0, EXIT_LIFT, t);
  }

  return { opacity, y, visible: opacity > 0.002 };
}
