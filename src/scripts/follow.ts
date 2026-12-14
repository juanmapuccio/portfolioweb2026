// How the hero book catches up with the scroll: an exponential ease, optionally capped in speed.

export interface FollowProfile {
  /** Share of the remaining distance covered per 60 Hz frame. */
  ease: number;
  /** Most progress (0..1) per second; absent means no limit. */
  maxRate?: number;
}

/** A wheel or trackpad already moves in small steps. */
export const FOLLOW_DESKTOP: FollowProfile = { ease: 0.18 };

/** A finger flings: ease more and cap the speed, so a page is never skipped in one swipe. */
export const FOLLOW_TOUCH: FollowProfile = { ease: 0.1, maxRate: 0.4 };

export function follow(current: number, target: number, dtMs: number, { ease, maxRate }: FollowProfile): number {
  let step = (target - current) * (1 - Math.pow(1 - ease, dtMs / 16.7));
  if (maxRate !== undefined) {
    const limit = (maxRate * dtMs) / 1000;
    step = Math.max(-limit, Math.min(limit, step));
  }
  const next = current + step;
  return Math.abs(target - next) < 0.0005 ? target : next;
}
