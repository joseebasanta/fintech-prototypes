import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { apy, defaultProjectionYears, projectionYears } from './data';
import { formatCents } from './money';
import { RollingMoney } from './RollingNumber';
import { AssetImage } from './ui';

// Future projection card (Figma 5924:985, after Aave's "Future Projection" sheet): what the whole balance,
// deposits included, becomes at the account's APY if it's left alone for up to 30 years.
// Drag along the curve or use the arrow keys to pick the year. The grey floor is the money you have and
// the tint above it is the interest, so the curve starts on the floor. The value for the year travels in
// a badge over the handle, and a grey bar drops from the handle to the bottom of the chart; the two rows below add up to it. After a deposit, the curve without it stays
// as a dashed line.

const W = 311, H = 203, TOP = 0.44, BASE = 156.44; // plot size, and where the curve ends and starts (px, from the frame)
const gridYears = [0, 5, 10, 15, 20, 25, 30];
const growth = (years: number) => (1 + apy) ** years;
const valueAt = (cents: number, years: number) => Math.round(cents * growth(years));

// Eases a number to its new value over ~0.9s (the same ease-out the toast and sheet use), so the
// curve grows instead of jumping. Reduced motion: it changes at once.
function useTween(target: number, duration = 900) {
  const [value, setValue] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    if (!duration || matchMedia('(prefers-reduced-motion: reduce)').matches) { current.current = target; setValue(target); return; }
    const from = current.current, start = performance.now();
    let frame = 0;
    const step = (now: number) => { // a frame's time can be just before start, hence the max
      const t = Math.min(1, Math.max(0, (now - start) / duration)), eased = 1 - (1 - t) ** 3;
      current.current = from + (target - from) * eased;
      setValue(current.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return value;
}

const x = (years: number) => (years / projectionYears) * W;
// Height of a multiple of today's balance: 1 sits on the floor, 30 years of growth reaches the top.
const y = (multiple: number) => BASE - (BASE - TOP) * (multiple - 1) / (growth(projectionYears) - 1);
const trace = (share = 1) => `M${Array.from({ length: 61 }, (_, i) => { const year = (i / 60) * projectionYears; return `${x(year).toFixed(1)},${y(share * growth(year)).toFixed(2)}`; }).join('L')}`;
const line = trace(), area = `${line}L${W},${BASE}L0,${BASE}Z`;

const clampYear = (year: number) => Math.min(projectionYears, Math.max(1, year));
const BAR = 14; // width of the bar under the handle

type Props = { balanceCents: number; lastDeposit: { cents: number; before: number } | null };

export default function GrowthProjection({ balanceCents, lastDeposit }: Props) {
  const [years, setYears] = useState(defaultProjectionYears);
  const [held, setHeld] = useState<number | null>(null); // where the finger holds the handle, in years with decimals
  const grab = useRef(0); // distance from the finger to the handle's centre, so grabbing it off-centre doesn't move it
  const dragging = held !== null;
  const titleId = useId(), fillId = useId(), strokeId = useId(), barId = useId(), clipId = useId();

  // The curve is the same for any balance, so a deposit shows as the dashed curve dropping away from it.
  const shown = useTween(balanceCents);
  const before = lastDeposit ? trace(lastDeposit.before / shown) : null;

  const projected = valueAt(balanceCents, years);
  // The handle sticks to the finger while dragging, then settles on the nearest year; the keys glide it there too.
  const glide = useTween(held ?? years, dragging ? 0 : 450), at = held ?? glide;
  const px = x(at), py = y(growth(at));
  // The badge sits 6px above the handle, centred on it. Further right the caption keeps it from rising, so it
  // trails at half the handle's speed and the handle passes beside it: it never turns back or covers either one.
  // In a translate, % is the badge's own width, so any amount fits without measuring it.
  const badgeBottom = Math.max(py - 20, 24), badgeRight = 129 + px / 2;
  const badgeShift = `max(${-px - 8}px, min(-50%, ${badgeRight - px}px - 100%))`;

  const yearUnder = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return ((event.clientX - box.left) / box.width) * projectionYears;
  };
  const hold = (year: number) => { setHeld(clampYear(year)); setYears(clampYear(Math.round(year))); };
  const release = () => setHeld(null);
  const onKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    const moves: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5, Home: -projectionYears, End: projectionYears };
    if (!(event.key in moves)) return;
    event.preventDefault();
    setYears(value => clampYear(value + moves[event.key]));
  };
  const yearLabel = `${years} ${years === 1 ? 'year' : 'years'}`;

  return <section className="projection" aria-labelledby={titleId} data-node-id="5924:985">
    <h2 id={titleId} className="projection-title">Future projection</h2>
    <p className="projection-caption">Estimated value in {yearLabel}</p>
    <div className="projection-plot">
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="projection-chart" tabIndex={0} role="slider"
        aria-label="Projection year" aria-valuemin={1} aria-valuemax={projectionYears} aria-valuenow={years}
        aria-valuetext={`${yearLabel}: ${formatCents(projected)}`} onKeyDown={onKeyDown}
        onPointerDown={event => {
          event.currentTarget.setPointerCapture(event.pointerId);
          const offset = at - yearUnder(event);
          grab.current = Math.abs(x(offset)) < 22 ? offset : 0;
          hold(yearUnder(event) + grab.current);
        }}
        onPointerMove={event => { if (dragging) hold(yearUnder(event) + grab.current); }}
        onPointerUp={release} onPointerCancel={release}>
        <defs>
          <linearGradient id={fillId} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#2b303b" stopOpacity=".06" /><stop offset="1" stopColor="#2b303b" stopOpacity=".2" /></linearGradient>
          <linearGradient id={strokeId} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#858992" /><stop offset=".45" stopColor="#171a21" /><stop offset="1" stopColor="#060709" /></linearGradient>
          <linearGradient id={barId} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b303b" stopOpacity=".08" /><stop offset="1" stopColor="#2b303b" stopOpacity=".22" /></linearGradient>
          <clipPath id={clipId}><rect width={W} height={H} /></clipPath>
        </defs>
        <rect className="projection-floor" x="0" y={BASE + 1} width={W} height={H - BASE - 1} />
        <path d={area} fill={`url(#${fillId})`} />
        <g className="projection-grid">{gridYears.map(year => <line key={year} x1={x(year)} x2={x(year)} y1={0} y2={H} />)}</g>
        <rect x={px - BAR / 2} y={py} width={BAR} height={H - py} fill={`url(#${barId})`} clipPath={`url(#${clipId})`} />
        {before ? <path className="projection-before" d={before} clipPath={`url(#${clipId})`} /> : null}
        <path className="projection-line" d={line} stroke={`url(#${strokeId})`} />
        <g className="projection-handle" transform={`translate(${px} ${py})`}>
          <circle r="12.5" />
          <path d="M-2 -3.5 L-6 0 L-2 3.5 Z M2 -3.5 L6 0 L2 3.5 Z" />
        </g>
      </svg>
      {/* Plain text: rolling digits inside a moving badge drift. After a deposit it counts up with the curve. */}
      <p className="projection-badge" style={{ left: px, top: badgeBottom, transform: `translate(${badgeShift}, -100%)` }}>{formatCents(valueAt(Math.round(shown), years))}</p>
    </div>
    <div className="projection-axis" aria-hidden="true"><span>Today</span><span>30Y</span></div>
    <dl className="projection-rows">
      <div className="projection-row">
        <dt><AssetImage name="balance" width={20} /><span>Current balance</span></dt>
        <dd><RollingMoney cents={balanceCents} /></dd>
      </div>
      <div className="projection-row">
        <dt><AssetImage name="interest" width={20} /><span>Interest earned<small>Rate at {(apy * 100).toFixed(2)}%</small></span></dt>
        <dd>+ <RollingMoney cents={projected - balanceCents} typed={dragging} /></dd>
      </div>
    </dl>
  </section>;
}
