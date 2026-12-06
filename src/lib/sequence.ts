import { CAVE_ASSETS, FRAME_COUNT } from '../config';

export interface CaveFrame {
  index: number;
  color: HTMLImageElement;
  depth: HTMLImageElement;
}

interface FrameSlot {
  status: 'idle' | 'loading' | 'ready' | 'failed';
  frame?: CaveFrame;
  promise?: Promise<CaveFrame | null>;
}

function loadCorsImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

export class Sequence {
  private slots: FrameSlot[];
  private alive: boolean;
  private batchTimer: number | null;
  private onFrameReadyCallback: ((index: number) => void) | null;
  private totalCount: number;

  constructor(
    totalCount = FRAME_COUNT,
    onFrameReady?: (index: number) => void
  ) {
    this.totalCount = totalCount;
    this.alive = true;
    this.batchTimer = null;
    this.onFrameReadyCallback = onFrameReady ?? null;
    this.slots = Array.from({ length: totalCount }, () => ({ status: 'idle' }));
  }

  start(onFrame0Ready?: (frame: CaveFrame | null) => void): void {
    this.loadFrame(0).then((frame0) => {
      if (!this.alive) return;
      onFrame0Ready?.(frame0);

      // Load frames 1..8 at once
      const initialWave: Promise<CaveFrame | null>[] = [];
      for (let i = 1; i <= Math.min(8, this.totalCount - 1); i++) {
        initialWave.push(this.loadFrame(i));
      }

      Promise.allSettled(initialWave).then(() => {
        if (!this.alive) return;
        this.loadNextBatch(9);
      });
    });
  }

  private loadNextBatch(startIndex: number): void {
    if (!this.alive || startIndex >= this.totalCount) return;

    const batch: Promise<CaveFrame | null>[] = [];
    const end = Math.min(startIndex + 4, this.totalCount);
    for (let i = startIndex; i < end; i++) {
      batch.push(this.loadFrame(i));
    }

    Promise.allSettled(batch).then(() => {
      if (!this.alive || end >= this.totalCount) return;
      this.batchTimer = window.setTimeout(() => {
        this.batchTimer = null;
        this.loadNextBatch(end);
      }, 20);
    });
  }

  loadFrame(index: number): Promise<CaveFrame | null> {
    if (index < 0 || index >= this.totalCount) {
      return Promise.resolve(null);
    }

    const slot = this.slots[index];
    if (slot.status === 'ready') {
      return Promise.resolve(slot.frame ?? null);
    }
    if (slot.status === 'failed') {
      return Promise.resolve(null);
    }
    if (slot.status === 'loading' && slot.promise) {
      return slot.promise;
    }

    slot.status = 'loading';
    const colorSrc = CAVE_ASSETS.colorPattern(index);
    const depthSrc = CAVE_ASSETS.depthPattern(index);

    const promise = Promise.all([loadCorsImage(colorSrc), loadCorsImage(depthSrc)])
      .then(([color, depth]) => {
        if (!this.alive) return null;
        const frame: CaveFrame = { index, color, depth };
        slot.status = 'ready';
        slot.frame = frame;
        this.onFrameReadyCallback?.(index);
        return frame;
      })
      .catch((err) => {
        if (this.alive) {
          console.warn(`[Sequence] Frame ${index} failed:`, err);
        }
        slot.status = 'failed';
        return null;
      });

    slot.promise = promise;
    return promise;
  }

  request(index: number): void {
    const clamped = Math.max(0, Math.min(this.totalCount - 1, Math.round(index)));
    const slot = this.slots[clamped];
    if (slot.status === 'idle') {
      void this.loadFrame(clamped);
    }
  }

  getNearest(index: number): CaveFrame | null {
    const target = Math.max(0, Math.min(this.totalCount - 1, Math.round(index)));
    if (this.slots[target]?.status === 'ready') {
      return this.slots[target].frame ?? null;
    }

    for (let offset = 1; offset < this.totalCount; offset++) {
      const left = target - offset;
      if (left >= 0 && this.slots[left]?.status === 'ready') {
        return this.slots[left].frame ?? null;
      }
      const right = target + offset;
      if (right < this.totalCount && this.slots[right]?.status === 'ready') {
        return this.slots[right].frame ?? null;
      }
    }

    return null;
  }

  getStats() {
    let loaded = 0;
    let failed = 0;
    let loading = 0;
    for (const s of this.slots) {
      if (s.status === 'ready') loaded++;
      else if (s.status === 'failed') failed++;
      else if (s.status === 'loading') loading++;
    }
    return { total: this.totalCount, loaded, failed, loading };
  }

  destroy(): void {
    this.alive = false;
    if (this.batchTimer !== null) {
      window.clearTimeout(this.batchTimer);
      this.batchTimer = null;
    }
  }
}
