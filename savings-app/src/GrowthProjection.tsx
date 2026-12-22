import { useEffect, useId, useRef, useState } from 'react';
import { apy, defaultProjectionYears, projectionYears } from './data';
import { formatCents } from './money';
import { AssetImage } from './ui';
import { useYearSlider } from './useYearSlider';

// Future projection card (Figma 5924:985, after Aave's "Future Projection" sheet): what the whole balance,
// deposits included, becomes at the account's APY if it's left alone for up to 30 years.
// Drag along the curve or use the arrow keys to pick the year (useYearSlider has the drag physics). The grey floor is the money you have and
// the tint above it is the interest, so the curve starts on the floor. The value for the year travels in
// a badge over the handle, and a grey bar drops from the handle to the bottom of the chart; the two rows below add up to it. After a deposit, the curve without it stays
// as a dashed line.

const W = 311, H = 203, TOP = 0.44, BASE = 156.44; // plot size, and where the curve ends and starts (px, from the frame)
const gridYears = [0, 5, 10, 15, 20, 25, 30];
const growth = (years: number) => (1 + apy) ** years;
const valueAt = (cents: number, years: number) => Math.round(cents * growth(years));

// Eases a number to its new value, a beat after the balance starts rolling and done before it settles: the
// projection answers the balance. A new target mid-way continues from the current value. Reduced motion: at once.
const answer = { delay: 100, duration: 700 };
function useTween(target: number) {
  const [value, setValue] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { current.current = target; setValue(target); return; }
    const from = current.current, start = performance.now() + answer.delay;
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / answer.duration)), eased = 1 - (1 - t) ** 3;
      current.current = from + (target - from) * eased;
      setValue(current.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return value;
}

const x = (years: number) => (years / projectionYears) * W;
// Height of a multiple of today's balance: 1 sits on the floor, 30 years of growth reaches the top.
const y = (multiple: number) => BASE - (BASE - TOP) * (multiple - 1) / (growth(projectionYears) - 1);
const trace = (share = 1) => `M${Array.from({ length: 61 }, (_, i) => { const year = (i / 60) * projectionYears; return `${x(year).toFixed(1)},${y(share * growth(year)).toFixed(2)}`; }).join('L')}`;
const line = trace(), area = `${line}L${W},${BASE}L0,${BASE}Z`;

const BAR = 14; // width of the bar under the handle

type Props = { balanceCents: number; beforeDeposit: number | null };

export default function GrowthProjection({ balanceCents, beforeDeposit }: Props) {
  const handle = useRef<SVGGElement>(null), bar = useRef<SVGRectElement>(null), badge = useRef<HTMLParagraphElement>(null);

  // Handle, bar and badge are all placed from this one position, on every frame and without a React render.
  const paint = (at: number) => {
    const px = x(at), py = y(growth(at));
    handle.current!.setAttribute('transform', `translate(${px.toFixed(2)} ${py.toFixed(2)})`);
    // The bar stays inside the plot when the handle is pulled past the last year.
    const inside = Math.min(projectionYears, at), top = y(growth(inside));
    bar.current!.setAttribute('x', (x(inside) - BAR / 2).toFixed(2));
    bar.current!.setAttribute('y', top.toFixed(2));
    bar.current!.setAttribute('height', (H - top).toFixed(2));
    // The badge sits 6px above the handle, centred on it. Further right the caption keeps it from rising, so it
    // trails at half the handle's speed and the handle passes beside it: it never turns back or covers either one.
    // In a translate, % is the badge's own width, so any amount fits without measuring it.
    badge.current!.style.transform = `translate(max(-8px, min(${px.toFixed(2)}px - 50%, ${(129 + px / 2).toFixed(2)}px - 100%)), calc(${Math.max(py - 20, 24).toFixed(2)}px - 100%))`;
  };
  const { years, motion, handlers } = useYearSlider({ min: 1, max: projectionYears, initial: defaultProjectionYears, pxPerYear: W / projectionYears, paint });
  const titleId = useId(), fillId = useId(), strokeId = useId(), barId = useId(), clipId = useId();

  const shown = useTween(balanceCents);
  // The curve is the same for any balance, so a deposit shows as the dashed curve dropping away from it. The next
  // deposit moves that same line to its new place.
  const share = useTween(beforeDeposit === null ? 1 : beforeDeposit / balanceCents);
  const before = beforeDeposit === null ? null : trace(share);

  const projected = valueAt(balanceCents, years);
  const yearLabel = `${years} ${years === 1 ? 'year' : 'years'}`;

  return <section className="projection" aria-labelledby={titleId} data-node-id="5924:985">
    <h2 id={titleId} className="projection-title">Future projection</h2>
    <p className="projection-caption">Estimated value in {yearLabel}</p>
    <div className="projection-plot">
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="projection-chart" tabIndex={0} role="slider"
        aria-label="Projection year" aria-valuemin={1} aria-valuemax={projectionYears} aria-valuenow={years}
        aria-valuetext={`${yearLabel}: ${formatCents(projected)}`} data-motion={motion} {...handlers}>
        <defs>
          <linearGradient id={fillId} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#2b303b" stopOpacity=".06" /><stop offset="1" stopColor="#2b303b" stopOpacity=".2" /></linearGradient>
          <linearGradient id={strokeId} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#858992" /><stop offset=".45" stopColor="#171a21" /><stop offset="1" stopColor="#060709" /></linearGradient>
          <linearGradient id={barId} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b303b" stopOpacity=".08" /><stop offset="1" stopColor="#2b303b" stopOpacity=".22" /></linearGradient>
          <clipPath id={clipId}><rect width={W} height={H} /></clipPath>
        </defs>
        <rect className="projection-floor" x="0" y={BASE + 1} width={W} height={H - BASE - 1} />
        <path d={area} fill={`url(#${fillId})`} />
        <g className="projection-grid">{gridYears.map(year => <line key={year} x1={x(year)} x2={x(year)} y1={0} y2={H} />)}</g>
        <g clipPath={`url(#${clipId})`}><rect ref={bar} width={BAR} fill={`url(#${barId})`} /></g>
        {before ? <path className="projection-before" d={before} clipPath={`url(#${clipId})`} /> : null}
        <path className="projection-line" d={line} stroke={`url(#${strokeId})`} />
        <g ref={handle} className="projection-handle">
          <circle className="projection-reach" r="22" />
          <g className="projection-grip">
            <circle r="12.5" />
            <path d="M-2 -3.5 L-6 0 L-2 3.5 Z M2 -3.5 L6 0 L2 3.5 Z" />
          </g>
        </g>
      </svg>
      {/* Plain text: rolling digits inside a moving badge drift. After a deposit it counts up with the curve. */}
      <p ref={badge} className="projection-badge">{formatCents(valueAt(Math.round(shown), years))}</p>
    </div>
    <div className="projection-axis" aria-hidden="true"><span>Today</span><span>30Y</span></div>
    {/* The rows repeat what the balance and the badge already show moving, so they change without rolling. Plain text: animated
        digits here restart at every year of a drag, which costs frames on a phone. */}
    <dl className="projection-rows">
      <div className="projection-row">
        <dt><AssetImage name="balance" width={20} /><span>Current balance</span></dt>
        <dd>{formatCents(balanceCents)}</dd>
      </div>
      <div className="projection-row">
        <dt><AssetImage name="interest" width={20} /><span>Interest earned<small>Rate at {(apy * 100).toFixed(2)}%</small></span></dt>
        <dd>+ {formatCents(projected - balanceCents)}</dd>
      </div>
    </dl>
  </section>;
}
