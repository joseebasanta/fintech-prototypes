import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import type { Tone } from '../data';
import { GlassIcon } from './GlassIcon';
import { glassIcons } from './geometry';
import type { GlassIconName } from './geometry';
import '../styles.css';
import './gallery.css';

const names = Object.keys(glassIcons) as GlassIconName[];
const tones: Tone[] = ['pink', 'orange', 'green', 'blue'];

// Every icon in every colour, on the card pastels and on black, large and at the sizes the cards use.
createRoot(document.getElementById('root')!).render(<StrictMode><main className="gallery">
  <h1>Glass icons</h1>
  {names.map(name => <section key={name}><h2>{name}</h2><div className="gallery-row">
    {tones.map(tone => <figure key={tone} data-tone={tone}><GlassIcon name={name} tone={tone} size={96} /><GlassIcon name={name} tone={tone} size={44} /><GlassIcon name={name} tone={tone} size={28} /></figure>)}
    <figure className="on-dark"><GlassIcon name={name} tone="pink" size={96} /><GlassIcon name={name} tone="green" size={44} /><GlassIcon name={name} tone="orange" size={28} /></figure>
  </div></section>)}
</main></StrictMode>);
