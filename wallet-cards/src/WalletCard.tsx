import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import type { Transition } from 'motion/react';
import type { Wallet } from './data';
import { CopyIcon, DotsIcon, TokenStack } from './icons';
import { GlassIcon } from './glass/GlassIcon';
import { place, sizes } from './layout';

// Critically damped (damping = 2√stiffness), so nothing overshoots; fitted to the recording,
// where a card is 95% there after ~170ms. Every moving part shares it, which keeps the
// content locked to its card, and a tap mid-flight turns around from the current velocity.
const spring: Transition = { type: 'spring', stiffness: 730, damping: 54, mass: 1 };
const fade: Transition = { duration: 0.18, ease: 'easeOut' };
const quickFade: Transition = { duration: 0.08, ease: 'easeOut' };

const shown = { opacity: 1, scale: 1, filter: 'blur(0px)' };
// Actions grow with the card on the way in, and only fade on the way out.
const actionStates = {
  visible: { ...shown, transition: { ...fade, scale: spring } },
  hidden: { opacity: 0, scale: 0.35, filter: 'blur(4px)', transition: { ...quickFade, scale: { duration: 0, delay: 0.08 } } },
};
const dotsStates = {
  visible: { ...shown, transition: fade },
  hidden: { opacity: 0, scale: 1.15, filter: 'blur(4px)', transition: quickFade },
};

function CopyAddress({ address }: { address: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    let next: 'copied' | 'failed' = 'copied';
    try { await navigator.clipboard.writeText(address); } catch { next = 'failed'; }
    setStatus(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus('idle'), 1600);
  }
  const label = { idle: 'Copy Address', copied: 'Copied', failed: 'Couldn’t copy' }[status];
  return <button type="button" className="copy-address" onClick={copy}>
    <span key={status} className={status === 'idle' ? undefined : 'swap-in'} aria-live="polite">{label}</span><CopyIcon done={status === 'copied'} />
  </button>;
}

type Props = { wallet: Wallet; index: number; openIndex: number | null; onToggle: () => void };
export default function WalletCard({ wallet, index, openIndex, onToggle }: Props) {
  const { size, x, y } = place(index, openIndex);
  const { width, height, borderRadius, icon, name, balance, tokens } = sizes[size];
  const isOpen = size === 'open';
  // As in the recording, the opening card slides under the others; otherwise grid order decides.
  return <motion.article className="wallet-card" data-size={size} data-tone={wallet.tone} aria-label={wallet.name}
    style={{ zIndex: isOpen ? 0 : index + 1 }}
    initial={false} animate={{ x, y, width, height, borderRadius }} transition={spring}>
    {/* The whole card is the target. It sits behind the content so the actions stay separate buttons. */}
    <button type="button" className="card-toggle" aria-expanded={isOpen} aria-label={`${wallet.name}, ${wallet.balance}`} onClick={onToggle} />
    <motion.span className="card-part card-icon" initial={false} animate={icon} transition={spring}><GlassIcon name={wallet.icon} tone={wallet.tone} /></motion.span>
    <motion.span className="card-part card-name" initial={false} animate={name} transition={spring}>{wallet.name}</motion.span>
    <motion.span className="card-part card-balance" initial={false} animate={balance} transition={spring}>
      <span className="card-amount">{wallet.balance}</span>
      <motion.span className="card-tokens" initial={false} animate={tokens} transition={{ ...spring, opacity: fade }}><TokenStack tokens={wallet.tokens} more={wallet.moreTokens} /></motion.span>
    </motion.span>
    <motion.span className="card-dots" initial={false} variants={dotsStates} animate={size === 'grid' ? 'visible' : 'hidden'}><DotsIcon /></motion.span>
    <div className="card-actions" inert={!isOpen}>
      <motion.div className="action-top" initial={false} variants={actionStates} animate={isOpen ? 'visible' : 'hidden'}><CopyAddress address={wallet.address} /></motion.div>
    </div>
  </motion.article>;
}
