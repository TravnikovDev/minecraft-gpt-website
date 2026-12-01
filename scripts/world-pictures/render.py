# Draws a box of real blocks (the output of dump.ts) as a small 3D model and renders it with Blender.
# Plain colours per block, no game textures. Game x (east), y (up), z (south) become X, -Y, Z.
#
#   Blender -b -P render.py -- <dump base> <out.png> <azimuth> <elevation> <width px> <height px> [x0 x1 z0 z1 ymin] [options]
#
# azimuth: where the camera stands, in degrees (135 is the south-east). The five numbers crop the box.
# Options: --carve "<numpy expression over X, Y, Z>" cuts blocks away, --plainrock, --front, --lights, --night.
import bpy, bmesh, json, math, sys
import numpy as np
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1 :]
base, out = argv[0], argv[1]
az, el = float(argv[2]), float(argv[3])
RW, RH = int(argv[4]), int(argv[5])
crop = [int(v) for v in argv[6:11]] if len(argv) >= 11 and not argv[6].startswith("--") else None
# Options after the numbers: --carve "<numpy expression over X, Y, Z>" cuts blocks away (a look inside),
# --night for moonlight, --lights for a small warm light at every torch
NIGHT = "--night" in argv
LIGHTS = "--lights" in argv or NIGHT
CARVE = argv[argv.index("--carve") + 1] if "--carve" in argv else None
# --plainrock draws every kind of plain rock as stone (a cut through the ground stays readable),
# --front puts the sun behind the camera (no deep shadows in a cut)
PLAINROCK = "--plainrock" in argv
FRONT = "--front" in argv

meta = json.load(open(base + ".json"))
W, H, D = meta["W"], meta["H"], meta["D"]
cells = np.fromfile(base + ".bin", dtype=np.uint16).reshape(H, D, W)  # [y][z][x]
palette = [(p.split("|") + [""])[:2] for p in meta["palette"]]
names = [p[0] for p in palette]
props = [dict(kv.split("=") for kv in p[1].split(",") if kv) for p in palette]

if crop:
    cx0, cx1, cz0, cz1, cy0 = crop
    ax0, ax1 = cx0 - meta["x0"], cx1 - meta["x0"]
    az0, az1 = cz0 - meta["z0"], cz1 - meta["z0"]
    ay0 = cy0 - meta["y0"]
    cells = cells[ay0:, az0:az1, ax0:ax1]
    H, D, W = cells.shape
    meta["x0"], meta["y0"], meta["z0"] = cx0, cy0, cz0
if CARVE:
    Y, Z, X = np.meshgrid(np.arange(H) + meta["y0"], np.arange(D) + meta["z0"], np.arange(W) + meta["x0"], indexing="ij")
    cells = np.where(eval(CARVE), 0, cells).astype(np.uint16)


def hx(s):
    return tuple(int(s[i : i + 2], 16) / 255 for i in (1, 3, 5))


C = {
    "stone": "#8b8d8e", "infested_stone": "#8b8d8e", "infested_deepslate": "#5b5b60", "mossy_cobblestone": "#6f7f62", "andesite": "#8f918f", "polished_andesite": "#989b98", "diorite": "#c9c9cb", "polished_diorite": "#d6d6d8",
    "granite": "#a2705c", "polished_granite": "#aa7461", "cobblestone": "#7f7f80", "stone_bricks": "#848385", "stone_brick": "#848385", "smooth_stone": "#a9a9a9",
    "dirt": "#8a6142", "gravel": "#857f7c", "sand": "#e2d5a3", "clay": "#a3a8b6", "farmland": "#5b3b20", "magma_block": "#8f3a12",
    "oak_log": "#6b5231", "spruce_log": "#3d2a17", "oak_leaves": "#4f9a32", "oak": "#b8945a", "spruce": "#7a5a34", "acacia": "#b0603a",
    "chest": "#b07c2c", "barrel": "#8a6338", "crafting_table": "#a06f3f", "furnace": "#6e6e73", "composter": "#8a5a2c", "white_bed": "#e9e9e9",
        "deepslate": "#5b5b60", "cobbled_deepslate": "#606065", "tuff": "#6c6d66", "deepslate_bricks": "#4e4e52", "deepslate_brick": "#4e4e52", "deepslate_tiles": "#37373b", "deepslate_tile": "#37373b", "polished_deepslate": "#5e5e62", "chiseled_deepslate": "#424246", "cauldron": "#46484e", "smithing_table": "#3c3e50", "white": "#eeeeee", "brown": "#7d5537", "red": "#b3312c", "bedrock": "#3a3a3c", "obsidian": "#1c1826", "dripstone_block": "#7d6a5b", "moss_block": "#5d7a2e", "smooth_basalt": "#4a4a50", "basalt": "#505056", "budding_amethyst": "#8a63c4", "oak_planks": "#b8945a", "spruce_planks": "#7a5a34", "ladder": "#9a7a45", "rail": "#8a7a66", "white_wool": "#ececec", "calcite": "#dfe0dc", "amethyst_block": "#8a63c4",
}
GRASS = hx("#79b948")
GRASS_SIDE = hx("#5f9a3a")
PLANT = hx("#6fb04a")
FLOWER = {"dandelion": "#f6d32d", "poppy": "#e03a2e", "cornflower": "#5f86e8", "oxeye_daisy": "#f2f2e6", "azure_bluet": "#eef2f4"}
WATER = hx("#3f8fd6")
LAVA = hx("#ff7a1a")
FLAME = hx("#ffd24a")
SUFFIX = ("_stairs", "_slab", "_wall", "_planks", "_fence_gate", "_fence", "_trapdoor", "_door", "_carpet", "_wall_sign", "_sign", "_sapling")
unknown = set()


ROCKS = {"granite", "diorite", "andesite", "gravel", "tuff", "calcite", "smooth_basalt", "infested_stone", "clay", "dripstone_block"}


def colour(name):
    if PLAINROCK and name in ROCKS:
        return hx("#84868a" if name in ("granite", "gravel") else "#8f9193" if name == "diorite" else C["stone"])
    if name in C:
        return hx(C[name])
    for s in SUFFIX:
        if name.endswith(s) and name[: -len(s)] in C:
            return hx(C[name[: -len(s)]])
    if name.endswith("_ore"):
        # the rock it sits in, tinted by what it holds
        rock = hx(C["deepslate"]) if name.startswith("deepslate_") else hx(C["stone"])
        kind = name.replace("deepslate_", "")[:-4]
        ore = hx({"coal": "#2b2c2e", "iron": "#d8a47a", "copper": "#d9824a", "gold": "#f2cf3f", "redstone": "#d8352a", "lapis": "#3f62c9", "emerald": "#35c96a", "diamond": "#57e3dc"}.get(kind, "#808286"))
        return tuple(rock[j] * 0.42 + ore[j] * 0.58 for j in range(3))
    if name.endswith("_leaves"):
        return hx("#4f9a32")
    if name.endswith("_log"):
        return hx("#6b5231")
    unknown.add(name)
    return hx("#8b8d8e")


SKIP = {"air", "cave_air", "void_air", "bubble_column", "glow_lichen", "tall_grass", "oak_wall_sign"}
SHAPED = ("_slab", "_stairs", "_fence", "_wall", "_door", "_trapdoor", "_bed", "_carpet", "_sapling", "_fence_gate")
SMALL = {"torch", "wall_torch", "lantern", "short_grass", "wheat", "chest", "farmland", "water", "lava", "composter", "ladder"} | set(FLOWER)


def is_full(i):
    n = names[i]
    if n in SKIP or n in SMALL:
        return False
    if n.endswith(SHAPED):
        return n.endswith("_slab") and props[i].get("type") == "double"
    return True


full_id = np.array([is_full(i) for i in range(len(names))])
skip_id = np.array([names[i] in SKIP for i in range(len(names))])
water_id = np.array([names[i] == "water" for i in range(len(names))])
full = full_id[cells]
water = water_id[cells]

verts, faces, cols, mats = [], [], [], []  # mats: 0 matte, 1 glow, 2 water
lamps = []  # where torches and lanterns are, for --lights


def jitter(c, x, y, z, amount=0.045):
    h = (x * 374761393 + y * 668265263 + z * 2147483647) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    h = (h ^ (h >> 16)) & 0xFFFF
    k = 1 + (h / 0xFFFF - 0.5) * 2 * amount
    return (min(1, c[0] * k), min(1, c[1] * k), min(1, c[2] * k))


def quad(p, c, m=0):
    n = len(verts)
    verts.extend(p)
    faces.append((n, n + 1, n + 2, n + 3))
    cols.append(c)
    mats.append(m)


def P(x, y, z):
    # game (x east, y up, z south) -> Blender (X, Y north, Z up)
    return (x, -z, y)


# The six faces of a box, as (name, corners), wound to face outward
def box_faces(x0, y0, z0, x1, y1, z1):
    return {
        "up": [P(x0, y1, z1), P(x1, y1, z1), P(x1, y1, z0), P(x0, y1, z0)],
        "down": [P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1)],
        "south": [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)],
        "north": [P(x1, y0, z0), P(x0, y0, z0), P(x0, y1, z0), P(x1, y1, z0)],
        "east": [P(x1, y0, z1), P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1)],
        "west": [P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0)],
    }


def box(x, y, z, a, col, m=0):
    """A box inside cell (x,y,z): a = ((x0,x1), (y0,y1), (z0,z1)) as fractions of the cell; one colour."""
    (fx0, fx1), (fy0, fy1), (fz0, fz1) = a
    for p in box_faces(x + fx0, y + fy0, z + fz0, x + fx1, y + fy1, z + fz1).values():
        quad(p, col, m)


NEI = {"up": (0, 1, 0), "down": (0, -1, 0), "south": (0, 0, 1), "north": (0, 0, -1), "east": (1, 0, 0), "west": (-1, 0, 0)}


def at(arr, x, y, z, outside):
    if 0 <= x < W and 0 <= y < H and 0 <= z < D:
        return arr[y, z, x]
    return outside


SIDE = {"north": ((0, 1), (0, 0.5)), "south": ((0, 1), (0.5, 1)), "east": ((0.5, 1), (0, 1)), "west": ((0, 0.5), (0, 1))}  # x range, z range of the half toward a side
THIN = 0.19

ys, zs, xs = np.nonzero(~skip_id[cells])
for y, z, x in zip(ys.tolist(), zs.tolist(), xs.tolist()):
    i = int(cells[y, z, x])
    n, pr = names[i], props[i]
    if full_id[i]:
        # Only faces that show: next to something that isn't a full block. The model's own sides and bottom are cut faces.
        vis = [k for k, (dx, dy, dz) in NEI.items() if not at(full, x + dx, y + dy, z + dz, k == "down" and False)]
        if not vis:
            continue
        c = jitter(colour(n), x, y, z)
        f = box_faces(x, y, z, x + 1, y + 1, z + 1)
        for k in vis:
            if n == "grass_block":
                if k == "up":
                    quad(f[k], jitter(GRASS, x, y, z, 0.05))
                elif k == "down":
                    quad(f[k], c)
                else:
                    g = box_faces(x, y + 0.78, z, x + 1, y + 1, z + 1)[k]
                    d = box_faces(x, y, z, x + 1, y + 0.78, z + 1)[k]
                    quad(g, jitter(GRASS_SIDE, x, y, z, 0.05))
                    quad(d, jitter(hx(C["dirt"]), x, y, z))
            else:
                quad(f[k], c, 1 if n == "magma_block" else 0)
        continue
    if n == "water" or n == "lava":
        liquid = water if n == "water" else None
        top = 0.88
        f = box_faces(x, y, z, x + 1, y + top, z + 1)
        for k, (dx, dy, dz) in NEI.items():
            same = at(cells, x + dx, y + dy, z + dz, i)
            if names[int(same)] == n or (k != "up" and at(full, x + dx, y + dy, z + dz, False)):
                continue
            quad(f[k], WATER if n == "water" else LAVA, 2 if n == "water" else 1)
        continue
    c = jitter(colour(n), x, y, z, 0.03)
    if n == "farmland":
        box(x, y, z, ((0, 1), (0, 0.94), (0, 1)), c)
    elif n == "wheat":
        age = int(pr.get("age", 7))
        t = age / 7
        young, ripe = hx("#5fae3c"), hx("#e3bf4a")
        wc = tuple(young[j] + (ripe[j] - young[j]) * t for j in range(3))
        h = 0.18 + 0.62 * t
        # four small sheaves a cell, so a field reads as a crop and not a slab
        for ox in (0.12, 0.56):
            for oz in (0.12, 0.56):
                box(x, y, z, ((ox, ox + 0.32), (0, h), (oz, oz + 0.32)), jitter(wc, x * 2 + int(ox * 4), y, z * 2 + int(oz * 4), 0.08))
    elif n == "short_grass":
        box(x, y, z, ((0.3, 0.7), (0, 0.32), (0.3, 0.7)), jitter(PLANT, x, y, z, 0.08))
    elif n in FLOWER:
        box(x, y, z, ((0.44, 0.56), (0, 0.4), (0.44, 0.56)), PLANT)
        box(x, y, z, ((0.34, 0.66), (0.4, 0.62), (0.34, 0.66)), hx(FLOWER[n]))
    elif n.endswith("_sapling"):
        box(x, y, z, ((0.44, 0.56), (0, 0.45), (0.44, 0.56)), hx("#6b5231"))
        box(x, y, z, ((0.28, 0.72), (0.4, 0.8), (0.28, 0.72)), hx("#4f9a32"))
    elif n == "torch":
        box(x, y, z, ((0.44, 0.56), (0, 0.5), (0.44, 0.56)), hx("#7a5a34"))
        box(x, y, z, ((0.41, 0.59), (0.5, 0.68), (0.41, 0.59)), FLAME, 1)
        lamps.append((x + 0.5, y + 0.8, z + 0.5))
    elif n == "wall_torch":
        fx, fz = {"north": (0.5, 0.85), "south": (0.5, 0.15), "east": (0.15, 0.5), "west": (0.85, 0.5)}[pr.get("facing", "north")]
        box(x, y, z, ((fx - 0.06, fx + 0.06), (0.2, 0.65), (fz - 0.06, fz + 0.06)), hx("#7a5a34"))
        box(x, y, z, ((fx - 0.09, fx + 0.09), (0.65, 0.83), (fz - 0.09, fz + 0.09)), FLAME, 1)
        lamps.append((x + fx, y + 0.95, z + fz))
    elif n == "lantern":
        y0 = 0.45 if pr.get("hanging") == "true" else 0
        box(x, y, z, ((0.33, 0.67), (y0, y0 + 0.45), (0.33, 0.67)), FLAME, 1)
        lamps.append((x + 0.5, y + 0.3, z + 0.5))
    elif n == "chest":
        box(x, y, z, ((0.06, 0.94), (0, 0.88), (0.06, 0.94)), c)
    elif n == "composter":
        box(x, y, z, ((0, 1), (0, 1), (0, 1)), c)
    elif n.endswith("_slab"):
        y0 = 0.5 if pr.get("type") == "top" else 0
        box(x, y, z, ((0, 1), (y0, y0 + 0.5), (0, 1)), c)
    elif n.endswith("_stairs"):
        top = pr.get("half") == "top"
        box(x, y, z, ((0, 1), (0.5, 1) if top else (0, 0.5), (0, 1)), c)
        sx, sz = SIDE[pr.get("facing", "north")]
        box(x, y, z, (sx, (0, 0.5) if top else (0.5, 1), sz), c)
    elif n.endswith("_fence") or n.endswith("_fence_gate"):
        box(x, y, z, ((0.38, 0.62), (0, 1), (0.38, 0.62)), c)
        for side, ((x0, x1), (z0, z1)) in {"north": ((0.44, 0.56), (0, 0.38)), "south": ((0.44, 0.56), (0.62, 1)), "east": ((0.62, 1), (0.44, 0.56)), "west": ((0, 0.38), (0.44, 0.56))}.items():
            if pr.get(side) == "true" or n.endswith("_gate"):
                if n.endswith("_gate") and side in (("north", "south") if pr.get("facing") in ("north", "south") else ("east", "west")):
                    continue
                for h0 in (0.38, 0.75):
                    box(x, y, z, ((x0, x1), (h0, h0 + 0.18), (z0, z1)), c)
    elif n.endswith("_wall"):
        box(x, y, z, ((0.25, 0.75), (0, 1), (0.25, 0.75)), c)
        for side, ((x0, x1), (z0, z1)) in {"north": ((0.32, 0.68), (0, 0.25)), "south": ((0.32, 0.68), (0.75, 1)), "east": ((0.75, 1), (0.32, 0.68)), "west": ((0, 0.25), (0.32, 0.68))}.items():
            if pr.get(side) in ("low", "tall"):
                box(x, y, z, ((x0, x1), (0, 0.85 if pr[side] == "low" else 1), (z0, z1)), c)
    elif n.endswith("_trapdoor"):
        y0 = 1 - THIN if pr.get("half") == "top" else 0
        box(x, y, z, ((0, 1), (y0, y0 + THIN), (0, 1)), c)
    elif n.endswith("_door"):
        # A closed door stands on the side of its cell opposite to where it faces
        fx, fz = {"north": ((0, 1), (1 - THIN, 1)), "south": ((0, 1), (0, THIN)), "east": ((0, THIN), (0, 1)), "west": ((1 - THIN, 1), (0, 1))}[pr.get("facing", "north")]
        box(x, y, z, (fx, (0, 1), fz), c)
    elif n.endswith("_bed"):
        box(x, y, z, ((0, 1), (0, 0.2), (0, 1)), hx("#8a6338"))
        box(x, y, z, ((0, 1), (0.2, 0.56), (0, 1)), hx("#f1f1f1") if pr.get("part") == "head" else hx("#c9433c"))
    elif n.endswith("_carpet"):
        box(x, y, z, ((0, 1), (0, 0.07), (0, 1)), c)
    else:
        box(x, y, z, ((0, 1), (0, 1), (0, 1)), c)

print("faces", len(faces), "unknown", sorted(unknown))

# --- the scene ---
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
mesh = bpy.data.meshes.new("world")
mesh.from_pydata(verts, [], faces)
mesh.update()
attr = mesh.color_attributes.new(name="Col", type="FLOAT_COLOR", domain="CORNER")
flat = np.empty((len(faces) * 4, 4), dtype=np.float32)
# sRGB hex -> linear for the renderer
srgb = np.repeat(np.array(cols, dtype=np.float32), 4, axis=0)
flat[:, :3] = np.where(srgb <= 0.04045, srgb / 12.92, ((srgb + 0.055) / 1.055) ** 2.4)
flat[:, 3] = 1
attr.data.foreach_set("color", flat.ravel())
mesh.polygons.foreach_set("material_index", np.array(mats, dtype=np.int32))


def material(name, kind):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    outn = nt.nodes.new("ShaderNodeOutputMaterial")
    col = nt.nodes.new("ShaderNodeVertexColor")
    col.layer_name = "Col"
    if kind == "glow":
        sh = nt.nodes.new("ShaderNodeEmission")
        sh.inputs["Strength"].default_value = 6
        nt.links.new(col.outputs["Color"], sh.inputs["Color"])
        nt.links.new(sh.outputs["Emission"], outn.inputs["Surface"])
    else:
        sh = nt.nodes.new("ShaderNodeBsdfPrincipled")
        sh.inputs["Roughness"].default_value = 0.12 if kind == "water" else 0.9
        nt.links.new(col.outputs["Color"], sh.inputs["Base Color"])
        nt.links.new(sh.outputs["BSDF"], outn.inputs["Surface"])
    return m


for name, kind in (("matte", "matte"), ("glow", "glow"), ("water", "water")):
    mesh.materials.append(material(name, kind))
obj = bpy.data.objects.new("world", mesh)
scene.collection.objects.link(obj)

# Light: a low warm sun from the south-west and a soft sky
sun = bpy.data.lights.new("sun", "SUN")
sun.energy = 0.5 if NIGHT else 4.2
sun.angle = math.radians(6)
sun.color = (0.62, 0.74, 1.0) if NIGHT else (1.0, 0.96, 0.88)
so = bpy.data.objects.new("sun", sun)
scene.collection.objects.link(so)
so.rotation_euler = (math.radians(62), 0, math.radians(az + 12)) if FRONT else (math.radians(52), 0, math.radians(az + 55))
world = bpy.data.worlds.new("sky")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.2, 0.3, 0.6, 1) if NIGHT else (0.62, 0.78, 1.0, 1)
bg.inputs["Strength"].default_value = 0.22 if NIGHT else 0.85
if LIGHTS:
    for n, (lx, ly, lz) in enumerate(lamps):
        lamp = bpy.data.lights.new(f"lamp{n}", "POINT")
        lamp.energy = 260 if NIGHT else 140
        lamp.color = (1.0, 0.72, 0.38)
        lamp.shadow_soft_size = 0.25
        lo_ = bpy.data.objects.new(f"lamp{n}", lamp)
        scene.collection.objects.link(lo_)
        lo_.location = P(lx, ly, lz)

# Camera: orthographic, looking at the middle of the model
V = np.array(verts, dtype=np.float32)
lo, hi = V.min(axis=0), V.max(axis=0)
centre = Vector(((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2))
cam = bpy.data.cameras.new("cam")
cam.type = "ORTHO"
co = bpy.data.objects.new("cam", cam)
scene.collection.objects.link(co)
a, e = math.radians(az), math.radians(el)
direction = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))  # from the centre toward the camera
co.location = centre + direction * 400
co.rotation_euler = (-direction).to_track_quat("-Z", "Y").to_euler()
cam.clip_end = 2000
scene.camera = co
scene.render.resolution_x, scene.render.resolution_y = RW, RH
# Fit: project the model's corners on the camera's plane
bpy.context.view_layer.update()
m = co.matrix_world
right, up = Vector(m.col[0][:3]), Vector(m.col[1][:3])
rel = V - np.array(centre, dtype=np.float32)
us, vs = rel @ np.array(right, dtype=np.float32), rel @ np.array(up, dtype=np.float32)
span_u, span_v = float(us.max() - us.min()), float(vs.max() - vs.min())
cam.ortho_scale = max(span_u, span_v * RW / RH) * 1.06
co.location += right * float((us.max() + us.min()) / 2) + up * float((vs.max() + vs.min()) / 2)

scene.render.engine = "CYCLES"
scene.cycles.samples = 160 if LIGHTS else 96
scene.cycles.use_denoising = True
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.get_devices()
    for d in prefs.devices:
        d.use = True
    scene.cycles.device = "GPU"
except Exception as error:  # CPU is fine
    print("GPU not used:", error)
scene.render.film_transparent = True
scene.view_settings.view_transform = "Standard"
scene.view_settings.look = "None"
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.filepath = out
bpy.ops.render.render(write_still=True)
print("saved", out)
