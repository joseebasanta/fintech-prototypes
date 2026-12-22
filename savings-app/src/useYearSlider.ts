import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';

// Drag physics for the projection's handle. While a finger holds it, the handle is the finger; on release a
// spring takes over at the finger's speed, and can be caught again at any moment. Positions are in years, with
// decimals. Every frame goes straight to `paint`, so React only renders when the whole year changes.

const REACH = 22;          // px from the handle's centre that still grab it, a 44px target; a press further away brings it over
const EDGE = 8;            // px the handle can stretch past the first and last year, always resisting more
const FLICK = 300;         // px/s: slower than this, letting go picks the year under the handle
const THROW = .15;         // s of extra travel for the speed above that
const SETTLE = { response: .35, damping: .8 };  // after a flick: a touch of bounce, because it was thrown
const GLIDE = { response: .35, damping: 1 };    // everything else: no bounce

type Options = { min: number; max: number; initial: number; pxPerYear: number; paint: (position: number) => void };
export type SliderMotion = 'held' | 'thrown' | 'idle';

export function useYearSlider({ min, max, initial, pxPerYear, paint }: Options) {
  const [years, setYears] = useState(initial);
  const [motion, setMotion] = useState<SliderMotion>('idle');
  const s = useRef({ position: initial, velocity: 0, year: initial, target: initial, frame: 0, pointer: -1, finger: 0, offset: 0, catchUp: false, left: 0, scale: 1, trail: [] as { time: number; at: number }[] }).current;

  const clamp = (year: number) => Math.min(max, Math.max(min, year));
  // Past either end the handle follows less and less, up to EDGE.
  const resist = (year: number) => {
    const over = (year - clamp(year)) * pxPerYear;
    return clamp(year) + Math.sign(over) * EDGE * (1 - Math.exp(-Math.abs(over) * .4 / EDGE)) / pxPerYear;
  };
  const show = (year: number) => { if (year !== s.year) { s.year = year; setYears(year); } };
  const move = (position: number) => { s.position = position; paint(position); };
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The first position is drawn before the screen is; after that only `move` draws.
  useLayoutEffect(() => { paint(s.position); return () => cancelAnimationFrame(s.frame); }, []);

  const animate = (step: (seconds: number) => boolean) => {
    cancelAnimationFrame(s.frame);
    let last = performance.now();
    const tick = (now: number) => {
      const seconds = Math.min(.064, Math.max(0, (now - last) / 1000));
      last = now;
      if (step(seconds)) s.frame = requestAnimationFrame(tick);
    };
    s.frame = requestAnimationFrame(tick);
  };

  // Springs from wherever the handle is, at the speed it has, so a new target never makes it jump.
  const springTo = (target: number, { response, damping }: typeof GLIDE, onFrame?: () => void) => {
    s.target = target;
    const finish = () => { s.velocity = 0; move(target); show(target); setMotion('idle'); };
    if (still()) { cancelAnimationFrame(s.frame); finish(); return; }
    const omega = 2 * Math.PI / response;
    animate(seconds => {
      const steps = Math.max(1, Math.ceil(seconds * 240)), dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        s.velocity += (omega ** 2 * (target - s.position) - 2 * damping * omega * s.velocity) * dt;
        if ((s.position > max && s.velocity > 0) || (s.position < min && s.velocity < 0)) s.velocity *= Math.exp(-120 * dt); // the ends cushion a throw
        s.position += s.velocity * dt;
      }
      if (Math.abs(target - s.position) * pxPerYear < .1 && Math.abs(s.velocity) * pxPerYear < 5) { finish(); return false; }
      move(s.position);
      onFrame?.();
      return true;
    });
  };

  const under = (event: PointerEvent) => (event.clientX - s.left) / s.scale / pxPerYear;
  const follow = () => { move(resist(s.finger + s.offset)); };

  const onPointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (s.pointer !== -1 || event.button !== 0) return; // a second finger doesn't take over
    event.currentTarget.setPointerCapture(event.pointerId);
    cancelAnimationFrame(s.frame);
    const box = event.currentTarget.getBoundingClientRect(); // measured once: the chart doesn't move during a drag
    s.pointer = event.pointerId; s.left = box.left; s.scale = box.width / event.currentTarget.width.baseVal.value;
    s.velocity = 0; s.finger = under(event); s.trail = [{ time: event.timeStamp, at: s.finger }];
    s.offset = s.position - s.finger; // held where it was grabbed, so it doesn't hop to the finger's centre
    s.catchUp = Math.abs(s.offset) * pxPerYear > REACH;
    setMotion('held');
    if (!s.catchUp) { show(clamp(Math.round(s.position))); return; }
    show(clamp(Math.round(s.finger)));
    if (still()) { s.offset = 0; follow(); return; }
    animate(seconds => { // pressed elsewhere on the chart: the handle comes to the finger, then sticks to it
      s.offset *= Math.exp(-seconds / .04);
      if (Math.abs(s.offset) * pxPerYear < .2) s.offset = 0;
      follow();
      return s.offset !== 0;
    });
  };

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (event.pointerId !== s.pointer) return;
    s.finger = under(event);
    s.trail = [...s.trail.filter(point => event.timeStamp - point.time < 80), { time: event.timeStamp, at: s.finger }];
    follow();
    show(clamp(Math.round(s.finger + (s.catchUp ? 0 : s.offset))));
  };

  const release = (event: PointerEvent<SVGSVGElement>, cancelled: boolean) => {
    if (event.pointerId !== s.pointer) return;
    s.pointer = -1;
    const recent = s.trail.filter(point => event.timeStamp - point.time < 80), first = recent[0], last = recent[recent.length - 1];
    const speed = !cancelled && first && event.timeStamp > first.time ? (last.at - first.at) / (event.timeStamp - first.time) * 1000 : 0;
    const flick = Math.max(0, Math.abs(speed) * pxPerYear - FLICK), thrown = flick > 0 && !still();
    const from = s.year, rest = s.finger + (s.catchUp ? 0 : s.offset);
    const target = clamp(Math.round(rest + (thrown ? Math.sign(speed) * flick * THROW / pxPerYear : 0)));
    s.velocity = s.position === clamp(s.position) ? speed : 0;
    setMotion('thrown');
    // The number counts the years the handle passes, but not the bounce past the last one.
    springTo(target, thrown ? SETTLE : GLIDE, () => show(Math.min(Math.max(from, target), Math.max(Math.min(from, target), Math.round(s.position)))));
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const moves: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5, Home: -max, End: max };
    if (!(event.key in moves)) return;
    event.preventDefault();
    if (s.pointer !== -1) return;
    const target = clamp(s.target + moves[event.key]);
    show(target);
    setMotion('idle');
    springTo(target, GLIDE);
  };

  return { years, motion, handlers: { onPointerDown, onPointerMove, onKeyDown,
    onPointerUp: (event: PointerEvent<SVGSVGElement>) => release(event, false),
    onPointerCancel: (event: PointerEvent<SVGSVGElement>) => release(event, true) } };
}
