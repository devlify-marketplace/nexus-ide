/**
 * @nexus/renderer — Animation Service
 *
 * Manages keyframe animations with easing curves for panels,
 * sidebars, editor transitions, AI panel reveals, and notifications.
 */

export type EasingCurve = 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'bounce' | 'spring';
export type AnimationTarget = 'editor' | 'sidebar' | 'terminal' | 'ai_panel' | 'notification' | 'plugin';
export type AnimationProperty = 'opacity' | 'x' | 'y' | 'scale' | 'blur' | 'height';

export interface Keyframe {
  time: number;  // 0.0 → 1.0
  value: number;
}

export interface Animation {
  id: string;
  target: AnimationTarget;
  property: AnimationProperty;
  keyframes: Keyframe[];
  easing: EasingCurve;
  durationMs: number;
  looping: boolean;
}

export interface AnimationState {
  id: string;
  elapsedMs: number;
  currentValue: number;
  active: boolean;
}

export class AnimationService {
  private _animations = new Map<string, Animation>();
  private _states     = new Map<string, AnimationState>();
  private _idCounter  = 0;

  /** Register and start an animation */
  schedule(anim: Omit<Animation, 'id'>): string {
    const id = `anim-${++this._idCounter}`;
    const full: Animation = { ...anim, id };
    this._animations.set(id, full);
    this._states.set(id, { id, elapsedMs: 0, currentValue: anim.keyframes[0]?.value ?? 0, active: true });
    return id;
  }

  /** Cancel an animation by ID */
  cancel(id: string): boolean {
    const state = this._states.get(id);
    if (!state) return false;
    state.active = false;
    return true;
  }

  isActive(id: string): boolean {
    return this._states.get(id)?.active ?? false;
  }

  /** Advance all active animations by deltaMs and return updated states */
  tick(deltaMs: number): AnimationState[] {
    const updated: AnimationState[] = [];

    for (const [id, state] of this._states) {
      if (!state.active) continue;
      const anim = this._animations.get(id)!;

      state.elapsedMs += deltaMs;
      const progress = Math.min(state.elapsedMs / anim.durationMs, 1.0);

      state.currentValue = this._evaluate(anim, progress);

      if (progress >= 1.0) {
        if (anim.looping) {
          state.elapsedMs = 0;
        } else {
          state.active = false;
        }
      }

      updated.push({ ...state });
    }

    return updated;
  }

  /** Evaluate the animation value at a normalized progress t ∈ [0,1] */
  evaluate(id: string, progressMs: number): number {
    const anim = this._animations.get(id);
    if (!anim) return 0;
    const t = Math.min(progressMs / anim.durationMs, 1.0);
    return this._evaluate(anim, t);
  }

  private _evaluate(anim: Animation, t: number): number {
    const easedT = this._applyEasing(anim.easing, t);

    // Interpolate across keyframes
    const kfs = anim.keyframes;
    if (kfs.length === 0) return 0;
    if (kfs.length === 1) return kfs[0].value;

    for (let i = 0; i < kfs.length - 1; i++) {
      if (t >= kfs[i].time && t <= kfs[i + 1].time) {
        const range = kfs[i + 1].time - kfs[i].time;
        const localT = range > 0 ? (t - kfs[i].time) / range : 0;
        return kfs[i].value + (kfs[i + 1].value - kfs[i].value) * localT;
      }
    }

    return kfs[kfs.length - 1].value;
  }

  private _applyEasing(curve: EasingCurve, t: number): number {
    switch (curve) {
      case 'linear':       return t;
      case 'ease-in':      return t * t;
      case 'ease-out':     return 1 - (1 - t) * (1 - t);
      case 'ease-in-out':  return t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
      case 'bounce':       return t < 0.5
        ? 8 * t * t * t * t
        : 1 - 8 * (1 - t) * (1 - t) * (1 - t) * (1 - t);
      case 'spring': {
        // Damped spring approximation
        const s = Math.sin(t * Math.PI * 2.5);
        return 1 - (1 - t) * (1 + s * 0.5);
      }
      default: return t;
    }
  }
}
