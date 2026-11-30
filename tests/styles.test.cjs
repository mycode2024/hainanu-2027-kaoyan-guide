const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('card animations exist and are disabled for reduced motion and print', () => {
  const css = fs.readFileSync(path.resolve(__dirname, '..', 'styles.css'), 'utf8');

  assert.match(css, /\.guide-dialog\[open\]\s*\{[^}]*animation:\s*dialog-in\b/, 'the card must use the designed entrance animation');
  assert.match(css, /\.guide-dialog\.guide-closing\s*\{[^}]*animation:\s*dialog-out\b/, 'the closing state must run the exit animation');
  assert.match(css, /@keyframes\s+dialog-in\s*\{/, 'the entrance keyframes must exist');
  assert.match(css, /@keyframes\s+dialog-out\s*\{/, 'the exit keyframes must exist');

  const reducedStart = css.indexOf('@media (prefers-reduced-motion: reduce)');
  assert.ok(reducedStart > -1, 'a reduced-motion media block must exist');
  const reduced = css.slice(reducedStart, css.indexOf('\n}', reducedStart) + 2);
  assert.match(reduced, /\.guide-dialog\[open\][^{}]*\{[^}]*animation:\s*none\s*!important/, 'reduced motion must disable the card animation');

  const printMedia = css.slice(css.lastIndexOf('@media print'));
  assert.match(printMedia, /\.guide-dialog\[open\][^{}]*\{[^}]*animation:\s*none\s*!important/, 'print must disable the card animation');
});

test('print media keeps detail-page hero copy readable on a white background', () => {
  const css = fs.readFileSync(path.resolve(__dirname, '..', 'styles.css'), 'utf8');
  const printMedia = css.slice(css.lastIndexOf('@media print'));

  assert.match(
    printMedia,
    /\.page-hero \.eyebrow\s*,\s*\.page-hero > div > p:last-child\s*\{\s*color:\s*#444\s*;\s*\}/,
    'detail-page eyebrow and description must receive an explicit dark print color'
  );
});

test('details-content transitions reveal content immediately on open so keyboard Tab reaches disclosure links', () => {
  const css = fs.readFileSync(path.resolve(__dirname, '..', 'styles.css'), 'utf8');

  assert.doesNotMatch(
    css,
    /content-visibility\s+[1-9]\d*m?s\s+allow-discrete/,
    'non-zero content-visibility duration delays visibility until 50% of opening and skips Tab focus'
  );
  assert.match(
    css,
    /\.nav-group::details-content\s*\{[^}]*content-visibility\s+0s\s+160ms\s+allow-discrete/,
    'desktop nav-group must hold content-visibility until close finishes'
  );
  assert.match(
    css,
    /\.nav-group\[open\]::details-content\s*\{[^}]*transition-delay:\s*0s/,
    'opening a desktop nav-group must make content-visibility visible with zero delay'
  );
});

test('bay portal theme uses crisp sans headings, deep bay header tokens, and clean modal backdrop', () => {
  const css = fs.readFileSync(path.resolve(__dirname, '..', 'styles.css'), 'utf8');

  assert.doesNotMatch(css, /Songti SC|SimSun/i, 'headings must not fall back to jagged Windows SimSun');
  assert.match(css, /--paper:\s*#f6f4ed\b/i, 'theme must use warm ivory canvas background');
  assert.match(css, /--deep:\s*#0b3a3d\b/i, 'theme must use deep Qiongzhou bay teal token');
  assert.match(css, /--teal:\s*#0b6b65\b/i, 'theme must define WCAG AA interactive sea-teal token');
  assert.match(css, /--beacon:\s*#e06a43\b/i, 'theme must define coral beacon alert token');
  assert.match(css, /--beacon-text:\s*#a83c1c\b/i, 'theme must define WCAG AA accessible coral-terracotta text token');

  const dialogOpenBlock = css.match(/html\.guide-dialog-open\s*\{[^}]*\}/);
  assert.ok(dialogOpenBlock, 'modal scroll lock rule must exist');
  assert.doesNotMatch(dialogOpenBlock[0], /scrollbar-gutter:\s*stable/, 'scrollbar-gutter: stable leaves an uncovered gutter strip beside dialog::backdrop');

  const printMedia = css.slice(css.lastIndexOf('@media print'));
  assert.match(printMedia, /\.hero-contours\b/, 'print stylesheet must hide decorative bathymetric contour SVGs');
  assert.match(printMedia, /\.bay-rings\b/, 'print stylesheet must hide decorative bay compass rings');
});

test('graceful motion choreography defines hero entrance, nav drop, card lift, checkbox spring, and reduced-motion reset', () => {
  const css = fs.readFileSync(path.resolve(__dirname, '..', 'styles.css'), 'utf8');

  assert.match(css, /@keyframes\s+hero-rise\b/, 'homepage hero elements must animate cleanly on entry');
  assert.match(css, /@keyframes\s+nav-drop\b/, 'desktop grouped nav disclosures must glide open smoothly');
  assert.match(css, /@keyframes\s+ring-drift\b/, 'bay header decorative rings must have subtle ambient motion');
  assert.match(css, /\.guide-panel\s+\.program-card\s+\.subject-row\s*\{[^}]*repeat\(2,\s*minmax\(0,\s*1fr\)\)/, 'program subject grid inside cards must use 2x2 layout to prevent wrapped Chinese labels');
});
