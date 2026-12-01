// Reads a box of blocks out of a Minecraft region file (a copy of one, never the save itself
// while the game is open) into a palette (<out>.json) and an index array (<out>.bin) for render.py.
//
// Run it from a checkout of the bot, which has prismarine-nbt installed:
//   bun run <this file> <region.mca> <x0> <x1> <y0> <y1> <z0> <z1> <out>
// The box must lie inside that one region (512 by 512 blocks); x1, y1 and z1 are not included.
import { inflateSync } from "node:zlib";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const nbt = createRequire(process.cwd() + "/")("prismarine-nbt");
const buf = readFileSync(process.argv[2]!);
const [x0, x1, y0, y1, z0, z1] = process.argv.slice(3, 9).map(Number) as [number, number, number, number, number, number];
const out = process.argv[9]!;
const chunks = new Map<string, any>();
function chunkAt(cx: number, cz: number): any {
  const k = `${cx},${cz}`;
  if (chunks.has(k)) return chunks.get(k);
  const i = 4 * ((((cx % 32) + 32) % 32) + (((cz % 32) + 32) % 32) * 32);
  const off = buf.readUIntBE(i, 3) * 4096;
  let c: any = null;
  if (off) {
    const len = buf.readUInt32BE(off);
    c = nbt.simplify(nbt.parseUncompressed(inflateSync(buf.subarray(off + 5, off + 4 + len))));
    // sections by Y, each decoded lazily
    c.byY = new Map(c.sections.map((s: any) => [s.Y, s]));
  }
  chunks.set(k, c);
  return c;
}
const palette: string[] = ["air"];
const index = new Map<string, number>([["air", 0]]);
const KEEP = ["half", "type", "facing", "age", "shape", "axis", "hanging", "lit", "part", "open", "level", "waterlogged", "north", "south", "east", "west"];
function idOf(p: any): number {
  const props = p.Properties ?? {};
  const key = p.Name.slice(10) + "|" + KEEP.filter((k) => props[k] !== undefined).map((k) => `${k}=${props[k]}`).join(",");
  let id = index.get(key);
  if (id === undefined) {
    id = palette.length;
    palette.push(key);
    index.set(key, id);
  }
  return id;
}
const W = x1 - x0, H = y1 - y0, D = z1 - z0;
const cells = new Uint16Array(W * H * D);
for (let cx = x0 >> 4; cx <= (x1 - 1) >> 4; cx++) for (let cz = z0 >> 4; cz <= (z1 - 1) >> 4; cz++) {
  const c = chunkAt(cx, cz);
  if (!c) continue;
  for (let sy = y0 >> 4; sy <= (y1 - 1) >> 4; sy++) {
    const s = c.byY.get(sy);
    if (!s?.block_states) continue;
    const { palette: pal, data } = s.block_states;
    const ids = pal.map(idOf);
    const bits = Math.max(4, Math.ceil(Math.log2(pal.length)));
    const per = Math.floor(64 / bits);
    const mask = (1n << BigInt(bits)) - 1n;
    const longs = data ? data.map((l: any) => (Array.isArray(l) ? (BigInt(l[0] >>> 0) << 32n) | BigInt(l[1] >>> 0) : BigInt.asUintN(64, BigInt(l)))) : null;
    for (let ly = 0; ly < 16; ly++) {
      const y = sy * 16 + ly;
      if (y < y0 || y >= y1) continue;
      for (let lz = 0; lz < 16; lz++) {
        const z = cz * 16 + lz;
        if (z < z0 || z >= z1) continue;
        for (let lx = 0; lx < 16; lx++) {
          const x = cx * 16 + lx;
          if (x < x0 || x >= x1) continue;
          const idx = (ly << 8) | (lz << 4) | lx;
          const id = longs ? ids[Number((longs[Math.floor(idx / per)] >> BigInt((idx % per) * bits)) & mask)] : ids[0];
          cells[(y - y0) * W * D + (z - z0) * W + (x - x0)] = id;
        }
      }
    }
  }
}
writeFileSync(out + ".json", JSON.stringify({ x0, y0, z0, W, H, D, palette }));
writeFileSync(out + ".bin", Buffer.from(cells.buffer));
const counts = new Map<number, number>();
for (const c of cells) counts.set(c, (counts.get(c) ?? 0) + 1);
console.log(W, H, D, "palette", palette.length);
console.log([...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 60).map(([i, n]) => `${palette[i].split("|")[0]}:${n}`).join(" "));
