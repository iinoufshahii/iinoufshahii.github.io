/**
 * Loofy's pixel-art frames for the roaming pet, drawn from photos of the real Loofy:
 * white fluff, orange "eyebrows", a black patch by her ear, an orange-and-black tail
 * and a lavender bell. Every frame is built from the same parts, so her head and
 * markings never shift between frames.
 *
 * Frames face right on a 32 x 24 grid; the pet flips them to walk left.
 */

export const GRID_W = 32;
export const GRID_H = 24;

/** One character per pixel; "." is see-through. */
const PALETTE: Record<string, string> = {
  k: "#4a3426", // outline
  w: "#fffaf2", // white fur
  s: "#e6d6c0", // fur shade
  o: "#e0913f", // orange patch
  d: "#8a4f27", // dark orange
  b: "#2b211c", // black patch
  p: "#f2a3b3", // ears and nose
  a: "#e2a640", // amber iris
  e: "#1d140f", // pupil and closed-eye line
  l: "#b49be0", // lavender bell
};

type Part = { rows: string[]; x: number; y: number };

// Big round head, facing you: orange "eyebrows", black patch by her right ear, big eyes.
const HEAD = [
  ".kk.......kk.",
  "kppk.....kbbk",
  "kppwkkkkkbbbk",
  "kwwoowwwbbbwk",
  "kwoowwwwwoowk",
  "kwaewwwwwaewk",
  "kweewwwwweewk",
  "kswwwwpwwwwsk",
  ".kswwwwwwwsk.",
  "..kssswsssk..",
  "...kkkkkkk...",
];

// Same head with her eyes shut (blinking, and asleep).
const HEAD_BLINK = HEAD.map((r, i) => (i === 5 ? "kwwwwwwwwwwwk" : i === 6 ? "kwkkwwwwwkkwk" : r));

// Fluffy side-on body with the orange patch on her back.
const BODY = [
  "...kkkkkkkkkkkk...",
  ".kkwwoooooowwwwkk.",
  "kwwwoodddooowwwwwk",
  "kwwwwooooowwwwwwwk",
  "kwwwwwwwwwwwwwwwwk",
  "kswwwwwwwwwwwwwwsk",
  ".ksswwwwwwwwwwssk.",
  "..kkkkkkkkkkkkkk..",
];

// Fluffy tail, black at the tip and orange where it meets her back.
// Split in two so the tip can sway while the base stays put.
const TAIL_TIP = [".kkk...", "kbbbk..", "kbbbbk.", "kdbbbk."];
const TAIL_BASE = [".kddok.", ".kdook.", "..kook.", "..koowk", "...kowk"];

const LEG = ["kwwk", "kwwk", "kwwk", "kkkk"];
const LEG_LIFTED = ["kwwk", "kwwk", "kkkk"];

const BELL = ["ll"];

// Tail curled round her front while she sleeps.
const TAIL_CURLED = [".kkkkkkkk", "kbbddoook", ".kkkkkkkk"];

/** Lays the parts over an empty grid, later parts on top. */
function compose(parts: Part[]): string[] {
  const grid = Array.from({ length: GRID_H }, () => Array(GRID_W).fill("."));
  for (const { rows, x, y } of parts) {
    rows.forEach((row, dy) => {
      [...row].forEach((ch, dx) => {
        const gx = x + dx;
        const gy = y + dy;
        if (ch !== "." && gx >= 0 && gx < GRID_W && gy >= 0 && gy < GRID_H) grid[gy][gx] = ch;
      });
    });
  }
  return grid.map((r) => r.join(""));
}

// Where each part sits. Legs are drawn over the body's bottom edge (row 17) so they join it.
const BODY_AT = { x: 4, y: 10 };
const HEAD_AT = { x: 13, y: 3 };
const TAIL_X = 1;
const TAIL_Y = 2;
const BELL_AT = { x: 18, y: 14 };
const LEG_Y = 17;

type Leg = { x: number; lifted?: boolean };

function standing({ legs, blink = false, sway = false }: { legs: Leg[]; blink?: boolean; sway?: boolean }) {
  return compose([
    { rows: TAIL_TIP, x: TAIL_X - (sway ? 1 : 0), y: TAIL_Y },
    { rows: TAIL_BASE, x: TAIL_X, y: TAIL_Y + TAIL_TIP.length },
    { rows: BODY, ...BODY_AT },
    ...legs.map((l) => ({ rows: l.lifted ? LEG_LIFTED : LEG, x: l.x, y: LEG_Y })),
    { rows: blink ? HEAD_BLINK : HEAD, ...HEAD_AT },
    { rows: BELL, ...BELL_AT },
  ]);
}

const STAND_LEGS: Leg[] = [{ x: 5 }, { x: 9 }, { x: 14 }, { x: 18 }];

export const FRAMES = {
  idle: [standing({ legs: STAND_LEGS }), standing({ legs: STAND_LEGS, sway: true })],
  blink: [standing({ legs: STAND_LEGS, blink: true })],
  // Four steps: legs apart, near legs lifted, legs under her, far legs lifted.
  walk: [
    standing({ legs: [{ x: 4 }, { x: 10 }, { x: 13 }, { x: 19 }] }),
    standing({ legs: [{ x: 8 }, { x: 6, lifted: true }, { x: 17 }, { x: 15, lifted: true }], sway: true }),
    standing({ legs: STAND_LEGS }),
    standing({ legs: [{ x: 6 }, { x: 8, lifted: true }, { x: 15 }, { x: 17, lifted: true }], sway: true }),
  ],
  // Loaf pose, eyes shut, tail wrapped round. The pet adds a slow breathing scale in CSS.
  sleep: [
    compose([
      { rows: BODY, x: 4, y: 14 },
      { rows: HEAD_BLINK, x: 15, y: 11 },
      { rows: TAIL_CURLED, x: 3, y: 19 },
    ]),
  ],
};

export type FrameName = keyof typeof FRAMES;

/** Paints one frame onto a canvas sized GRID_W x GRID_H. */
export function drawFrame(ctx: CanvasRenderingContext2D, frame: string[]) {
  ctx.clearRect(0, 0, GRID_W, GRID_H);
  frame.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      const color = PALETTE[ch];
      if (!color) return;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    });
  });
}
