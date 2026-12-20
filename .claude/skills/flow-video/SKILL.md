---
name: flow-video
description: Record a flow of a phone prototype as a polished, human-paced screen video for social media (Instagram, TikTok, LinkedIn, X, portfolio), delivered in 9:16, 4:5, 1:1 and 16:9. Use when the user asks to record, film or make a video, demo or screen recording of a flow ("make a video converting USDC to USDT", "record the onboarding flow for Instagram", "another video but scrolling first"), or to re-record, speed up, slow down or shorten one.
---

# Flow videos for social media

You turn "show the flow where I do X" into a video a person would be proud to post: a real finger's rhythm, a tap circle viewers can follow, smooth 60fps motion, every screen readable, and **≤ 30s** unless the user says otherwise. Each take is recorded once and composed into four formats.

Files in this folder:

| File | What it does |
| --- | --- |
| `recorder.cjs` | Plays a flow script in the prototype in slow motion, captures it, and writes `master.mp4` (1080×1920, 60fps) |
| `check.sh` | Duration, a 1fps contact sheet (`contact.png`), and the capture-gap check |
| `compose.sh` | `master.mp4` → `_9x16` 1080×1920, `_4x5` 1080×1350, `_1x1` 1080×1080, `_16x9` 1920×1080 |
| `flows/convert-usdc-usdt.cjs` | Worked example (27s): scroll Home, convert $250 USDC → USDT, rate, fees, confirm, swipe the success away. **Copy it as the template.** |

Needs: Playwright (preinstalled, `require('playwright')` works anywhere), `ffmpeg`, ImageMagick (`convert`, `compare`), `python3`. If ffmpeg or ImageMagick is missing: `apt-get install -y ffmpeg imagemagick`.

## Workflow

### 1. Understand the flow, write the shot list
Restate the request as a numbered shot list before writing code: each beat, what the finger does, what the viewer must notice, and its time from the pacing table. Add up the total. Read the screens' components (`fintech-app/src/*.tsx`) to know what's tappable and what each step shows.

Ask (AskUserQuestion) only what changes the video and the request doesn't say: which asset/account/amount, type vs pick from a list, whether to show a side sheet (rate, fees), where to end. If the user refers to "like the last video", start from that flow file. Don't ask about formats or length: all four formats, ≤ 30s.

### 2. Write the flow script
Copy `flows/convert-usdc-usdt.cjs` into the scratchpad (`<scratchpad>/flow-video/<name>.cjs`) and edit it. Keep the project skill folder for reusable examples only; add a new example there only if the user wants it kept.

Helpers the flow receives (all times are **video milliseconds**):

| Helper | Use |
| --- | --- |
| `wait(ms)` | Hold: a look, reading time, letting an animation settle |
| `tap(locator, { before, hold, after, fx, fy })` | Look (`before`), press (`hold` ~100), release with ripple, pause (`after`). `fx`/`fy` choose where in the box the finger lands (0–1); tap where a thumb would, not dead centre of wide cards |
| `tapAt(x, y, opts)` | Same, at a window point |
| `typeKeys(text, ch => locator, gaps)` | One key at a time; `gaps` maps a char or index to the pause after it |
| `revealScroll(container, target, coveredBy)` | The scrollTop that shows `target` fully above `coveredBy` (e.g. the tab bar) |
| `swipeList(container, toScroll, { dragMs })` | Finger flick: the circle rides the content, lifts, the list glides on with momentum |
| `swipeSheet(locator, { dy, dx, ms })` | Real pointer drag (Base UI drawers dismiss), circle follows the finger |
| `waitFor(fn)` | Wait for a page condition, e.g. `() => location.hash === '#home'` |
| `page` | The Playwright page, for anything else |

Selectors: roles and accessible names first (`page.getByRole('button', { name: 'Continue' })`), then stable class names. Never change the app to make recording easier; only the recorder injects anything.

### 3. Build, serve, record
```bash
cd fintech-app && npm run build
```
```bash
npx vite preview --host 127.0.0.1 --port 4174 --strictPort
```
(run it in the background and stop it when you're done)
```bash
node .claude/skills/flow-video/recorder.cjs <flow.cjs> <outDir>
```
The URL defaults to `http://127.0.0.1:4174/?embed=1&frame=1#home` (the phone in its iPhone bezel); a flow can export `hash` or `url`, or pass `--url`. A 30s video takes ~2.5 minutes to record (it plays at 1/5 speed). The last line is JSON: `errors` must be `[]` (exit code 2 otherwise) and `seconds` is the length.

### 4. Verify, by looking
```bash
bash .claude/skills/flow-video/check.sh <outDir>
```
- **Read `contact.png`.** Every beat in order; sheets fully open when held; amounts finished rolling; the status bar in place; the last frame on the end state.
- **Strip the risky moments** (swipes, sheets closing, the success): `ffmpeg -ss <t> -t 2.5 -i master.mp4 -vf "fps=5,scale=200:-1,tile=13x1" -frames:v 1 strip.png`, then read it.
- **Gap check:** a flagged moment is a long capture gap where the picture changed. Scrub it; if it's only the tap circle appearing on a still screen it's fine, if motion jumped, re-record.
- **Too long?** Trim in this order, 100–200ms at a time: idle looks → pauses after screen pushes → reading holds (never below the floors) → typing gaps. Never cut a beat the user asked for; ask before dropping one.

### 5. Compose and send
```bash
bash .claude/skills/flow-video/compose.sh <outDir>/master.mp4 <outDir>/<name>
```
Send all four in **one** SendUserFile call (`display: 'render'`), caption naming the length. Don't commit videos to the repo. In the reply: length, what the video shows (beat by beat, briefly), which file is for where (9:16 Reels/TikTok/Stories/Shorts, 4:5 Instagram and LinkedIn feed, 1:1 any feed, 16:9 X/YouTube/portfolio).

## Pacing (what has read as human, not robotic, not sluggish)

| Moment | Time |
| --- | --- |
| First look at the start screen | 500–700ms (no dead air) |
| Look before a tap | 0–150ms; 150–500ms when choosing from a list |
| Press | ~100ms (keys 90ms); ±12% jitter is built in |
| After a screen push | 700–800ms |
| After opening a sheet, before choosing | 700–750ms |
| Typing letters | 200–220ms gaps, 550ms beat before picking the result |
| Typing digits | 280–380ms gaps, irregular |
| Rolling numbers | wait ~1.3s for them to settle |
| Sheet with 1–2 facts (rate, fees) | 1.6–1.9s to read, then 650ms after closing |
| Review / confirmation screen | ~1.7s |
| Success | ~2s, then swipe it down instead of waiting for auto-close |
| Pause on content revealed by scrolling | ~1.4s |
| Final hold | ~1.8s |
| Scroll flick | 300–320ms drag + momentum glide |

Feedback that shaped these: the first takes were "too fast", the slowed ones too long; this is the balance the user approved.

## Look

- **Tap circle**: flat, see-through grey disc (64px, `rgba(146,146,150,.42)`) with a thin white ring; appears instantly under the finger (no fade-in, or the button reacts before the circle shows), darkens slightly while pressed, ring ripples out on release. Follows the finger during drags. No dark 3D gradient.
- The phone sits in its bezel on the page's background; formats keep the phone at full height.
- Real demo data and the real status bar; nothing staged for the camera.

## Pitfalls (each one cost a re-take)

- **Slow motion is all-or-nothing.** At RATE 0.2 the recorder scales `performance.now`, `Date.now`, `setTimeout`, `setInterval`, the CDP animation playback rate, **and hands rAF callbacks `performance.now()`**. Without the last one JS springs (the screen push) play ~5× slow in the video. Playwright waits/timeouts are divided by RATE; use the helpers, not raw `page.waitForTimeout`.
- **The screencast sends frames only on change**: the recorder's 1px ticker keeps still moments correctly timed. Don't remove it.
- **Number rolls (NumberFlow) live in shadow DOM**: `document.getAnimations()` won't list them; use `host.shadowRoot.getAnimations()` when checking they finished.
- **Sheets dismiss only with real pointer events**: use `swipeSheet`, not a scripted scrollTop or class change.
- **A wait that can't be met hangs ~10s × 5**: if a take stalls, the selector or hash is wrong; check `errors` and the last frames in `<outDir>/frames/`.
- **Don't fix a "slow-looking" video by shortening the app's animations.** Check the recording clock first.
