import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import { screens } from './navigation';
import type { Screen } from './navigation';
import { HomeIndicator, StatusBar } from './ui';
import { project, pushSpring, rubberband, settled, stepSpring, velocityOf } from './spring';
import type { Sample, SpringState } from './spring';

// iOS-style navigation stack (apple-design). Pushes, pops and the edge swipe all drive one value:
// how far the deeper screen has moved right (0 = covering, 375 = gone). The screen below follows
// at 30% and dims. A spring moves that value, so a navigation that starts mid-push, or a finger
// that grabs the screen mid-push, continues from where it is and at the speed it is going.

const order = Object.keys(screens) as Screen[];
const depth = (screen: Screen) => order.indexOf(screen);
const width = 375;
const edgeZone = 20; // a back swipe starts within 20px of the left edge, as on iOS
const slop = 10; // movement before the gesture commits to a direction

type Pair = { under: Screen; over: Screen };
type Layer = { layer: HTMLDivElement | null; dim: HTMLDivElement | null };
type Drag = { id: number; startX: number; startY: number; x0: number; claimed: boolean; samples: Sample[] };

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function ScreenStack({ screen, render, onSwipeBack }: { screen: Screen; render: (name: Screen) => ReactNode; onSwipeBack: (to: Screen) => void }) {
  // The pair is derived while rendering, so the screen being left never unmounts between renders.
  // `retarget` records whether the last navigation reused the pair already moving.
  const [stack, setStack] = useState<{ screen: Screen; pair: Pair | null; retarget: boolean }>({ screen, pair: null, retarget: false });
  let pair = stack.pair;
  if (stack.screen !== screen) {
    const forward = depth(screen) > depth(stack.screen);
    const next = forward ? { under: stack.screen, over: screen } : { under: screen, over: stack.screen };
    const retarget = !!pair && pair.under === next.under && pair.over === next.over;
    if (!retarget) pair = next;
    setStack({ screen, pair, retarget });
  }

  const root = useRef<HTMLDivElement>(null);
  const layers = useRef(new Map<Screen, Layer>());
  const pairRef = useRef<Pair | null>(pair);
  const shown = useRef(screen);
  const motion = useRef({ state: { x: 0, v: 0 } as SpringState, target: 0, frame: 0, last: 0, start: 0, from: 0 });
  const drag = useRef<Drag | null>(null);
  const swipeBack = useRef(onSwipeBack);
  swipeBack.current = onSwipeBack;

  function layer(name: Screen) {
    let entry = layers.current.get(name);
    if (!entry) { entry = { layer: null, dim: null }; layers.current.set(name, entry); }
    return entry;
  }

  // Writes the frame straight to the two layers (no React render per frame).
  function paint(x: number) {
    const current = pairRef.current;
    if (!current) return;
    const over = layer(current.over), under = layer(current.under);
    if (!over.layer || !under.layer) return;
    const progress = Math.min(1, Math.max(0, x / width));
    if (reducedMotion()) {
      // Reduced motion: the same value cross-fades instead of sliding.
      over.layer.style.transform = under.layer.style.transform = '';
      over.layer.style.opacity = String(1 - progress); under.layer.style.opacity = '';
      if (under.dim) under.dim.style.opacity = '0';
      return;
    }
    over.layer.style.opacity = under.layer.style.opacity = '';
    over.layer.style.transform = `translate3d(${x}px, 0, 0)`;
    under.layer.style.transform = `translate3d(${(Math.min(x, width) - width) * 0.3}px, 0, 0)`;
    if (over.dim) over.dim.style.opacity = '0';
    if (under.dim) under.dim.style.opacity = String(0.12 * (1 - progress));
  }

  function finish() {
    const m = motion.current, current = pairRef.current;
    if (!current) return;
    const kept = layer(m.target === 0 ? current.over : current.under);
    if (kept.layer) { kept.layer.style.transform = ''; kept.layer.style.opacity = ''; }
    if (kept.dim) kept.dim.style.opacity = '0';
    pairRef.current = null;
    setStack(value => ({ ...value, pair: null }));
  }

  // Springs toward motion.target from the current position and velocity.
  function run() {
    const m = motion.current;
    cancelAnimationFrame(m.frame);
    m.last = m.start = -1; m.from = m.state.x;
    const tick = (now: number) => {
      // rAF timestamps are frame-start times and can precede the call that started this loop,
      // so the first frame counts as one 60Hz frame and a step is never negative.
      const dt = m.last < 0 ? 1 / 60 : Math.min(0.064, Math.max(0, (now - m.last) / 1000));
      if (m.start < 0) m.start = now;
      m.last = now;
      if (reducedMotion()) {
        const t = Math.min(1, (now - m.start) / 200);
        m.state.x = m.from + (m.target - m.from) * (1 - Math.pow(1 - t, 3)); m.state.v = 0;
        if (t >= 1) { paint(m.target); finish(); return; }
      } else {
        stepSpring(m.state, m.target, pushSpring, dt);
        if (settled(m.state, m.target)) { m.state.x = m.target; m.state.v = 0; paint(m.target); finish(); return; }
      }
      paint(m.state.x);
      m.frame = requestAnimationFrame(tick);
    };
    m.frame = requestAnimationFrame(tick);
  }

  // New pair: place its layers before the browser paints.
  useLayoutEffect(() => { pairRef.current = pair; if (pair) paint(motion.current.state.x); }, [pair]);

  // Navigation: forward pushes the new screen in from the right, back slides the top one out.
  // If the same two screens are already moving, only the target changes.
  useLayoutEffect(() => {
    const previous = shown.current;
    if (previous === screen) return;
    shown.current = screen;
    const m = motion.current;
    const forward = depth(screen) > depth(previous);
    if (!stack.retarget) m.state = { x: forward ? width : 0, v: 0 };
    m.target = forward ? 0 : width;
    paint(m.state.x);
    run();
  }, [screen]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => cancelAnimationFrame(motion.current.frame), []);

  function localPoint(event: { clientX: number; clientY: number }) {
    const box = root.current!.getBoundingClientRect();
    const scale = box.width / width;
    return { x: (event.clientX - box.left) / scale, y: (event.clientY - box.top) / scale };
  }

  // Edge swipe back. Starts as a candidate on pointer-down near the left edge; becomes a drag only
  // once it moves sideways, so taps on the back button still work.
  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (reducedMotion() || drag.current || event.button !== 0 || depth(screen) === 0) return;
    const point = localPoint(event);
    if (point.x > edgeZone) return;
    const current = pairRef.current;
    if (current && current.over !== screen) return; // only the screen you're on can be pulled back
    // A mouse press would otherwise start a text selection that the drag then extends.
    if (event.pointerType === 'mouse') event.preventDefault();
    drag.current = { id: event.pointerId, startX: point.x, startY: point.y, x0: 0, claimed: false, samples: [] };
  }

  useEffect(() => {
    const move = (event: PointerEvent) => {
      const d = drag.current;
      if (!d || event.pointerId !== d.id) return;
      const point = localPoint(event);
      const m = motion.current;
      if (!d.claimed) {
        const dx = point.x - d.startX, dy = point.y - d.startY;
        if (Math.abs(dy) > slop && Math.abs(dy) > Math.abs(dx)) { drag.current = null; return; }
        if (dx < slop || Math.abs(dx) < Math.abs(dy) * 1.2) return;
        d.claimed = true;
        getSelection()?.removeAllRanges();
        cancelAnimationFrame(m.frame);
        // Grab the screen where it is (mid-push included) and follow from there, no jump.
        d.x0 = pairRef.current ? m.state.x : 0; d.startX = point.x;
        m.state = { x: d.x0, v: 0 };
        try { root.current?.setPointerCapture(event.pointerId); } catch { /* pointer already gone */ }
        if (!pairRef.current) {
          const current = shown.current;
          setStack(value => ({ ...value, pair: { under: order[depth(current) - 1], over: current } }));
        }
      }
      const raw = d.x0 + (point.x - d.startX);
      const x = raw < 0 ? rubberband(raw, width) : raw; // pulling left past the edge resists
      m.state.x = x;
      d.samples.push({ x: raw, t: event.timeStamp });
      while (d.samples.length > 2 && event.timeStamp - d.samples[0].t > 150) d.samples.shift();
      paint(x);
    };
    const end = (event: PointerEvent) => {
      const d = drag.current;
      if (!d || event.pointerId !== d.id) return;
      drag.current = null;
      if (!d.claimed) return;
      // The drag ends on pointerup; don't let it also count as a tap on whatever is underneath.
      const swallow = (click: MouseEvent) => { click.stopPropagation(); click.preventDefault(); };
      addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => removeEventListener('click', swallow, { capture: true }), 0);
      const m = motion.current;
      // A sample at release time, so a finger that stopped before lifting reads as stopped.
      const lastRaw = d.samples[d.samples.length - 1]?.x ?? d.x0;
      d.samples.push({ x: lastRaw, t: event.timeStamp });
      const velocity = event.type === 'pointercancel' ? 0 : velocityOf(d.samples);
      // Decide from where the flick is going, then hand its speed to the spring.
      const commit = m.state.x + project(velocity) > width / 2;
      m.target = commit ? width : 0;
      m.state.v = velocity;
      run();
      const current = pairRef.current;
      if (commit && current) swipeBack.current(current.under);
    };
    addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
    return () => { removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const names = pair ? [pair.under, pair.over] : [screen];
  return <div ref={root} className={`screen-stack${pair ? ' is-pushing' : ''}`} onPointerDown={onPointerDown}>
    {names.map(name => <div key={name} className={`screen-layer${pair && name === pair.over ? ' is-over' : ''}`} inert={name !== screen} ref={element => { layer(name).layer = element; }}>
      {render(name)}
      <div className="layer-dim" aria-hidden="true" ref={element => { layer(name).dim = element; }} />
    </div>)}
    {/* Like iOS, the status bar and home indicator stay put while screens move: each screen's
        own copy hides and this one sits above both layers until the motion ends. */}
    {pair ? <div className="push-chrome"><StatusBar /><HomeIndicator /></div> : null}
  </div>;
}
