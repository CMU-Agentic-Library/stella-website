// Small, schematic action drawings. Amber identifies the manipulated object.
// All 43 actions have a drawing, including those without a recorded example.
const stroke = (d) => `<path d="${d}"/>`;
const object = (x, y, w = 13, h = 13, r = 2) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="var(--object,#ffcc40)"/>`;
const circle = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--object,#ffcc40)"/>`;
const block = object(25, 24, 14, 14);
const shelf = stroke('M9 39h46');
const hand = stroke('M32 4v6m-7 19h-5V11h24v18h-5');
const pinch = hand + object(25, 20, 14, 13);
const left = stroke('M3 17h17v5M3 31h17v-4');
const right = stroke('M61 17H44v5m17 9H44v-4');
const pot = stroke('M15 24h34l-3 14q-1 3-5 3H23q-4 0-5-3l-3-14Zm-5 2h5m34 0h5');
const head = (x, y) => object(x, y, 18, 13, 5) + stroke(`M${x + 6} ${y + 5}v3m6-3v3`);
const base = stroke('M12 40h36m-28-1v-5h20v5');
const arrow = (d) => `<g class="vector">${stroke(d)}</g>`;
const up = arrow('M51 32V12m-5 5 5-5 5 5');
const down = arrow('M51 12v20m-5-5 5 5 5-5');
const lid = object(14, 13, 36, 6, 3) + stroke('M28 12V9h8v3');
const casework = stroke('M11 40V8h33v32H11Zm15-32v32');
const actions = {
  navigate:
    circle(12, 36, 5) +
    stroke('M18 36h18q7 0 7-6t-7-6H25q-6 0-6-6t6-6h21') +
    arrow('M40 6l7 6-7 6') +
    object(51, 6, 7, 12),
  retreat: object(43, 16, 12, 19) + stroke('M59 9v32M12 35v-5h22v5H12Z') + arrow('M35 18H10m7-7-7 7 7 7'),
  stand: base + head(21, 5) + stroke('M30 18v16') + up,
  bend: base + head(28, 15) + stroke('M27 33v-7l5-3') + arrow('M12 9q-6 11 2 19m-7-1 7 1 1-7'),
  straighten: base + head(21, 5) + stroke('M30 18v16') + arrow('M46 33q10-9 4-23m-3 7 3-7 7 3'),
  tuck: head(22, 5) + stroke('M18 35V21h27v15H18Zm20-9h-7v6h13') + arrow('M55 16v12H46m4-4-4 4 4 4'),
  reset: head(23, 18) + arrow('M17 12a19 19 0 1 1-3 21m-6-21h10V2'),
  look: stroke('M5 24Q32-5 59 24 32 53 5 24Z') + circle(32, 24, 9) + stroke('M32 23v2'),
  explore_room: stroke('M6 22 31 5l25 17M13 19v21h14V28h8') + circle(43, 30, 8) + stroke('m49 36 7 7'),
  present: stroke('M7 32h16l9 5 19-7m-27 2 4-5h12l2 5') + object(27, 10) + arrow('M21 10l-4-4m28 4 4-4'),
  pick: pinch + shelf + up,
  place: pinch + shelf + down,
  drop: object(26, 7) + stroke('M13 23l4 18h30l4-18') + arrow('M32 23v12m-5-5 5 5 5-5'),
  stack: shelf + block + object(25, 7, 14, 14) + down,
  release:
    object(25, 22, 14, 14) +
    stroke('M21 13H11v18h6m26-18h10v18h-6') +
    arrow('M27 8H14m4-4-4 4 4 4m19-4h13m-4-4 4 4-4 4'),
  handover: left + right + object(25, 17) + arrow('M41 9H23m5-5-5 5 5 5'),
  lift: left + object(21, 17) + up + stroke('M15 40h26'),
  lower: left + object(21, 17) + down + stroke('M15 40h26'),
  rotate:
    object(24, 16, 16, 16) + arrow('M12 22a20 20 0 0 1 38-6m-7-1 7 1 2-7M52 26a20 20 0 0 1-38 6m7 1-7-1-2 7'),
  regrasp: pinch + right + arrow('M49 37Q34 48 17 36m1 7-1-7 8-1'),
  brace: left + object(21, 14, 22, 22) + shelf + arrow('M56 24H45m5-5-5 5 5 5'),
  pull: left + object(21, 17) + shelf + arrow('M54 10H27m6-6-6 6 6 6'),
  expose: object(23, 24, 32, 6) + stroke('M6 31h33v10M6 22h14v5') + arrow('M28 13h24m-5-5 5 5-5 5'),
  separate: object(12, 24) + object(39, 24) + shelf + arrow('M27 13H9m5-5-5 5 5 5m23-5h18m-5-5 5 5-5 5'),
  upright: shelf + object(8, 28, 22, 10) + object(43, 14, 10, 24) + arrow('M17 21Q21 7 40 9m-5-5 5 5-6 5'),
  wipe:
    shelf +
    object(19, 25, 26, 11, 3) +
    stroke('M4 27h8M7 33h5') +
    arrow('M10 14h44m-6-6 6 6-6 6M16 8l-6 6 6 6'),
  stir: pot + stroke('M29 31l7-22') + circle(36, 8, 4) + arrow('M24 11c-21 11 39 11 18 0m-24-2 6 2-3 5'),
  open: casework + stroke('M33 21v5') + object(12, 9, 11, 29) + arrow('M55 25h-9m4-4-4 4 4 4'),
  close: casework + object(28, 9, 15, 29) + stroke('M33 21v5') + arrow('M47 25h10m-4-4 4 4-4 4'),
  press: object(39, 11, 14, 26, 6) + stroke('M6 21h25q8 3 0 7H20l3 11H10') + arrow('M12 11h17m-4-4 4 4-4 4'),
  heat: pot + object(19, 26, 26, 7, 3) + arrow('M22 18q4-4 0-7t0-6m10 13q4-4 0-7t0-6m10 13q4-4 0-7t0-6'),
  chill:
    circle(32, 24, 9) +
    stroke(
      'M32 4v40M14 14l36 20m0-20L14 34M27 7l5 4 5-4m0 34-5-4-5 4M15 20l6-2-1-6m28 16-6 2 1 6m5-16-6-2 1-6M15 28l6 2-1 6',
    ),
  cover: pot + lid + arrow('M53 5v15m-5-5 5 5 5-5'),
  uncover: pot + lid + arrow('M53 20V5m-5 5 5-5 5 5'),
  sidestep: base + head(21, 6) + stroke('M30 19v15') + arrow('M38 25h20m-5-5 5 5-5 5'),
  wait: circle(32, 25, 17) + stroke('M32 13v12l8 4M27 4h10'),
  nod: head(17, 12) + stroke('M26 25v10H14m12 0h11') + arrow('M42 9q13 8 4 23m-2-7 2 7 7-2'),
  hover: pinch + stroke('M10 40h10m5 0h14m5 0h10'),
  square: object(25, 17) + stroke('M13 19V8h11m16 0h11v11m0 10v11H40m-16 0H13V29'),
  touch: circle(40, 24, 12) + left + arrow('M19 10h10m-4-4 4 4-4 4'),
  stop: circle(32, 24, 18) + stroke('M26 18h12v12H26Z'),
  explore_furniture: casework + stroke('M19 21v5') + circle(43, 29, 9) + stroke('m50 36 7 7'),
  mark_spots: shelf + object(25, 23) + stroke('M8 19v-8h8m32 0h8v8M11 30h9m-4-4v8m28-4h9m-5-4v8'),
};
export function drawing(verb) {
  return `<svg class="action-art" viewBox="0 0 64 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.45" stroke-linejoin="round" stroke-linecap="round">${actions[verb] || ''}</svg>`;
}
