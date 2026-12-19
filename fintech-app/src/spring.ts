// Apple-style spring and gesture helpers (apple-design skill, from WWDC "Designing Fluid
// Interfaces"). A spring is described the way Apple does: a damping ratio (1 = no overshoot,
// lower = bouncier) and a response in seconds (how quickly it gets there; not a duration).

export type SpringConfig = { damping: number; response: number };

// Screen pushes: critically damped, like UINavigationController. No bounce on a navigation.
export const pushSpring: SpringConfig = { damping: 1, response: 0.35 };

export type SpringState = { x: number; v: number };

// Advances a spring toward `target` by `dt` seconds, in small fixed steps so a slow frame
// never makes it unstable. Mutates and returns the state; velocity is in units per second.
export function stepSpring(state: SpringState, target: number, config: SpringConfig, dt: number) {
  const omega = (2 * Math.PI) / config.response;
  const stiffness = omega * omega;
  const friction = 2 * config.damping * omega;
  const steps = Math.max(1, Math.ceil(dt / (1 / 240)));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    const acceleration = -stiffness * (state.x - target) - friction * state.v;
    state.v += acceleration * h;
    state.x += state.v * h;
  }
  return state;
}

export const settled = (state: SpringState, target: number) => Math.abs(state.x - target) < 0.3 && Math.abs(state.v) < 8;

// Where a flick is going, not where it was let go: Apple's projection for scroll-like
// deceleration (velocity in px/s, rate ≈ 0.998).
export function project(velocity: number, decelerationRate = 0.998) {
  return (velocity / 1000) * decelerationRate / (1 - decelerationRate);
}

// Soft boundary: the further past the edge, the less it follows.
export function rubberband(overshoot: number, dimension: number, constant = 0.55) {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

// Velocity from the last ~100ms of pointer samples, in px/s.
export type Sample = { x: number; t: number };
export function velocityOf(samples: Sample[]) {
  const last = samples[samples.length - 1];
  if (!last) return 0;
  const first = samples.find(sample => last.t - sample.t <= 100) ?? last;
  const dt = last.t - first.t;
  return dt > 0 ? ((last.x - first.x) / dt) * 1000 : 0;
}
