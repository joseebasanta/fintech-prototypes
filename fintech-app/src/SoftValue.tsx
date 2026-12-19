import { useEffect, useRef } from 'react';

// A number that changes (amount, fee, total, rate, received) fades in over 180ms with a hint
// of blur, the same quiet swap the card uses when the jar or token changes. It happens on
// every numpad tap, so it stays short; opening the screen doesn't animate.
export function SoftValue({ text }: { text: string }) {
  const mounted = useRef(false);
  useEffect(() => { mounted.current = true; }, []);
  return <span key={text} className={mounted.current ? 'value-swap' : undefined}>{text}</span>;
}
