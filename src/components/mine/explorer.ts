// The mine explorer: a block map with steps, drawn on a canvas. Plain DOM
// code with no framework, mounted into an element by MineExplorer.tsx.
// Colours come from the --m-* variables of the `.mine` rules in globals.css.

import { ARM_LENGTH, KIND, STEPS, type Cell, type Scene, type Step } from "./steps";

const TOKENS = ["panel", "ink", "muted", "line", "accent", "rock", "rock-dot", "air", "stairs", "room", "poke", "water", "ore", "cobble", "gravel", "cut", "mend", "sky", "cave", "bot", "wood", "label-bg"];

const TEMPLATE = `
<div class="mine-steps" role="tablist" aria-label="Steps"></div>
<div class="mine-main">
  <div class="mine-stage">
    <div class="mine-canvas-box">
      <canvas aria-label="Block map of this step"></canvas>
      <div class="mine-tip" hidden></div>
    </div>
    <div class="mine-ctrl">
      <button type="button" data-act="prev">&larr; Back</button>
      <button type="button" data-act="next" class="primary">Next &rarr;</button>
      <button type="button" data-act="play">&#9654; Replay</button>
      <label data-wrap="len" hidden>Sleeve length <input type="range" min="6" max="${ARM_LENGTH}" value="${ARM_LENGTH}" data-input="len"> <span class="mine-count" data-out="len">${ARM_LENGTH}</span></label>
      <label data-wrap="wrong" hidden><input type="checkbox" data-input="wrong"> <span data-out="wrong"></span></label>
      <span class="mine-spacer"></span>
      <span class="mine-count" data-out="where"></span>
    </div>
    <div class="mine-legend"></div>
  </div>
  <aside class="mine-notes" aria-live="polite"></aside>
</div>`;

interface View {
  s: number;
  bx0: number;
  by0: number;
  by1: number;
  ox: number;
  oy: number;
  flip: boolean;
  top: Map<string, { label?: string; kind: string }>;
}

/** Builds the explorer inside `root`. Returns a function that takes it down again. */
export function mountMineExplorer(root: HTMLElement, sourceLink?: string): () => void {
  root.innerHTML = TEMPLATE;
  const q = <T extends HTMLElement>(sel: string): T => root.querySelector(sel) as T;
  const nav = q<HTMLDivElement>(".mine-steps");
  const cv = q<HTMLCanvasElement>("canvas");
  const tip = q<HTMLDivElement>(".mine-tip");
  const legendEl = q<HTMLDivElement>(".mine-legend");
  const notesEl = q<HTMLElement>(".mine-notes");
  const prevBtn = q<HTMLButtonElement>('[data-act="prev"]');
  const nextBtn = q<HTMLButtonElement>('[data-act="next"]');
  const playBtn = q<HTMLButtonElement>('[data-act="play"]');
  const lenInput = q<HTMLInputElement>('[data-input="len"]');
  const wrongInput = q<HTMLInputElement>('[data-input="wrong"]');
  const ctx = cv.getContext("2d");
  if (!ctx) return () => {};
  const abort = new AbortController();
  const on = { signal: abort.signal };

  const C: Record<string, string> = {};
  let fontLabel = "monospace";
  const readColours = (): void => {
    const cs = getComputedStyle(root);
    for (const t of TOKENS) C[t] = cs.getPropertyValue("--m-" + t).trim();
    fontLabel = cs.getPropertyValue("--m-font-label").trim() || "monospace";
  };

  let cur = 0;
  let t = 1;
  let playing = false;
  let startAt = 0;
  let view: View | null = null;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const stepCtx = (): { len: number; wrong: boolean } => ({ len: Number(lenInput.value), wrong: wrongInput.checked });

  function bounds(step: Step, sc: Scene): [number, number, number, number] {
    if (sc.bounds) return sc.bounds;
    if (step.zoom) return step.zoom;
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const c of sc.cells) {
      x0 = Math.min(x0, c.x);
      y0 = Math.min(y0, c.y);
      x1 = Math.max(x1, c.x);
      y1 = Math.max(y1, c.y);
    }
    for (const l of sc.labels ?? []) {
      x0 = Math.min(x0, l.x - 2);
      x1 = Math.max(x1, l.x + 2);
      y0 = Math.min(y0, l.y - 1);
      y1 = Math.max(y1, l.y + 1);
    }
    return [x0 - 2, y0 - 2, x1 + 2, y1 + 2];
  }

  function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function draw(): void {
    if (!ctx) return;
    readColours();
    const step = STEPS[cur];
    const scene = step.build(t, stepCtx());
    const dpr = window.devicePixelRatio || 1;
    const W = cv.clientWidth;
    const H = cv.clientHeight;
    if (W === 0 || H === 0) return;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const [bx0, by0, bx1, by1] = bounds(step, scene);
    const gw = bx1 - bx0 + 1;
    const gh = by1 - by0 + 1;
    const s = Math.max(2, Math.min((W - 16) / gw, (H - 16) / gh));
    const ox = (W - gw * s) / 2;
    const oy = (H - gh * s) / 2;
    const flip = Boolean(scene.flipY);
    const px = (x: number): number => ox + (x - bx0) * s;
    // The top edge of the block's square
    const py = (y: number): number => (flip ? oy + (by1 - y) * s : oy + (y - by0) * s);
    const top = new Map<string, { label?: string; kind: string }>();

    // Rock everywhere
    ctx.fillStyle = C.rock;
    ctx.fillRect(0, 0, W, H);
    if (s >= 7) {
      ctx.fillStyle = C["rock-dot"];
      for (let x = Math.floor(bx0) - 1; x <= bx1 + 1; x++) {
        for (let y = Math.floor(by0) - 1; y <= by1 + 1; y++) {
          if ((((x * 7 + y * 13) % 5) + 5) % 5 === 0) ctx.fillRect(px(x) + s * 0.3, py(y) + s * 0.3, s * 0.2, s * 0.2);
        }
      }
    }
    // Cells, lowest layer first
    const sorted: Cell[] = [...scene.cells].sort((a, b) => (a.z ?? 0) - (b.z ?? 0));
    for (const c of sorted) {
      const k = KIND[c.kind];
      if (!k) continue;
      const x = px(c.x);
      const y = py(c.y);
      if (k.fill) {
        ctx.fillStyle = C[k.fill];
        ctx.fillRect(x, y, s, s);
      }
      if (k.dash || k.outline) {
        ctx.save();
        ctx.strokeStyle = C[k.outline ?? "ink"];
        ctx.globalAlpha = k.fill ? 0.45 : 0.75;
        ctx.lineWidth = Math.max(1, s * 0.08);
        if (k.dash) ctx.setLineDash([Math.max(2, s * 0.25), Math.max(2, s * 0.2)]);
        ctx.strokeRect(x + 1, y + 1, s - 2, s - 2);
        ctx.restore();
      }
      if (k.dots && s >= 6) {
        ctx.fillStyle = c.kind === "ore" ? C.cut : C.rock;
        for (const [a, b] of [[0.25, 0.3], [0.6, 0.55], [0.35, 0.72], [0.7, 0.22]]) {
          ctx.fillRect(x + a * s, y + b * s, Math.max(1.5, s * 0.14), Math.max(1.5, s * 0.14));
        }
      }
      if (k.mark && s >= 10) {
        ctx.fillStyle = C.panel;
        ctx.font = `${Math.round(s * 0.95)}px ${fontLabel}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(k.mark, x + s / 2, y + s / 2);
      }
      if (c.kind === "stop" && s >= 5) {
        ctx.strokeStyle = C.panel;
        ctx.lineWidth = Math.max(1, s * 0.12);
        ctx.beginPath();
        ctx.moveTo(x + s * 0.25, y + s * 0.25);
        ctx.lineTo(x + s * 0.75, y + s * 0.75);
        ctx.moveTo(x + s * 0.75, y + s * 0.25);
        ctx.lineTo(x + s * 0.25, y + s * 0.75);
        ctx.stroke();
      }
      if (s >= 4 && c.kind !== "ghost") {
        ctx.strokeStyle = C.rock;
        ctx.globalAlpha = 0.3;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
        ctx.globalAlpha = 1;
      }
      top.set(`${c.x},${c.y}`, c);
    }
    // The bot
    if (scene.bot) {
      const b = scene.bot;
      const x = px(b.x);
      const y = py(b.y);
      ctx.fillStyle = C.bot;
      if (b.tall) {
        const yt = py(b.y + 1);
        ctx.fillRect(x + s * 0.22, yt + s * 0.05, s * 0.56, s * 1.95);
        ctx.fillStyle = C.panel;
        ctx.fillRect(x + s * 0.32, yt + s * 0.25, s * 0.12, s * 0.12);
        ctx.fillRect(x + s * 0.56, yt + s * 0.25, s * 0.12, s * 0.12);
        top.set(`${b.x},${b.y + 1}`, { label: b.label, kind: "bot" });
      } else {
        ctx.fillRect(x + s * 0.18, y + s * 0.18, s * 0.64, s * 0.64);
        ctx.fillStyle = C.panel;
        ctx.fillRect(x + s * 0.3, y + s * 0.34, s * 0.13, s * 0.13);
        ctx.fillRect(x + s * 0.57, y + s * 0.34, s * 0.13, s * 0.13);
      }
      top.set(`${b.x},${b.y}`, { label: b.label, kind: "bot" });
    }
    // Labels
    ctx.font = `${Math.max(15, Math.min(20, s * 1.1))}px ${fontLabel}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const l of scene.labels ?? []) {
      const x = px(l.x) + s / 2;
      const y = py(l.y) + s / 2;
      const w = ctx.measureText(l.text).width + 12;
      const h = 22;
      const lx = Math.max(4 + w / 2, Math.min(W - 4 - w / 2, x));
      const ly = Math.max(4 + h / 2, Math.min(H - 4 - h / 2, y));
      ctx.fillStyle = C["label-bg"];
      roundRect(ctx, lx - w / 2, ly - h / 2, w, h, 2);
      ctx.fill();
      ctx.fillStyle = C.ink;
      ctx.fillText(l.text, lx, ly);
    }
    view = { s, bx0, by0, by1, ox, oy, flip, top };
    legend(scene);
  }

  function legend(sc: Scene): void {
    const kinds = [...new Set(sc.cells.map((c) => c.kind))].filter((k) => KIND[k]);
    legendEl.textContent = "";
    const add = (colour: string | null, text: string, dashed?: boolean): void => {
      const item = document.createElement("span");
      const swatch = document.createElement("i");
      swatch.style.background = colour ?? "transparent";
      if (dashed) swatch.style.borderStyle = "dashed";
      item.append(swatch, text);
      legendEl.append(item);
    };
    add(C.rock, "Rock");
    for (const k of kinds) {
      const fill = KIND[k].fill;
      add(fill ? C[fill] : null, KIND[k].text, KIND[k].dash);
    }
    if (sc.bot) add(C.bot, "The bot");
  }

  // ---------- pointing at a block ----------
  function showTip(e: PointerEvent): void {
    if (!view) return;
    const r = cv.getBoundingClientRect();
    const mx = e.clientX - r.left;
    const my = e.clientY - r.top;
    const gx = Math.floor((mx - view.ox) / view.s + view.bx0);
    const gy = view.flip ? view.by1 - Math.floor((my - view.oy) / view.s) : Math.floor((my - view.oy) / view.s + view.by0);
    const c = view.top.get(`${gx},${gy}`);
    tip.textContent = c ? (c.label ?? KIND[c.kind]?.text ?? "") : "Rock (stone, andesite, granite…)";
    tip.hidden = tip.textContent === "";
    const tw = Math.min(260, r.width - 16);
    tip.style.left = `${Math.max(0, Math.min(mx, r.width - tw - 14))}px`;
    tip.style.top = `${Math.min(my, r.height - 60)}px`;
  }
  cv.addEventListener("pointermove", showTip, on);
  cv.addEventListener("pointerdown", showTip, on);
  cv.addEventListener("pointerleave", () => { tip.hidden = true; }, on);

  // ---------- steps, notes, controls ----------
  STEPS.forEach((st, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("role", "tab");
    const n = document.createElement("span");
    n.className = "n";
    n.textContent = String(i + 1).padStart(2, "0");
    b.append(n, st.nav);
    b.addEventListener("click", () => go(i), on);
    nav.append(b);
  });

  function notes(step: Step): void {
    notesEl.textContent = "";
    const h = document.createElement("h3");
    h.textContent = step.title;
    const p = document.createElement("p");
    p.textContent = step.body;
    notesEl.append(h, p);
    if (step.facts) {
      const ul = document.createElement("ul");
      ul.className = "mine-facts";
      for (const [k, v] of step.facts) {
        const li = document.createElement("li");
        const b = document.createElement("b");
        b.textContent = k;
        const s = document.createElement("span");
        s.textContent = v;
        li.append(b, s);
        ul.append(li);
      }
      notesEl.append(ul);
    }
    if (step.list) {
      const ul = document.createElement("ul");
      ul.className = "mine-list";
      for (const text of step.list) {
        const li = document.createElement("li");
        li.textContent = text;
        ul.append(li);
      }
      notesEl.append(ul);
    }
    if (step.example) {
      const d = document.createElement("div");
      d.className = "mine-example";
      const label = document.createElement("span");
      label.className = "t";
      label.textContent = "Example";
      const text = document.createElement("p");
      text.textContent = step.example;
      d.append(label, text);
      notesEl.append(d);
    }
    if (step.code) {
      const r = document.createElement("p");
      r.className = "mine-code";
      r.append("In the code: ", step.code);
      if (sourceLink) {
        const a = document.createElement("a");
        a.href = sourceLink;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = "src/skills/mine.ts";
        r.append(" (", a, ")");
      }
      notesEl.append(r);
    }
  }

  function go(i: number, quiet = false): void {
    cur = Math.max(0, Math.min(STEPS.length - 1, i));
    const step = STEPS[cur];
    [...nav.children].forEach((b, n) => {
      b.setAttribute("aria-current", n === cur ? "step" : "false");
      b.setAttribute("aria-selected", n === cur ? "true" : "false");
    });
    // Bring the step's button into view inside the row, without scrolling the page
    const btn = nav.children[cur] as HTMLElement;
    nav.scrollTo({ left: btn.offsetLeft - 12 });
    prevBtn.disabled = cur === 0;
    nextBtn.disabled = cur === STEPS.length - 1;
    playBtn.hidden = !step.anim;
    q('[data-wrap="len"]').hidden = !step.len;
    q('[data-wrap="wrong"]').hidden = !step.wrong;
    q('[data-out="wrong"]').textContent = step.wrong ?? "";
    wrongInput.checked = false;
    q('[data-out="where"]').textContent = `${cur + 1} / ${STEPS.length}`;
    tip.hidden = true;
    notes(step);
    if (!quiet) {
      try {
        history.replaceState(null, "", "#" + step.id);
      } catch {
        // A frame that doesn't allow it: the step still shows
      }
    }
    if (step.anim && !reduce.matches) play();
    else {
      t = 1;
      playing = false;
      draw();
    }
  }

  function play(): void {
    const step = STEPS[cur];
    if (!step.anim) return;
    const length = step.anim;
    playing = true;
    startAt = performance.now();
    t = 0;
    const tick = (now: number): void => {
      if (abort.signal.aborted || !playing || STEPS[cur] !== step) return;
      t = Math.min(1, (now - startAt) / length);
      draw();
      if (t < 1) requestAnimationFrame(tick);
      else playing = false;
    };
    requestAnimationFrame(tick);
  }

  prevBtn.addEventListener("click", () => go(cur - 1), on);
  nextBtn.addEventListener("click", () => go(cur + 1), on);
  playBtn.addEventListener("click", () => play(), on);
  lenInput.addEventListener("input", () => {
    q('[data-out="len"]').textContent = lenInput.value;
    if (!playing) draw();
  }, on);
  wrongInput.addEventListener("change", () => { if (!playing) draw(); }, on);
  root.addEventListener("keydown", (e) => {
    if ((e.target as HTMLElement).closest("input")) return;
    if (e.key === "ArrowRight") go(cur + 1);
    if (e.key === "ArrowLeft") go(cur - 1);
  }, on);
  window.addEventListener("resize", () => { if (!playing) draw(); }, on);
  const fromHash = (): number => STEPS.findIndex((s) => "#" + s.id === window.location.hash);
  window.addEventListener("hashchange", () => {
    const i = fromHash();
    if (i >= 0) go(i, true);
  }, on);
  // On a phone the whole 50-block floor is too small to read: start closer in
  if (root.clientWidth < 520) {
    lenInput.value = "18";
    q('[data-out="len"]').textContent = "18";
  }
  go(Math.max(0, fromHash()), true);
  // The label font may arrive after the first drawing
  void document.fonts?.ready.then(() => { if (!playing && !abort.signal.aborted) draw(); });

  return () => {
    abort.abort();
    root.textContent = "";
  };
}
