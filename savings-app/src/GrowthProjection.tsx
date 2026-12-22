import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { apy, defaultProjectionYears, projectionYearChips, projectionYears } from './data';
import { formatAmount, formatCents } from './money';
import { RollingMoney } from './RollingNumber';

// Growth projection under the balance (pattern from Aave's "Estimated value" screen on Mobbin):
// what the balance becomes at the account's APY if it's left alone, from today to 30 years.
// Drag along the curve, tap a year chip or use the arrow keys to pick the year; the line at the top
// of the card reads the value for it. After a deposit
// the curve rises from where it was (kept as a dashed line) and a tag shows what that deposit adds.

const W = 311, H = 292, TOP = 20; // chart drawing area in px (fixed: the screen is always 375 wide)
const valueAt = (cents: number, years: number) => Math.round(cents * (1 + apy) ** years);

// Round ceiling for the vertical scale: each step splits into quarters of plain amounts (1200 → 300, 600, 900).
function niceCeil(cents: number) {
  const dollars = cents / 100, power = 10 ** Math.floor(Math.log10(dollars));
  const step = [1, 1.2, 1.6, 2, 2.4, 3.2, 4, 6, 8, 10].find(s => s * power >= dollars) ?? 10;
  return step * power * 100;
}

// Eases a number to its new value over ~0.9s (the same ease-out the toast and sheet use), so the
// curve grows instead of jumping. Reduced motion: it changes at once.
function useTween(target: number, duration = 900) {
  const [value, setValue] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { current.current = target; setValue(target); return; }
    const from = current.current, start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration), eased = 1 - (1 - t) ** 3;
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
function curve(cents: number, ceiling: number) {
  const y = (v: number) => TOP + (H - TOP) * (1 - v / ceiling);
  const points = Array.from({ length: 61 }, (_, i) => { const t = (i / 60) * projectionYears; return `${x(t).toFixed(1)},${y(cents * (1 + apy) ** t).toFixed(1)}`; });
  return { line: `M${points.join('L')}`, area: `M0,${H}L${points.join('L')}L${W},${H}Z`, y };
}

type Props = { balanceCents: number; lastDeposit: { cents: number; before: number } | null };

export default function GrowthProjection({ balanceCents, lastDeposit }: Props) {
  const [years, setYears] = useState(defaultProjectionYears);
  const [dragging, setDragging] = useState(false); // while held, pointer moves pick the year
  const fillId = useId(), strokeId = useId();

  const ceiling = useTween(niceCeil(valueAt(balanceCents, projectionYears) * 1.08));
  const shown = useTween(balanceCents);
  const now = curve(shown, ceiling);
  const before = lastDeposit ? curve(lastDeposit.before, ceiling) : null;

  const projected = valueAt(balanceCents, years);
  const depositAdds = lastDeposit ? valueAt(lastDeposit.cents, years) : 0;
  const px = x(years), py = now.y(shown * (1 + apy) ** years);
  const grid = [0.25, 0.5, 0.75].map(f => ({ label: formatAmount(Math.round(ceiling * f / 100) * 100), y: now.y(ceiling * f) }));
  // The deposit tag is centred on the handle, but starts after the price labels (about 6.6px a character) and
  // ends inside the chart. In a translate, % is the tag's own width, so any amount fits without measuring it.
  const labels = Math.max(...grid.map(line => line.label.length)) * 6.6 + 8;
  const tagShift = `min(${W - px}px - 100%, max(${labels - px}px, -50%))`;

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

  return <section className="projection" aria-label="Growth projection">
    <div className="projection-card">
      {/* The value rolls after a tap or a deposit, and follows the finger at once while dragging. */}
      <p className="projection-value"><span>In {yearLabel}</span> <strong><RollingMoney cents={projected} typed={dragging} /></strong></p>
      <div className="projection-plot">
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="projection-chart" tabIndex={0} role="slider"
          aria-label="Projection year" aria-valuemin={1} aria-valuemax={projectionYears} aria-valuenow={years}
          aria-valuetext={`${yearLabel}: ${formatCents(projected)}`} onKeyDown={onKeyDown}
          onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); setDragging(true); pick(event); }}
          onPointerMove={event => { if (dragging) pick(event); }}
          onPointerUp={() => setDragging(false)} onPointerCancel={() => setDragging(false)}>
          <defs>
            <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b303b" stopOpacity=".16" /><stop offset="1" stopColor="#2b303b" stopOpacity="0" /></linearGradient>
            <linearGradient id={strokeId} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#858992" /><stop offset=".45" stopColor="#171a21" /><stop offset="1" stopColor="#060709" /></linearGradient>
          </defs>
          {grid.map(line => <g key={line.y} className="projection-grid">
            <line x1="0" x2={W} y1={line.y} y2={line.y} />
            <text x="0" y={line.y - 6}>{line.label}</text>
          </g>)}
          <path d={now.area} fill={`url(#${fillId})`} />
          {before ? <path className="projection-before" d={before.line} /> : null}
          <path className="projection-line" d={now.line} stroke={`url(#${strokeId})`} />
          <g className="projection-handle" transform={`translate(${px} ${py})`}>
            <circle r="13" />
            <path d="M-3 -4 L-6.5 0 L-3 4 M3 -4 L6.5 0 L3 4" />
          </g>
        </svg>
        {lastDeposit ? <span className="projection-tag" style={{ left: px, top: py - 20, transform: `translate(${tagShift}, -100%)` }} aria-live="polite">
          +{formatCents(depositAdds)} from your {formatAmount(lastDeposit.cents)}
        </span> : null}
      </div>
      <div className="projection-axis" aria-hidden="true"><span>Today</span><span>10Y</span><span>20Y</span><span>30Y</span></div>
    </div>

    <div className="projection-chips" role="radiogroup" aria-label="Projection year">
      {projectionYearChips.map(chip => <button key={chip} type="button" role="radio" aria-checked={years === chip}
        className="projection-chip" onClick={() => setYears(chip)}>{chip}Y</button>)}
    </div>
  </section>;
}
