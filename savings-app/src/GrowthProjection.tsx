import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { apy, defaultProjectionYears, projectionYearChips, projectionYears } from './data';
import { formatAmount, formatCents } from './money';
import { RollingMoney } from './RollingNumber';

// Future projection under the balance (built from Aave's "Future Projection" sheet on Mobbin): what the
// whole balance, deposits included, becomes at the account's APY if it's left alone for up to 30 years.
// Drag along the curve, tap a year chip or use the arrow keys to pick the year. The grey floor is the
// money you have, the tint above it is the interest. The value for the year travels in a badge over the
// handle, so the balance stays the screen's only big number; the two rows below add up to it.
// After a deposit, the curve without it stays as a dashed line.

const W = 311, H = 203, TOP = 52; // chart drawing area in px (fixed: the screen is always 375 wide); TOP leaves room for the badge
const gridYears = [0, 5, 10, 15, 20, 25, 30];
const valueAt = (cents: number, years: number) => Math.round(cents * (1 + apy) ** years);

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
const yAt = (cents: number, ceiling: number) => TOP + (H - TOP) * (1 - cents / ceiling);
function curve(cents: number, ceiling: number) {
  const y = (v: number) => yAt(v, ceiling);
  const points = Array.from({ length: 61 }, (_, i) => { const t = (i / 60) * projectionYears; return `${x(t).toFixed(1)},${y(cents * (1 + apy) ** t).toFixed(1)}`; });
  return { line: `M${points.join('L')}`, area: `M0,${y(cents)}L${points.join('L')}L${W},${y(cents)}Z`, floor: y(cents) };
}

type Props = { balanceCents: number; lastDeposit: { cents: number; before: number } | null };

export default function GrowthProjection({ balanceCents, lastDeposit }: Props) {
  const [years, setYears] = useState(defaultProjectionYears);
  const [dragging, setDragging] = useState(false); // while held, pointer moves pick the year
  const titleId = useId(), fillId = useId(), strokeId = useId();

  // The curve always ends in the top corner. After a deposit the scale follows the new total, so the
  // dashed curve drops away from the line and the gap between them is what the deposit adds.
  const shown = useTween(balanceCents);
  const ceiling = shown * (1 + apy) ** projectionYears;
  const now = curve(shown, ceiling);
  const before = lastDeposit ? curve(lastDeposit.before, ceiling) : null;

  const projected = valueAt(balanceCents, years);
  // The handle glides to a tapped year and sticks to the finger while dragging.
  const glide = useTween(years, dragging ? 0 : 450), at = dragging ? years : glide;
  const px = x(at), py = yAt(shown * (1 + apy) ** at, ceiling);
  // The badge is centred on the handle but stays inside the chart. In a translate, % is the badge's own
  // width, so any amount fits without measuring it.
  const badgeShift = `clamp(${-px}px, -50%, ${W - px}px - 100%)`;

  const pick = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const t = Math.round(((event.clientX - box.left) / box.width) * projectionYears);
    setYears(Math.min(projectionYears, Math.max(1, t)));
  };
  const onKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    const moves: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5, Home: -projectionYears, End: projectionYears };
    if (!(event.key in moves)) return;
    event.preventDefault();
    setYears(value => Math.min(projectionYears, Math.max(1, value + moves[event.key])));
  };
  const yearLabel = `${years} ${years === 1 ? 'year' : 'years'}`;

  return <section className="projection" aria-labelledby={titleId}>
    <div className="projection-card">
      <h2 id={titleId} className="projection-title">Future projection</h2>
      <p className="projection-caption">Estimated value in {yearLabel}</p>
      <div className="projection-plot">
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="projection-chart" tabIndex={0} role="slider"
          aria-label="Projection year" aria-valuemin={1} aria-valuemax={projectionYears} aria-valuenow={years}
          aria-valuetext={`${yearLabel}: ${formatCents(projected)}`} onKeyDown={onKeyDown}
          onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); setDragging(true); pick(event); }}
          onPointerMove={event => { if (dragging) pick(event); }}
          onPointerUp={() => setDragging(false)} onPointerCancel={() => setDragging(false)}>
          <defs>
            <linearGradient id={fillId} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#2b303b" stopOpacity=".06" /><stop offset="1" stopColor="#2b303b" stopOpacity=".2" /></linearGradient>
            <linearGradient id={strokeId} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#858992" /><stop offset=".45" stopColor="#171a21" /><stop offset="1" stopColor="#060709" /></linearGradient>
          </defs>
          <rect className="projection-floor" x="0" y={now.floor + 1} width={W} height={H - now.floor - 1} />
          <path d={now.area} fill={`url(#${fillId})`} />
          <g className="projection-grid">{gridYears.map(year => <line key={year} x1={x(year)} x2={x(year)} y1={TOP} y2={H} />)}</g>
          {before ? <path className="projection-before" d={before.line} /> : null}
          <path className="projection-line" d={now.line} stroke={`url(#${strokeId})`} />
          <g className="projection-handle" transform={`translate(${px} ${py})`}>
            <circle r="12.5" />
            <path d="M-2 -3.5 L-6 0 L-2 3.5 Z M2 -3.5 L6 0 L2 3.5 Z" />
          </g>
        </svg>
        {/* The value rolls after a tap or a deposit, and follows the finger at once while dragging. */}
        <p className="projection-badge" style={{ left: px, top: py - 20, transform: `translate(${badgeShift}, -100%)` }}><RollingMoney cents={projected} typed={dragging} /></p>
      </div>
      <div className="projection-axis" aria-hidden="true"><span>Today</span><span>30Y</span></div>
      <dl className="projection-rows">
        <div className="projection-row">
          <dt>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#2b303b" /><path d="M12.6 7.4c-.3-.9-1.3-1.5-2.6-1.5-1.5 0-2.6.8-2.6 2 0 2.8 5.3 1.4 5.3 4.2 0 1.2-1.2 2-2.7 2-1.4 0-2.5-.6-2.8-1.600M10 4.5v11" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" /></svg>
            <span>Current balance<small>{lastDeposit ? `Includes the ${formatAmount(lastDeposit.cents)} you just added` : 'What you have today'}</small></span>
          </dt>
          <dd><RollingMoney cents={balanceCents} /></dd>
        </div>
        <div className="projection-row">
          <dt>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#1fc16b" /><path d="M10 4.5c.6 3.3 2.2 4.9 5.5 5.5-3.3.6-4.9 2.2-5.5 5.5-.6-3.3-2.2-4.9-5.5-5.5 3.3-.6 4.9-2.2 5.5-5.500Z" fill="white" /></svg>
            <span>Interest earned<small>If the rate stays at {(apy * 100).toFixed(2)}%</small></span>
          </dt>
          <dd>+<RollingMoney cents={projected - balanceCents} typed={dragging} /></dd>
        </div>
      </dl>
    </div>

    <div className="projection-chips" role="radiogroup" aria-label="Projection year">
      {projectionYearChips.map(chip => <button key={chip} type="button" role="radio" aria-checked={years === chip}
        className="projection-chip" onClick={() => setYears(chip)}>{chip}Y</button>)}
    </div>
  </section>;
}
