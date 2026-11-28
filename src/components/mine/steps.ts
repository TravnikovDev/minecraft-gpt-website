// The mine, step by step: the block maps and the notes of the mine explorer.
// The numbers are the ones in the bot's src/skills/mine.ts.

export type Bounds = [number, number, number, number];

export interface Cell {
  x: number;
  y: number;
  kind: string;
  label?: string;
  z?: number;
}

export interface MapLabel {
  x: number;
  y: number;
  text: string;
}

export interface BotMark {
  x: number;
  y: number;
  label?: string;
  /** Drawn two blocks tall (side views). */
  tall?: boolean;
}

export interface Scene {
  cells: Cell[];
  labels?: MapLabel[];
  bot?: BotMark;
  /** Side views: y grows upward. */
  flipY?: boolean;
  bounds?: Bounds;
}

export interface StepContext {
  /** The sleeve length the slider shows. */
  len: number;
  /** "Show what goes wrong" is ticked. */
  wrong: boolean;
}

export interface Step {
  id: string;
  nav: string;
  title: string;
  body: string;
  facts?: [string, string][];
  list?: string[];
  example?: string;
  /** Names in the bot's code that hold this step's rules. */
  code?: string;
  /** Length of the step's animation, in ms. */
  anim?: number;
  /** The step shows the sleeve-length slider. */
  len?: boolean;
  /** Label of the "show what goes wrong" box, if the step has one. */
  wrong?: string;
  zoom?: Bounds;
  build: (t: number, ctx: StepContext) => Scene;
}

export interface Kind {
  /** Colour token, or null for an outline only. */
  fill: string | null;
  text: string;
  dash?: boolean;
  outline?: string;
  dots?: boolean;
  mark?: string;
}

// Block kinds: fill, how they're drawn, and the legend text
export const KIND: Record<string, Kind> = {
  stairs: { fill: "stairs", text: "Stairs (5 high)" },
  stairsDown: { fill: "stairs", dash: true, text: "Stairs on down (under the floor)" },
  stairBlock: { fill: "cobble", text: "Cobblestone stair block" },
  room: { fill: "room", text: "Room (3 × 3, 3 high)" },
  end: { fill: "room", mark: "s", text: "Stairs' end" },
  table: { fill: "wood", mark: "T", text: "Crafting table" },
  furnace: { fill: "cobble", mark: "F", text: "Furnace, under the floor's sign" },
  sleeve: { fill: "air", text: "Sleeve (1 wide, 3 high)" },
  poke: { fill: "poke", text: "Pokehole (5 long, 1 wide, 3 high)" },
  ghost: { fill: null, outline: "muted", dash: true, text: "Planned, not dug yet" },
  water: { fill: "water", text: "Water" },
  plug: { fill: "cobble", text: "Plug (cobblestone)" },
  wall: { fill: "cobble", dots: true, text: "Wall built across a gap" },
  seal: { fill: "cobble", text: "Seal to the outside (cobblestone)" },
  ore: { fill: "ore", dots: true, text: "Ore" },
  cut: { fill: "cut", text: "Cut by a walk (never allowed)" },
  gather: { fill: "poke", outline: "accent", text: "Dug to reach ore (allowed)" },
  hole: { fill: "cave", text: "Hole in the sleeve floor" },
  mend: { fill: "mend", text: "Floor mended (1 block)" },
  gravel: { fill: "gravel", dots: true, text: "Gravel" },
  sky: { fill: "sky", text: "Open to the sky (canyon)" },
  cave: { fill: "cave", text: "Cave (stays open)" },
  shelter: { fill: "room", text: "Shelter" },
  stop: { fill: "cut", text: "Tunnel stops here" },
};

// ---------- the floor plan ----------
const POKE_EVERY = 3;
const POKE_LENGTH = 5;
export const ARM_LENGTH = 50;

interface Arm {
  name: string;
  bx: number;
  by: number;
  dx: number;
  dy: number;
  order: number;
}

// x: along the stairs (forward is +x), y: across (right is +y). The stairs end at (0, 0).
const ARMS: Arm[] = [
  { name: "forward", bx: 2, by: 1, dx: 1, dy: 0, order: 1 },
  { name: "right", bx: 1, by: 1, dx: 0, dy: 1, order: 2 },
  { name: "left", bx: 1, by: -1, dx: 0, dy: -1, order: 3 },
  { name: "back", bx: 0, by: -1, dx: -1, dy: 0, order: 4 },
];
const cap = (s: string): string => s[0].toUpperCase() + s.slice(1);
const ORDINAL = ["1st", "2nd", "3rd", "4th"];

interface PlanOptions {
  stairsBack?: number;
  stairsOn?: boolean;
  pokeLen?: (arm: string, k: number) => number;
}

/** Cells of one floor: stairs in, the room, each sleeve dug `lenOf(arm)` blocks, its pokeholes. */
function floorPlan(lenOf: (arm: string) => number, opts: PlanOptions = {}): Cell[] {
  const cells: Cell[] = [];
  const add = (x: number, y: number, kind: string, label: string, z = 1): void => {
    cells.push({ x, y, kind, label, z });
  };
  const stairsBack = opts.stairsBack ?? 20;
  for (let a = -stairsBack; a <= -1; a++) add(a, 0, "stairs", `Stairs, step ${20 + a + 1} of 20 from the shelter (the floor is step 20)`, 3);
  if (opts.stairsOn !== false) for (let a = 3; a <= 12; a++) add(a, 0, "stairsDown", `Stairs on down to the next floor: ${a - 2} of 10 blocks deeper`, 0);
  for (let a = 0; a <= 2; a++) {
    for (let c = -1; c <= 1; c++) {
      if (a === 0 && c === 0) add(a, c, "end", "The stairs end here, in the middle of the room's back side", 2);
      else if (a === 2 && c === -1) add(a, c, "table", "Crafting table, in the room's front-left corner: on no sleeve's way", 2);
      else if (a === 0 && c === 1) add(a, c, "furnace", "Furnace, in the back-right corner, under the sign that names the floor", 2);
      else add(a, c, "room", "Room: 3 × 3, 3 high, ahead of the stairs' end", 2);
    }
  }
  for (const arm of ARMS) {
    const length = lenOf(arm.name);
    if (length <= 0) continue;
    for (let k = 1; k <= length; k++) {
      const x = arm.bx + arm.dx * k;
      const y = arm.by + arm.dy * k;
      add(x, y, "sleeve", `${cap(arm.name)} sleeve, block ${k} of 50 (1 wide, 3 high)`, 2);
      if (k % POKE_EVERY !== 0) continue;
      const pokeLen = opts.pokeLen ? opts.pokeLen(arm.name, k) : POKE_LENGTH;
      for (const side of [1, -1]) {
        const px = -arm.dy * side;
        const py = arm.dx * side;
        for (let p = 1; p <= pokeLen; p++) {
          const cx = x + px * p;
          const cy = y + py * p;
          // Where a pokehole meets the stairs' shell, it stops (the stairs are never cut)
          if (cy === 0 && ((arm.name === "back" && k <= 3) || (arm.name === "forward" && x <= 6))) {
            add(cx, cy, "stop", `Pokehole stops: the stairs' walls are never cut (${arm.name} sleeve, block ${k})`, 4);
            break;
          }
          const under = cy === 0 && arm.name === "back" ? " (passes under the stairs here)" : cy === 0 && arm.name === "forward" ? " (passes over the stairs going down)" : "";
          add(cx, cy, "poke", `Pokehole off the ${arm.name} sleeve at block ${k}: ${p} of 5${under}`, arm.name === "back" && cy === 0 ? 1 : 3);
        }
      }
    }
  }
  return cells;
}

function armLabels(total: number, lenOf?: (arm: string) => number): MapLabel[] {
  const out: MapLabel[] = [];
  for (const a of ARMS) {
    const k = lenOf ? lenOf(a.name) : total;
    if (k <= 0) continue;
    out.push({ x: a.bx + a.dx * (k + 2.4), y: a.by + a.dy * (k + 2.4), text: `${a.order} ${a.name} · ${k}` });
  }
  return out;
}

// Side view of the stairs: x along, y = height. The shelter stands at y 68 in the example,
// so the 1st floor is 20 down and each floor after it 10 deeper.
const floorY = (n: number): number => 48 - 10 * n;

function sideStairs(t: number, floors: number): Scene {
  const cells: Cell[] = [];
  const hubs = [20, 32, 44, 56].slice(0, floors);
  const last = hubs[hubs.length - 1] + 3;
  const shown = Math.max(1, Math.round(t * last));
  let y = 68;
  for (let x = -4; x <= -1; x++) for (let h = 68; h <= 70; h++) cells.push({ x, y: h, kind: "shelter", label: "The shelter (at y 68 in this example)", z: 1 });
  for (let i = 0; i <= Math.min(shown, last); i++) {
    const hub = hubs.find((h) => i - h >= 0 && i - h <= 2);
    const flat = hub !== undefined && i - hub >= 1;
    if (i > 0 && !flat) y -= 1;
    const floorIdx = hubs.indexOf(i);
    for (let h = 0; h < 5; h++) cells.push({ x: i, y: y + h, kind: "stairs", label: `Step ${i}: feet at y ${y}${floorIdx >= 0 ? ` (${ORDINAL[floorIdx]} floor)` : ""}`, z: 2 });
    cells.push({ x: i, y: y - 1, kind: "stairBlock", label: `Step ${i}'s floor (a cobblestone stair block once paved)`, z: 2 });
    if (hub !== undefined) {
      const fy = floorY(hubs.indexOf(hub));
      for (let h = 0; h < 3; h++) cells.push({ x: i, y: fy + h, kind: "room", label: `${ORDINAL[hubs.indexOf(hub)]} floor's room (y ${fy})`, z: 3 });
    }
  }
  const labels: MapLabel[] = [{ x: -2.5, y: 72, text: "shelter, y 68" }];
  hubs.forEach((h, n) => {
    if (shown >= h) labels.push({ x: h + 1, y: floorY(n) + 5.6, text: `${ORDINAL[n]} floor · y ${floorY(n)}` });
  });
  return { cells, labels, flipY: true };
}

// End-on sections: stairs, sleeve, pokehole, room
function sections(): Scene {
  const cells: Cell[] = [];
  const parts = [
    { x0: 0, w: 1, h: 5, kind: "stairs", name: "stairs", label: "Stairs: 1 wide, 5 high" },
    { x0: 4, w: 1, h: 3, kind: "sleeve", name: "sleeve", label: "Sleeve: 1 wide, 3 high" },
    { x0: 8, w: 1, h: 3, kind: "poke", name: "pokehole", label: "Pokehole: 1 wide, 3 high" },
    { x0: 12, w: 3, h: 3, kind: "room", name: "room", label: "Room: 3 wide, 3 high" },
  ];
  for (const p of parts) {
    for (let x = 0; x < p.w; x++) for (let y = 0; y < p.h; y++) cells.push({ x: p.x0 + x, y, kind: p.kind, label: p.label, z: 2 });
    if (p.name === "stairs") cells.push({ x: p.x0, y: -1, kind: "stairBlock", label: "The step's stair block", z: 2 });
  }
  const labels = parts.map((p) => ({ x: p.x0 + p.w / 2 - 0.5, y: p.h + 0.9, text: `${p.name} · ${p.w}×${p.h}` }));
  return { cells, labels, flipY: true, bot: { x: 4, y: 0, tall: true, label: "The bot: 2 blocks tall" }, bounds: [-2, -2, 16, 7] };
}

function sideGravel(t: number): Scene {
  const cells: Cell[] = [];
  for (let x = 0; x <= 10; x++) for (let y = 0; y < 3; y++) cells.push({ x, y, kind: x <= 7 ? "sleeve" : "ghost", label: x <= 7 ? `Sleeve, block ${x + 1} (seen from the side)` : "Sleeve, still to dig", z: 1 });
  // Gravel fell 2 high into block 8 and more sits in the roof over it
  const topDug = t > 0.3;
  const bottomDug = t > 0.55;
  if (!topDug) cells.push({ x: 7, y: 1, kind: "gravel", label: "Gravel fallen in (top): dug first", z: 3 });
  if (!bottomDug) cells.push({ x: 7, y: 0, kind: "gravel", label: "Gravel fallen in (bottom): dug next", z: 3 });
  for (const y of [3, 4]) cells.push({ x: 7, y, kind: "gravel", label: "Gravel still in the rock above", z: 1 });
  const botX = t < 0.7 ? 6 : 7 + Math.min(3, Math.round((t - 0.7) * 10));
  if (t > 0.75) for (let x = 8; x <= botX; x++) for (let y = 0; y < 3; y++) cells.push({ x, y, kind: "sleeve", label: "Sleeve, dug on", z: 2 });
  return { cells, labels: [{ x: 7, y: 5.6, text: "gravel" }], flipY: true, bot: { x: botX, y: 0, tall: true, label: "The bot" }, bounds: [-1, -2, 12, 7] };
}

// A sleeve meeting caves: a pokehole plugged, a short gap crossed as a tube, a big cave ending it
function caves(t: number): Scene {
  const cells: Cell[] = [];
  for (let x = 2; x <= 4; x++) for (let y = -6; y <= -3; y++) cells.push({ x, y, kind: "cave", label: "A cave pocket beside the sleeve", z: 1 });
  for (let x = 6; x <= 9; x++) for (let y = -4; y <= 4; y++) cells.push({ x, y, kind: "cave", label: "A cave crossing the sleeve's line: 4 blocks wide (under 7)", z: 1 });
  for (let x = 15; x <= 22; x++) for (let y = -6; y <= 6; y++) cells.push({ x, y, kind: "cave", label: "A big cave (7 blocks or more across)", z: 1 });
  const k = Math.max(1, Math.min(14, Math.round(t * 16)));
  cells.push({ x: 0, y: 0, kind: "room", label: "Room", z: 2 });
  for (let x = 1; x <= k; x++) {
    cells.push({ x, y: 0, kind: "sleeve", label: `Sleeve, block ${x}`, z: 3 });
    if (x >= 6 && x <= 9) {
      cells.push({ x, y: -1, kind: "wall", label: "Wall built across the gap (the floor and roof are built too)", z: 3 });
      cells.push({ x, y: 1, kind: "wall", label: "Wall built across the gap (the floor and roof are built too)", z: 3 });
    }
  }
  if (k >= 3) {
    // The pokehole to the left meets the cave pocket after 2 blocks; the one to the right is whole
    for (let p = 1; p <= 2; p++) cells.push({ x: 3, y: -p, kind: "poke", label: `Pokehole: ${p} of 5`, z: 3 });
    cells.push({ x: 3, y: -3, kind: "plug", label: "The pokehole met a cave: it ends here and the opening is filled", z: 4 });
    for (let p = 1; p <= 5; p++) cells.push({ x: 3, y: p, kind: "poke", label: `Pokehole: ${p} of 5`, z: 3 });
  }
  if (k >= 12) for (const side of [1, -1]) for (let p = 1; p <= 5; p++) cells.push({ x: 12, y: side * p, kind: "poke", label: `Pokehole: ${p} of 5`, z: 3 });
  const labels: MapLabel[] = [];
  if (k >= 3) labels.push({ x: 3, y: -7.2, text: "pokehole plugged" });
  if (k >= 9) labels.push({ x: 7.5, y: 5.4, text: "short gap: a closed tube" });
  if (t > 0.92) {
    cells.push({ x: 15, y: 0, kind: "plug", label: "A big cave: the sleeve ends at its edge and its face is plugged", z: 4 });
    labels.push({ x: 17.5, y: -7.2, text: "big cave: the sleeve ends" });
  }
  return { cells, labels, bot: { x: k, y: 0, label: "The bot" } };
}

export const STEPS: Step[] = [
  {
    id: "overview",
    nav: "The whole floor",
    len: true,
    title: "One floor, all of it",
    body: "Every floor of the mine has the same shape. The stairs from the shelter end in a 3 × 3 room. Four sleeves leave the room, each 50 blocks long. Every 3rd block of a sleeve has a pokehole on both sides, 5 blocks long. Use the slider to shrink the sleeves and see the shape up close; point at any block to name it.",
    facts: [
      ["Sleeves", "4, each 50 long, 1 wide, 3 high"],
      ["Pokeholes", "every 3rd block, both sides, 5 long, 1 wide, 3 high"],
      ["Room", "3 × 3, 3 high, with a crafting table and a furnace"],
      ["Stairs", "1 wide, 5 high, 1 forward and 1 down per step"],
      ["Floors", "the 1st 20 steps down, then every 10 blocks deeper"],
    ],
    example: "With the shelter's back door at y 68, the 1st floor is at y 48 and the 2nd at y 38.",
    code: "floorCells, sleeveBase, POKE_EVERY, POKE_LENGTH, ARM_LENGTH",
    build: (_t, ctx) => ({ cells: floorPlan(() => ctx.len), labels: armLabels(ctx.len) }),
  },
  {
    id: "stairs",
    nav: "The stairs",
    anim: 2600,
    title: "The stairs: a diagonal, 5 high",
    body: "From the shelter's back wall the stairs go down one block forward and one block down per step. They are 5 high, so a cobblestone stair block fits on each step with room to walk. Every step is a closed tube: floor, side walls and roof are kept solid, and where the stairs cross a cave the gaps are filled on the way down. Every trip starts by checking the whole staircase and filling what's open; with stairs still open, there's no mining below them that trip.",
    facts: [
      ["Per step", "1 forward, 1 down"],
      ["Height", "5 blocks; lower near the surface, so 2 blocks of ground stay over them"],
      ["To the 1st floor", "20 steps"],
      ["Paving", "once it owns 200 cobblestone: one stair block per bare step"],
      ["Blocked going down", "the stairs turn: right, then left"],
      ["Lowest floor", "never below y -54 (just over bedrock)"],
    ],
    example: "The way in is always by the shelter and down its own stairs, never a shaft dug down from the grass.",
    code: "stepAt, stepShell, paveMineStairs",
    build: (t) => sideStairs(t, 1),
  },
  {
    id: "room",
    nav: "The room",
    zoom: [-7, -6, 12, 6],
    title: "The room at the bottom of the stairs",
    body: "The stairs end in the middle of the room's back side, so the room's middle stays free to cross from sleeve to sleeve. The room is 3 × 3 and 3 high. A sign on its right wall names the floor. A crafting table stands in the front-left corner and a furnace in the back-right one, under the sign, so the bot crafts and smelts down there instead of walking home. The stairs to the next floor carry on across the room flat and go down from its front side.",
    facts: [
      ["Size", "3 × 3, 3 high"],
      ["Stairs' end", "middle of the back side (marked s)"],
      ["Crafting table", "front-left corner (marked T)"],
      ["Furnace", "back-right corner, under the sign (marked F)"],
      ["Sign", "\"1st floor\", \"2nd floor\"…"],
    ],
    code: "digFloorRoom, ROOM_CELLS",
    build: () => ({
      cells: floorPlan(() => 3, { stairsBack: 7 }).filter((c) => c.kind !== "poke" && c.kind !== "stop"),
      labels: [
        { x: 1, y: -2.3, text: "room 3 × 3" },
        { x: -4, y: 0.9, text: "stairs from the shelter" },
        { x: 8, y: -0.9, text: "stairs on down" },
      ],
    }),
  },
  {
    id: "sleeves",
    nav: "Four sleeves",
    anim: 4200,
    len: true,
    title: "Four sleeves, 50 blocks each",
    body: "Four sleeves leave the room, dug in this order: forward, right, left, back. Left and right leave from the room's middle line. The back sleeve runs along the room's left row, back beside the stairs; the forward sleeve along its right row. Iron comes first: once one sleeve of a floor is done, if the bot is still short of iron for an iron pickaxe and an iron sword, or has under 32 coal, it goes on down to the next floor instead of that floor's other sleeves.",
    facts: [
      ["Order", "forward → right → left → back"],
      ["Length", "50 blocks"],
      ["Size", "1 wide, 3 high"],
      ["Stopped", "by water, lava or a big cave: that sleeve is done, the next one starts"],
      ["Iron first", "one sleeve, then deeper, until it has its iron and 32 coal"],
    ],
    code: "nextArm, armDirection, digStraightTunnel",
    build: (t, ctx) => {
      const total = ctx.len;
      const seg = Math.min(3.999, t * 4);
      const lenOf = (name: string): number => {
        const o = (ARMS.find((a) => a.name === name)?.order ?? 1) - 1;
        return seg >= o + 1 ? total : seg > o ? Math.round(total * (seg - o)) : 0;
      };
      return { cells: floorPlan(lenOf, { pokeLen: () => 0 }), labels: armLabels(total, lenOf) };
    },
  },
  {
    id: "pokeholes",
    nav: "Pokeholes",
    anim: 3600,
    zoom: [-1, -7, 20, 8],
    title: "Pokeholes every 3rd block",
    body: "Along every sleeve, at every 3rd block, the bot digs a pokehole to each side: 1 wide, 3 high, 5 long. Pokeholes show it the rock between the sleeves, so it sees far more ore for the same digging. Where a pokehole would run into the stairs' walls, it stops: the stairs are never cut.",
    facts: [
      ["Every", "3rd block of the sleeve"],
      ["Sides", "both"],
      ["Size", "5 long, 1 wide, 3 high"],
      ["Restored?", "no: a pokehole's floor and roof are never mended"],
    ],
    code: "branchMineSteps",
    build: (t) => {
      const k = Math.max(1, Math.round(t * 15));
      return {
        cells: floorPlan((a) => (a === "forward" ? k : 0), { stairsBack: 1 }),
        labels: [
          { x: 6.5, y: 7.2, text: "every 3rd block" },
          { x: 14, y: -5.8, text: "5 long" },
        ],
      };
    },
  },
  {
    id: "heights",
    nav: "Heights",
    title: "How high each part is",
    body: "Seen end-on, each part has its own size. The stairs are 5 high for the stair blocks. Sleeves, pokeholes and the room are 3 high. Everything is 1 wide except the room. The bot is 2 blocks tall, so a 3-high tunnel leaves a block over its head for gravel to fall into before it hits the bot.",
    facts: [
      ["Stairs", "1 wide, 5 high (+ the stair block)"],
      ["Sleeve", "1 wide, 3 high"],
      ["Pokehole", "1 wide, 3 high"],
      ["Room", "3 wide, 3 high"],
      ["Bot", "2 blocks tall"],
    ],
    code: "STAIR_HEADROOM, SLEEVE_HEIGHT, POKE_HEIGHT, ROOM_HEIGHT",
    build: () => sections(),
  },
  {
    id: "digging",
    nav: "Digging cleanly",
    anim: 5200,
    zoom: [-1, -7, 16, 8],
    wrong: "Show what careless walks would cut",
    title: "Dug from inside, no shortcuts",
    body: "A tunnel is dug column by column from inside itself. Before each column the bot steps back into the last block it dug and digs the next one from there. No walk (to a dropped item, to the next block) may break a wall, floor or roof block of the mine. Without that rule, walks cut their own shortcuts between the pokeholes and the floor turns into a maze. Tick the box to see what that looks like.",
    facts: [
      ["Digs", "one column of 3 at a time, from the last block it dug"],
      ["Walks", "never break the mine's walls, floors or roofs"],
      ["Drops", "picked up without digging"],
      ["Torches", "left up when it passes them"],
    ],
    code: "digStraightTunnel, wallsMine, collectDrops",
    build: (t, ctx) => {
      const k = Math.max(1, Math.min(13, Math.round(t * 13)));
      const cells = floorPlan((a) => (a === "forward" ? k : 0), { stairsBack: 1, pokeLen: (_a, kk) => (kk <= k - 1 ? 5 : 0) });
      if (ctx.wrong) {
        for (const [x, y] of [[6, 2], [6, 3], [7, 3], [9, -2], [10, -2], [10, -3], [12, 3], [13, 3], [13, 4], [4, -1], [11, 2]]) {
          cells.push({ x, y, kind: "cut", label: "Cut by a walk going round: never allowed", z: 5 });
        }
      }
      return {
        cells,
        bot: { x: 2 + Math.max(0, k - 1), y: 1, label: "The bot: in the last block it dug" },
        labels: [{ x: 2 + k + 0.5, y: -0.4, text: "next column" }],
      };
    },
  },
  {
    id: "ore",
    nav: "Ore it uncovers",
    anim: 5000,
    zoom: [-1, -6, 15, 8],
    title: "Ore is mined as it's uncovered",
    body: "After each column of a sleeve or a pokehole is dug, every ore block touching it and the vein behind it (up to 8 blocks, within reach) is mined standing in the tunnel. Reaching ore it can see is the one time a walk may dig through a wall. A hole left in a sleeve's or the room's floor is filled at once, one block per hole. Ore its pickaxe can't mine yet (diamond with a stone pickaxe) is left and taken on a later trip.",
    facts: [
      ["When", "after every column, before anything is sealed"],
      ["Vein", "up to 8 blocks behind the block it sees"],
      ["Walls", "may be dug through only to reach ore"],
      ["Afterwards", "sleeve and room floor holes filled, 1 block each"],
      ["Not restored", "pokeholes, roofs, walls"],
    ],
    code: "mineExposedOres, mineOresInSight, mendFloor",
    build: (t) => {
      const cells = floorPlan((a) => (a === "forward" ? 12 : 0), { stairsBack: 1 });
      if (t > 0.2) cells.push({ x: 7, y: 2, kind: "gather", label: "Dug through the wall to reach the ore (allowed only for ore)", z: 5 });
      for (const [x, y] of [[7, 3], [8, 3], [8, 4]]) {
        cells.push({ x, y, kind: t > 0.55 ? "gather" : "ore", label: t > 0.55 ? "Where the ore was (mined)" : "Iron ore, seen from the sleeve", z: 5 });
      }
      if (t > 0.65) cells.push({ x: 8, y: 1, kind: t > 0.85 ? "mend" : "hole", label: t > 0.85 ? "Sleeve floor mended with one block" : "Hole the gathering left in the sleeve floor", z: 6 });
      const at = t < 0.2 ? { x: 7, y: 1 } : t < 0.55 ? { x: 7, y: 2 } : { x: 8, y: 1 };
      return { cells, bot: { ...at, label: "The bot" }, labels: [{ x: 8.5, y: 5.4, text: "iron ore" }] };
    },
  },
  {
    id: "caves",
    nav: "Caves",
    anim: 5200,
    zoom: [-1, -8, 23, 8],
    title: "Caves the tunnels meet",
    body: "A pokehole that meets a cave ends at that block, and the opening is filled with cobblestone; it counts as finished and the sleeve goes on. A sleeve crosses a short gap, under 7 blocks of cave, as a closed tube: floor, both walls and the roof are built as it goes. At a big cave the sleeve ends at the cave's edge with its face plugged. Before plugging, ore it can see in the cave within reach is mined from inside the tunnel. It never steps into the cave.",
    facts: [
      ["Pokehole meets a cave", "ends there, the opening filled"],
      ["Gap under 7 blocks", "crossed as a closed tube"],
      ["Big cave", "the sleeve ends at its edge, plugged"],
      ["Plugs", "remembered; broken ones are put back every trip"],
      ["Caves themselves", "left open (only openings to the sky are sealed)"],
    ],
    code: "BIG_CAVE, VEIN_MAX",
    build: (t) => caves(t),
  },
  {
    id: "water",
    nav: "Water and lava",
    anim: 4600,
    zoom: [-1, -6, 18, 6],
    wrong: "Show a tunnel pushed into the lake",
    title: "Water and lava: plug it, never dig into it",
    body: "Water only in a wall beside the tunnel is plugged with a block and the tunnel goes on. Water or lava in the block it would dig next means a pool or a lake: the bot fills that face and the sleeve ends there, marked blocked. It never digs a block with water or lava at its sides or on top, and never pushes a tube through water. Water at the next stair step makes the stairs turn.",
    facts: [
      ["Water in a wall", "plugged, the tunnel goes on"],
      ["Water or lava ahead", "face filled, the sleeve ends (blocked)"],
      ["Lava down in a gap", "no bridge over it: the tunnel ends there"],
      ["Never", "breaks a block with water or lava behind it"],
    ],
    code: "intoWater, plugLiquids, tunnelBlocked",
    build: (t, ctx) => {
      const cells: Cell[] = [];
      for (let x = 9; x <= 16; x++) for (let y = -4; y <= 4; y++) cells.push({ x, y, kind: "water", label: "Underground lake", z: 1 });
      cells.push({ x: 4, y: -1, kind: t > 0.3 ? "plug" : "water", label: t > 0.3 ? "Water in the wall: plugged, the tunnel goes on" : "Water in the sleeve's wall", z: 3 });
      const k = Math.min(8, Math.round(t * 10));
      for (let x = 0; x <= k; x++) cells.push({ x, y: 0, kind: x === 0 ? "room" : "sleeve", label: x === 0 ? "Room" : `Sleeve, block ${x}`, z: 2 });
      if (t > 0.8) cells.push({ x: 9, y: 0, kind: "plug", label: "Water ahead: the face is filled and the sleeve ends here", z: 4 });
      if (ctx.wrong) {
        for (let x = 9; x <= 12; x++) {
          cells.push({ x, y: 0, kind: "cut", label: "Never: a tube pushed into the lake", z: 6 });
          cells.push({ x, y: -1, kind: "plug", label: "Never: a tube wall in the lake", z: 6 });
          cells.push({ x, y: 1, kind: "plug", label: "Never: a tube wall in the lake", z: 6 });
        }
      }
      return { cells, bot: { x: Math.max(1, k), y: 0, label: "The bot" }, labels: t > 0.8 ? [{ x: 9.5, y: -4.8, text: "sleeve ends: blocked" }] : [] };
    },
  },
  {
    id: "gravel",
    nav: "Gravel",
    anim: 4000,
    title: "Gravel that falls in is dug out",
    body: "Gravel and sand fall into a tunnel from above. Before giving up on reaching a sleeve's end, the bot digs out what fell in: nearest first, each column from the top down. Then it walks in and carries on. Gravel falling onto its head is dug out at once by a reflex.",
    facts: [
      ["Order", "nearest column first, top block first"],
      ["Then", "walks in again and digs on"],
      ["On its head", "a reflex digs it out at once"],
    ],
    code: "digOutFallen",
    build: (t) => sideGravel(t),
  },
  {
    id: "sealed",
    nav: "Closed to outside",
    zoom: [-6, -14, 20, 10],
    title: "Closed to the outside",
    body: "Where a room, sleeve or pokehole opens into air that reaches the sky (a canyon, a ravine), the opening is blocked with cobblestone, at the start of every trip and after every stretch it digs. Caves that stay underground are left open. It only looks after the blocks it has really dug; planned tunnels it hasn't dug yet are left alone.",
    facts: [
      ["Sealed", "openings to air that reaches the sky"],
      ["Left open", "caves that stay underground"],
      ["Looked after", "only blocks it has dug"],
      ["Not looked after", "planned tunnels, the far side of water"],
    ],
    code: "sealMineFromOutside, outsideOpenings, floorsAsDug",
    build: () => {
      const dug: Record<string, number> = { forward: 12, right: 6, left: 9, back: 4 };
      const cells = floorPlan((a) => dug[a], { stairsBack: 5 });
      for (const arm of ARMS) {
        for (let k = dug[arm.name] + 1; k <= dug[arm.name] + 5; k++) {
          cells.push({ x: arm.bx + arm.dx * k, y: arm.by + arm.dy * k, kind: "ghost", label: `${cap(arm.name)} sleeve, planned (not dug: not looked after)`, z: 1 });
        }
      }
      for (let x = 6; x <= 11; x++) for (let y = 7; y <= 9; y++) cells.push({ x, y, kind: "sky", label: "Canyon: open to the sky", z: 1 });
      cells.push({ x: 8, y: 6, kind: "seal", label: "Opening to the canyon: sealed with cobblestone", z: 4 });
      for (let x = 10; x <= 13; x++) for (let y = -9; y <= -7; y++) cells.push({ x, y, kind: "cave", label: "Cave (stays underground): left open", z: 1 });
      return {
        cells,
        labels: [
          { x: 8.5, y: 10.2, text: "canyon → sealed" },
          { x: 11.5, y: -10.2, text: "cave → left open" },
        ],
      };
    },
  },
  {
    id: "deeper",
    nav: "Deeper floors",
    anim: 3000,
    title: "A floor every 10 blocks deeper",
    body: "From each floor the stairs go on 10 blocks deeper to the next one, with the same room, sleeves and pokeholes. If water, lava or something built blocks the way down, the stairs turn: right, then left, from the floor they came down from, then one floor higher. With every way down blocked, or at the bottom, it digs side routes off its lowest floor's sleeves instead: every 3 blocks, 10 long.",
    facts: [
      ["1st floor", "20 steps down"],
      ["Then", "every 10 blocks deeper"],
      ["Blocked", "the stairs turn right, then left"],
      ["Bottom", "never below y -54"],
      ["No way deeper", "side routes off the lowest floor, 10 long"],
    ],
    example: "With the shelter at y 68: floors at y 48, 38, 28 and 18.",
    code: "hubStep, LEVEL_STEP, turnStairs",
    build: (t) => sideStairs(t, 4),
  },
  {
    id: "safety",
    nav: "Safety rules",
    len: true,
    title: "Rules it keeps in the mine",
    body: "These rules hold on every trip, on every floor.",
    list: [
      "Goes down only with enough health (12 of 20 or more) and food to eat.",
      "Hurt below 10 health in the mine: the trip ends and it climbs out by its own stairs to heal.",
      "Out of the mine by its own stairs, never a new way dug up through the rock.",
      "Never breaks a block with water or lava at its sides or on top (only the drowning reflex, digging up for air, may).",
      "A trip ends only for low food or a full bag. Dusk doesn't pull it out: down in its mine it's home for the night.",
      "Walled in for 2 minutes: for 5 minutes it may break the cobblestone and dirt it put down beside its own tunnels to get out.",
      "Carries 3 spare pickaxes.",
    ],
    code: "fitForTheMine, hurtInTheMine, climbMineStairs, walledIn",
    build: (_t, ctx) => ({ cells: floorPlan(() => ctx.len), labels: armLabels(ctx.len) }),
  },
];
