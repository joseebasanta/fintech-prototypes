// Worked example (≈27s): scroll Home to show the Accounts card and back, then convert $250 USDC → USDT,
// typing "usdt" to find the target, peeking at the rate and fees, confirming, and swiping the success away.
// Copy this file as the template for a new flow. Times are video milliseconds.
module.exports = {
  hash: '#home',
  async run({ page, wait, tap, typeKeys, revealScroll, swipeList, swipeSheet, waitFor }) {
    // 1. Home: a short look, flick down to the whole Accounts card, read, flick back up
    await wait(700);
    await swipeList('.home-scroll', await revealScroll('.home-scroll', '.pots-card', '[aria-label="Main navigation"]'));
    await wait(1400);
    await swipeList('.home-scroll', 0, { dragMs: 300 });
    await wait(500);

    // 2. Home → Convert (screen push)
    await tap(page.getByRole('button', { name: /^Convert$/ }).first(), { after: 800 });

    // 3. Pick the source account: open the sheet, a beat to read, choose USDC
    await tap(page.locator('.convert-account'), { fx: 0.35, after: 750 });
    await tap(page.getByRole('button', { name: /USDC USDC \$520\.83/ }), { before: 150, after: 700 });

    // 4. Pick the target by typing: open "Convert to", type u-s-d-t at thumb speed, choose Tether
    await tap(page.getByRole('button', { name: /^Convert to/ }), { fx: 0.8, after: 700 });
    await typeKeys('usdt', ch => page.locator('.kb-key', { hasText: new RegExp(`^${ch}$`) }), { u: 220, s: 200, d: 200, t: 550 });
    await tap(page.locator('.dest-list .sheet-asset', { hasText: 'Tether' }).first(), { after: 750 });

    // 5. Amount: 2 5 0 0 0 → $250.00, then let the rolling numbers settle
    await tap(page.getByRole('button', { name: /Amount to convert/ }), { after: 500 });
    await typeKeys('25000', d => page.locator('.np-key', { hasText: new RegExp(`^${d}$`) }), [330, 380, 300, 280, 0]);
    await wait(1300);

    // 6. Peek at the rate and the fees (open, read, close)
    await tap(page.getByRole('button', { name: 'Rate', exact: true }), { after: 1900 });
    await tap(page.locator('.rate-sheet .sheet-close'), { after: 650 });
    await tap(page.getByRole('button', { name: 'Conversion fee breakdown' }), { after: 1600 });
    await tap(page.locator('.fee-header .sheet-close'), { after: 650 });

    // 7. Continue → read the review → Confirm
    await tap(page.getByRole('button', { name: 'Continue' }), { before: 150, after: 1700 });
    await tap(page.getByRole('button', { name: /^Confirm$/ }), { after: 300 });

    // 8. Success: read ~2s, swipe the sheet down, end on Home with the new Activity row
    await wait(1700);
    await swipeSheet(page.locator('.success-sheet'));
    await waitFor(() => location.hash === '#home');
    await wait(1800);
  },
};
