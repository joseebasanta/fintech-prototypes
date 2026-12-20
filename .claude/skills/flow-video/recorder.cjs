#!/usr/bin/env node
// flow-video recorder: plays a flow script in the phone prototype like a person would,
// captures it in slow motion through the CDP screencast, and encodes a smooth 60fps master.mp4.
//
//   node recorder.cjs <flow.cjs> <outDir> [--url http://127.0.0.1:4174/?embed=1&frame=1#home] [--rate 0.2]
//
// A flow is a module exporting `async (h) => { ... }` (or { run, url, hash }). `h` holds the helpers below.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args.splice(i, 2)[1] : dflt; };
const RATE = Number(opt('rate', 0.2)); // the app runs at 1/5 speed while recording; timestamps are scaled back
const urlArg = opt('url');
const [flowPath, outDir] = args;
if (!flowPath || !outDir) { console.error('usage: node recorder.cjs <flow.cjs> <outDir> [--url URL] [--rate 0.2]'); process.exit(1); }
const flowMod = require(path.resolve(flowPath));
const flow = typeof flowMod === 'function' ? { run: flowMod } : flowMod;
const URL = urlArg || flow.url || `http://127.0.0.1:4174/?embed=1&frame=1${flow.hash || '#home'}`;
const OUT = path.resolve(outDir); const FRAMES = path.join(OUT, 'frames');
fs.rmSync(FRAMES, { recursive: true, force: true }); fs.mkdirSync(FRAMES, { recursive: true });

// Flat, see-through touch circle (iOS screen-recording style): appears instantly under the finger,
// darkens a touch while pressed, and on release the white ring ripples out as the disc fades.
const DOT_CSS = `
.tap-dot { position: fixed; z-index: 2147483647; width: 64px; height: 64px; margin: -32px 0 0 -32px; border-radius: 50%;
  pointer-events: none; background: rgba(146,146,150,.42); opacity: 0; transition: background-color 120ms ease-out; }
.tap-dot::after { content: ''; position: absolute; inset: 0; border-radius: 50%; border: 2px solid rgba(255,255,255,.82);
  box-shadow: 0 0 0 .5px rgba(0,0,0,.08); transition: transform 340ms cubic-bezier(.23,1,.32,1), opacity 340ms ease-out; }
.tap-dot.is-in { opacity: 1; }
.tap-dot.is-down { background: rgba(132,132,138,.5); }
.tap-dot.is-out { background: rgba(146,146,150,0); transition-duration: 200ms; }
.tap-dot.is-out::after { transform: scale(1.45); opacity: 0; }`;

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  // Slow-motion clock. Every one of these is needed:
  // - performance.now / Date.now scaled, so JS time runs at RATE;
  // - setTimeout / setInterval stretched, so app timers (auto-close, debounce) keep their real length;
  // - rAF callbacks get performance.now() instead of the frame timestamp: headless frames take ~80ms but the
  //   timestamp only advances 16.7ms, which would play JS springs ~5x slow in the video.
  await ctx.addInitScript(rate => {
    const realNow = performance.now.bind(performance); const t0 = realNow();
    performance.now = () => t0 + (realNow() - t0) * rate;
    const realDate = Date.now; const d0 = realDate(); Date.now = () => d0 + (realDate() - d0) * rate;
    const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = cb => raf(() => cb(performance.now()));
    const st = window.setTimeout.bind(window); window.setTimeout = (fn, ms = 0, ...a) => st(fn, ms / rate, ...a);
    const si = window.setInterval.bind(window); window.setInterval = (fn, ms = 0, ...a) => si(fn, ms / rate, ...a);
  }, RATE);
  await ctx.addInitScript(css => {
    addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '.phone-viewport { zoom: 2; }' + css; document.head.append(s); });
    let n = 0;
    window.__dotShow = (x, y) => { const d = document.createElement('div'); d.className = 'tap-dot'; d.id = 'dot' + (++n); d.style.left = x + 'px'; d.style.top = y + 'px'; document.body.append(d); d.getBoundingClientRect(); d.classList.add('is-in'); return d.id; };
    window.__dotDown = id => document.getElementById(id)?.classList.add('is-down');
    window.__dotMove = (id, x, y) => { const d = document.getElementById(id); if (d) { d.style.left = x + 'px'; d.style.top = y + 'px'; } };
    window.__dotOut = id => { const d = document.getElementById(id); if (!d) return; d.classList.remove('is-down'); d.classList.add('is-out'); setTimeout(() => d.remove(), 450); };
  }, DOT_CSS);

  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto(URL); await page.waitForTimeout(1500);
  const animCdp = await ctx.newCDPSession(page);
  await animCdp.send('Animation.enable'); await animCdp.send('Animation.setPlaybackRate', { playbackRate: RATE }); // CSS + WAAPI

  // Screencast. It only emits frames when something changes, so a 1px ticker keeps still moments timed correctly.
  const cdp = await ctx.newCDPSession(page);
  const frames = []; const pending = [];
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    const file = path.join(FRAMES, `f${String(frames.length).padStart(5, '0')}.jpg`);
    frames.push({ file, t: metadata.timestamp });
    pending.push(fs.promises.writeFile(file, Buffer.from(data, 'base64')));
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1080, maxHeight: 1920, everyNthFrame: 1 });
  await page.evaluate(() => { const k = document.createElement('div'); k.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:.01;pointer-events:none;z-index:2147483647'; document.body.append(k); let on = false; (function t() { on = !on; k.style.transform = on ? 'translateX(0.5px)' : 'none'; requestAnimationFrame(t); })(); });

  // ---- Helpers handed to the flow. All times are in video milliseconds. ----
  const wait = ms => page.waitForTimeout(ms / RATE);
  let seed = 7; // deterministic ±12% jitter so the rhythm isn't mechanical but takes are repeatable
  const jitter = ms => { seed = (seed * 16807) % 2147483647; return ms * (0.88 + (seed / 2147483647) * 0.24); };

  /** Tap a window point: optional look (`before`), press (`hold`), release with ripple, then `after`. */
  async function tapAt(x, y, { hold = 100, after = 450, before = 0 } = {}) {
    if (before) await wait(jitter(before));
    hold = jitter(hold); after = jitter(after);
    await page.mouse.move(x, y);
    const id = await page.evaluate(([x, y]) => { const id = window.__dotShow(x, y); window.__dotDown(id); return id; }, [x, y]);
    await page.mouse.down(); await wait(hold);
    await page.mouse.up(); await page.evaluate(id => window.__dotOut(id), id);
    await wait(after);
  }
  /** Tap a Playwright locator; fx/fy pick the spot inside its box (0..1). */
  async function tap(locator, opts = {}) {
    await locator.waitFor({ state: 'visible', timeout: 10000 / RATE });
    const r = await locator.boundingBox();
    await tapAt(r.x + r.width * (opts.fx ?? 0.5), r.y + r.height * (opts.fy ?? 0.5), opts);
  }
  /** Type characters one key at a time. keyFor(ch) returns the key's locator; gaps maps ch (or index) to the pause after it. */
  async function typeKeys(text, keyFor, gaps = {}, { hold = 90, gap = 220 } = {}) {
    for (const [i, ch] of [...text].entries()) await tap(keyFor(ch), { hold, after: gaps[ch] ?? gaps[i] ?? gap });
  }
  /** scrollTop that brings `target` fully into view above `coveredBy` (e.g. the tab bar) inside `container`. */
  async function revealScroll(container, target, coveredBy, margin = 16) {
    return page.evaluate(([c, t, cov, m]) => {
      const el = document.querySelector(c); const z = el.getBoundingClientRect().width / el.offsetWidth;
      const card = document.querySelector(t).getBoundingClientRect();
      const limit = cov ? document.querySelector(cov).getBoundingClientRect().top : el.getBoundingClientRect().bottom;
      const need = (card.bottom + m * z - limit) / z;
      return Math.round(Math.min(el.scrollHeight - el.clientHeight, Math.max(0, el.scrollTop + need)));
    }, [container, target, coveredBy, margin]);
  }
  /** Finger flick on a scroll container: the dot rides the content 1:1 for the drag, lifts off,
   *  and the list glides on with iOS-like exponential momentum to exactly `toScroll`. */
  async function swipeList(container, toScroll, { dragMs = 320 } = {}) {
    await page.evaluate(({ container, toScroll, dragMs }) => new Promise(done => {
      const el = document.querySelector(container); const r = el.getBoundingClientRect();
      const zoom = r.width / el.offsetWidth;
      const from = el.scrollTop, total = toScroll - from;
      if (!total) return done();
      const dragPart = total * 0.55, glide = total - dragPart;
      const x = r.left + r.width * 0.62, y0 = r.top + r.height * (total > 0 ? 0.68 : 0.32);
      const id = window.__dotShow(x, y0); const dot = document.getElementById(id);
      const t0 = performance.now(); const k = 1.6; // the finger accelerates into the flick
      const v = k * dragPart / dragMs; const tau = glide / v; // momentum continues at release velocity
      const step = () => {
        const t = performance.now() - t0;
        if (t < dragMs) { const d = dragPart * Math.pow(t / dragMs, k); el.scrollTop = from + d; dot.style.top = (y0 - d * zoom) + 'px'; requestAnimationFrame(step); return; }
        if (!dot.classList.contains('is-out')) { dot.style.top = (y0 - dragPart * zoom) + 'px'; window.__dotOut(id); }
        const g = t - dragMs; el.scrollTop = from + dragPart + glide * (1 - Math.exp(-g / tau));
        if (g < tau * 4) requestAnimationFrame(step); else { el.scrollTop = toScroll; done(); }
      };
      requestAnimationFrame(step);
    }), { container, toScroll, dragMs });
  }
  /** Drag with real pointer events (so Base UI drawers dismiss), dot following the finger.
   *  Grabs `locator` near its top and pulls by dy (window px; +down) over `ms`. */
  async function swipeSheet(locator, { dy = 440, dx = 0, ms = 260, steps = 12, grabY = 60 } = {}) {
    const r = await locator.boundingBox();
    const x0 = r.x + r.width * 0.5, y0 = r.y + Math.min(grabY, r.height * 0.3);
    await page.mouse.move(x0, y0);
    const id = await page.evaluate(([x, y]) => { const id = window.__dotShow(x, y); window.__dotDown(id); return id; }, [x0, y0]);
    await page.mouse.down();
    for (let i = 1; i <= steps; i++) {
      const f = Math.pow(i / steps, 1.4); const x = x0 + dx * f, y = y0 + dy * f;
      await page.mouse.move(x, y); await page.evaluate(([id, x, y]) => window.__dotMove(id, x, y), [id, x, y]);
      await wait(ms / steps);
    }
    await page.mouse.up(); await page.evaluate(id => window.__dotOut(id), id);
  }
  /** Wait for a condition in the page (timeout is in video ms). */
  const waitFor = (fn, arg, ms = 10000) => page.waitForFunction(fn, arg, { timeout: ms / RATE });

  await flow.run({ page, wait, jitter, tap, tapAt, typeKeys, revealScroll, swipeList, swipeSheet, waitFor, RATE });

  await cdp.send('Page.stopScreencast');
  await Promise.all(pending);
  await browser.close();

  // Concat list with each frame's real (scaled-back) duration, then a 60fps master.
  const lines = [];
  for (let i = 0; i < frames.length; i++) {
    const dur = i < frames.length - 1 ? Math.max(0.001, (frames[i + 1].t - frames[i].t) * RATE) : 0.5;
    lines.push(`file '${frames[i].file}'`, `duration ${dur.toFixed(4)}`);
  }
  lines.push(`file '${frames[frames.length - 1].file}'`);
  fs.writeFileSync(path.join(OUT, 'list.txt'), lines.join('\n'));
  const master = path.join(OUT, 'master.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(OUT, 'list.txt'),
    '-vf', 'fps=60,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-movflags', '+faststart', master]);
  const span = (frames[frames.length - 1].t - frames[0].t) * RATE;
  console.log(JSON.stringify({ master, frames: frames.length, seconds: +span.toFixed(2), fps: +(frames.length / span).toFixed(1), errors }));
  if (errors.length) process.exitCode = 2;
})().catch(e => { console.error(e); process.exit(1); });
