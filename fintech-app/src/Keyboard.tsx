import type { PointerEvent } from 'react';
import { AssetImage } from './ui';

// iOS keyboard from the Figma "Modal" group (instance 5826:31333). It types into
// the search field, which uses inputMode="none" so a phone doesn't open its own
// keyboard on top. Shift, delete and return are SF Symbols in Figma, so they
// are drawn here with their Unicode equivalents.
const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

export default function Keyboard({ onType, onDelete }: { onType: (text: string) => void; onDelete: () => void }) {
  // Keep focus (and the caret) in the search field while keys are pressed.
  const hold = (event: PointerEvent) => event.preventDefault();
  const key = (letter: string) => <button key={letter} type="button" tabIndex={-1} className="kb-key" onPointerDown={hold} onClick={() => onType(letter)}>{letter}</button>;
  return <div className="keyboard" aria-hidden="true" data-node-id="5826:31333">
    <div className="kb-keys">
      <div className="kb-row">{[...rows[0]].map(key)}</div>
      <div className="kb-row kb-row-2">{[...rows[1]].map(key)}</div>
      <div className="kb-row kb-row-3">
        <span className="kb-key kb-shift">⇧</span>
        <div className="kb-row-letters">{[...rows[2]].map(key)}</div>
        <button type="button" tabIndex={-1} className="kb-key kb-delete" onPointerDown={hold} onClick={onDelete}>⌫</button>
      </div>
      <div className="kb-row">
        <span className="kb-key kb-abc">ABC</span>
        <button type="button" tabIndex={-1} className="kb-key kb-space" onPointerDown={hold} onClick={() => onType(' ')} />
        <span className="kb-key kb-return">⏎</span>
      </div>
    </div>
    <div className="kb-extras"><AssetImage name="keyboardEmoji" width={26.92} /><AssetImage name="keyboardMic" width={18.866} height={28.213} /></div>
  </div>;
}
