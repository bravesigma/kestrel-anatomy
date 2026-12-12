"""
VELDT KESTREL VK-7/26 — parametric blueprint model.

Real Blender geometry built from the dossier's dimensions (src/data/kestrel.ts):
  L 4.612 m · W 2.014 m · H 1.148 m · wheelbase 2.730 m
  front track 1.668 · rear track 1.626
  tyres 265/35 R20 (R 0.3468) · 345/30 R21 (R 0.3702, circumference 2.326 m)

Everything is driven by the KEY tables below. Change a number there and the
car changes; nothing is hand-placed.

  /tmp/blender/blender -b --factory-startup -P blender/kestrel.py -- --mode all
  modes: blueprint | beauty | export | all
"""

import bpy
import bmesh
import math
import os
import sys
from mathutils import Vector

# ---------------------------------------------------------------- dimensions
L, W, H = 4.612, 2.014, 1.148
WB = 2.730
X_FRONT, X_REAR = WB / 2.0, -WB / 2.0
X_NOSE, X_TAIL = 2.315, -2.297
HALF_W = W / 2.0
TRACK_F, TRACK_R = 1.668, 1.626
R_F, W_F = 0.3468, 0.265          # 265/35 R20
R_R, W_R = 0.3702, 0.345          # 345/30 R21
RIM_F, RIM_R = 0.254, 0.2667      # 20" / 21"

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
MODE = ARGS[ARGS.index("--mode") + 1] if "--mode" in ARGS else "all"
OUT = ARGS[ARGS.index("--out") + 1] if "--out" in ARGS else "renders/blender"
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

# ------------------------------------------------------- section keyframes
# x, top of bodywork, crown (negative = dished between the fenders)
TOP = [
    (X_TAIL, 0.72, 0.02), (-2.05, 0.86, 0.04), (-1.70, 0.96, 0.02),
    (X_REAR, 0.98, -0.10), (-1.00, 0.94, -0.06), (-0.60, 0.86, 0.00),
    (-0.20, 0.84, 0.00), (0.20, 0.84, 0.00), (0.60, 0.86, -0.02),
    (1.00, 0.92, -0.16), (X_FRONT, 0.95, -0.24), (1.75, 0.84, -0.22),
    (2.10, 0.62, -0.14), (X_NOSE, 0.44, -0.06),
]
BOT = [(X_TAIL, 0.14), (-2.00, 0.10), (X_REAR, 0.09), (0.0, 0.075),
       (X_FRONT, 0.09), (2.10, 0.085), (X_NOSE, 0.10)]
HW = [(X_TAIL, 0.60), (-2.00, 0.84), (-1.50, 0.98), (X_REAR, 1.00),
      (-0.60, 1.007), (0.0, 1.007), (0.80, 0.99), (X_FRONT, 0.99),
      (1.90, 0.94), (2.20, 0.84), (X_NOSE, 0.62)]

# greenhouse: x, roof height, half width
ROOF = [(0.62, 0.84), (0.34, 1.02), (0.06, 1.13), (-0.20, H),
        (-0.50, 1.13), (-0.80, 1.05), (-1.05, 0.94)]
GH_W = [(0.62, 0.70), (0.34, 0.79), (0.0, 0.82), (-0.40, 0.82),
        (-0.80, 0.79), (-1.05, 0.70)]


def lerp(keys, x):
    if x <= keys[0][0]:
        return keys[0][1:]
    if x >= keys[-1][0]:
        return keys[-1][1:]
    for i in range(len(keys) - 1):
        a, b = keys[i], keys[i + 1]
        if a[0] <= x <= b[0]:
            t = (x - a[0]) / (b[0] - a[0])
            t = t * t * (3 - 2 * t)
            return tuple(a[k] + (b[k] - a[k]) * t for k in range(1, len(a)))
    return keys[-1][1:]


def section(x, top_keys=TOP, hw_keys=HW, bot_keys=BOT, crown_index=2, n_top=14, n_bot=12):
    if top_keys is TOP:
        zt, cr = lerp(TOP, x)
        zb = lerp(BOT, x)[0]
        hw = lerp(HW, x)[0]
    else:
        zt, cr = lerp(top_keys, x)
        zb, hw = cr, lerp(hw_keys, x)[0]
    hw_b = hw * 0.86
    zmid = zt - (zt - zb) * 0.42
    pts = []
    for i in range(n_top + 1):
        t = i / n_top
        y = hw * (1 - 2 * t)
        z = zt + cr * (1 - (y / hw) ** 2)
        pts.append((y, z))
    for s in (-1, 1):
        if s == -1:
            for i in range(1, 4):
                t = i / 4
                pts.append((-hw + (-hw_b + hw) * t, zt + (zmid - zt) * t))
        else:
            for i in range(1, 4):
                t = i / 4
                pts.append((hw_b + (hw - hw_b) * t, zmid + (zt - zmid) * t))
    # bottom, from +hw_b round to -hw_b
    for i in range(1, n_bot):
        th = math.pi * i / n_bot
        y = hw_b * math.cos(math.pi - th) * -1
        y = hw_b * math.cos(th)
        z = zmid + (zb - zmid) * (math.sin(th) ** 0.55)
        pts.append((y, z))
    # close the loop back to the first top point by walking the left side up
    pts.append((-hw_b, zmid))
    for i in range(1, 4):
        t = i / 4
        pts.append((-hw_b + (-hw + hw_b) * t, zmid + (zt - zmid) * t))
    return pts


def make_loft(name, stations, cap=True, smooth=True):
    bm = bmesh.new()
    rings = []
    for x, pts in stations:
        ring = []
        for y, z in pts:
            v = bm.verts.new((x, y, z))
            ring.append(v)
        rings.append(ring)
    bm.verts.ensure_lookup_table()
    n = len(rings[0])
    for i in range(len(rings) - 1):
        a, b = rings[i], rings[i + 1]
        for j in range(n):
            j2 = (j + 1) % n
            try:
                bm.faces.new((a[j], a[j2], b[j2], b[j]))
            except ValueError:
                pass
    if cap:
        for ring in (rings[0], rings[-1]):
            try:
                bm.faces.new(list(reversed(ring)))
            except ValueError:
                pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0008)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    return ob


# ---------------------------------------------------------------- materials
# reset BEFORE any data is created — a factory reset purges everything made above it
bpy.ops.wm.read_factory_settings(use_empty=True)


def mat(name, color, rough=0.5, metal=0.0, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    for key in ("Coat Weight", "Clearcoat"):
        if key in bsdf.inputs:
            bsdf.inputs[key].default_value = coat
            break
    return m


M_PAINT = mat("paint", (0.80, 0.80, 0.79), 0.32, 0.0, 0.6)
M_GLASS = mat("glass", (0.22, 0.24, 0.26), 0.12, 0.0)
M_CARBON = mat("carbon", (0.10, 0.10, 0.11), 0.45, 0.1)
M_TYRE = mat("tyre", (0.07, 0.07, 0.07), 0.9)
M_RIM = mat("rim", (0.62, 0.62, 0.60), 0.28, 1.0)
M_STEEL = mat("steel", (0.5, 0.5, 0.52), 0.35, 1.0)
M_ACCENT = mat("accent", (0.85, 0.26, 0.16), 0.35, 0.0)
M_LIGHT = mat("lamp", (0.95, 0.45, 0.18), 0.2, 0.0)


def assign(ob, m):
    ob.data.materials.clear()
    ob.data.materials.append(m)


def box(name, loc, size, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    ob = bpy.context.object
    ob.name = name
    ob.scale = (size[0], size[1], size[2])
    bpy.ops.object.transform_apply(scale=True)
    assign(ob, m)
    return ob


def cyl(name, loc, radius, depth, m, rot=(0, 0, 0), verts=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth,
                                        location=loc, rotation=rot)
    ob = bpy.context.object
    ob.name = name
    assign(ob, m)
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


# ------------------------------------------------------------------- build
def build():
    scene = bpy.context.scene
    world = bpy.data.worlds.new("world")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (1, 1, 1, 1)
    bg.inputs[1].default_value = 1.0

    # body
    stations = []
    n = 46
    for i in range(n + 1):
        x = X_TAIL + (X_NOSE - X_TAIL) * i / n
        stations.append((x, section(x)))
    body = make_loft("body", stations)
    assign(body, M_PAINT)

    # wheel arches
    for x, r, y in ((X_FRONT, R_F + 0.075, 0.82), (X_REAR, R_R + 0.075, 0.84)):
        for s in (-1, 1):
            cut = cyl("cut", (x, s * y, r if False else (R_F if x > 0 else R_R)), r, 0.56,
                      M_CARBON, rot=(math.pi / 2, 0, 0), verts=64)
            bpy.context.view_layer.objects.active = body
            body.select_set(True)
            mod = body.modifiers.new("arch", "BOOLEAN")
            mod.operation = "DIFFERENCE"
            mod.object = cut
            mod.solver = "EXACT"
            try:
                bpy.ops.object.modifier_apply(modifier=mod.name)
            except Exception:
                pass
            bpy.data.objects.remove(cut, do_unlink=True)

    # greenhouse
    gh_st = []
    m = 30
    for i in range(m + 1):
        x = 0.62 + (-1.05 - 0.62) * i / m
        ztop = lerp(ROOF, x)[0]
        hw = lerp(GH_W, x)[0]
        base = lerp(TOP, x)[0] - 0.07
        pts = []
        nt = 12
        for j in range(nt + 1):
            t = j / nt
            y = hw * (1 - 2 * t)
            z = ztop + 0.03 * (1 - (y / hw) ** 2)
            pts.append((y, z))
        pts.append((-hw, base + 0.04))
        pts.append((-hw * 0.9, base))
        pts.append((hw * 0.9, base))
        pts.append((hw, base + 0.04))
        gh_st.append((x, pts))
    gh = make_loft("greenhouse", gh_st)
    assign(gh, M_GLASS)

    # wheels
    for x, R, wid, rim, s in ((X_FRONT, R_F, W_F, RIM_F, 1), (X_FRONT, R_F, W_F, RIM_F, -1),
                              (X_REAR, R_R, W_R, RIM_R, 1), (X_REAR, R_R, W_R, RIM_R, -1)):
        y = s * ((TRACK_F if x > 0 else TRACK_R) / 2.0)
        nm = f"wheel_{'F' if x > 0 else 'R'}{'L' if s > 0 else 'R'}"
        cyl(nm + "_tyre", (x, y, R), R, wid, M_TYRE, rot=(math.pi / 2, 0, 0), verts=64)
        cyl(nm + "_rim", (x, y, R), rim, wid * 0.92, M_RIM, rot=(math.pi / 2, 0, 0), verts=48)
        cyl(nm + "_disc", (x, y, R), rim * 0.78, wid * 0.5, M_STEEL, rot=(math.pi / 2, 0, 0), verts=40)
        for k in range(5):
            a = k * 2 * math.pi / 5
            box(nm + f"_spoke{k}", (x + math.cos(a) * rim * 0.5, y, R + math.sin(a) * rim * 0.5),
                (rim * 0.9, wid * 0.3, 0.035), M_RIM, rot=(0, -a, 0))
        box(nm + "_caliper", (x - rim * 0.62, y, R + 0.06), (0.10, wid * 0.34, 0.17), M_ACCENT)

    # aero
    box("splitter", (2.13, 0, 0.085), (0.40, 1.0, 0.07), M_CARBON)
    box("diffuser", (-2.10, 0, 0.12), (0.40, 0.94, 0.10), M_CARBON, rot=(0, math.radians(-9), 0))
    for i, y in enumerate((-0.72, -0.26, 0.26, 0.72)):
        box(f"strake{i}", (-2.10, y, 0.16), (0.40, 0.018, 0.12), M_CARBON, rot=(0, math.radians(-9), 0))
    box("wing", (-2.02, 0, 1.06), (0.32, 2.00, 0.045), M_CARBON, rot=(0, math.radians(6), 0))
    for s in (-1, 1):
        box(f"pylon{s}", (-1.94, s * 0.44, 0.93), (0.05, 0.045, 0.30), M_CARBON, rot=(0, math.radians(-16), 0))
        box(f"endplate{s}", (-2.02, s * 1.0, 1.03), (0.34, 0.016, 0.17), M_ACCENT)

    # lights, intakes, mirrors
    box("taillight", (-2.27, 0, 0.74), (0.03, 0.86, 0.035), M_LIGHT)
    for s in (-1, 1):
        box(f"headlamp{s}", (2.06, s * 0.60, 0.62), (0.16, 0.30, 0.045), M_LIGHT,
            rot=(0, math.radians(-14), math.radians(s * 8)))
        box(f"intake{s}", (0.02, s * 1.0, 0.55), (0.62, 0.05, 0.24), M_CARBON)
        box(f"mirror{s}", (0.50, s * 1.03, 0.90), (0.14, 0.10, 0.06), M_PAINT)
        box(f"mirrorarm{s}", (0.50, s * 0.96, 0.88), (0.03, 0.10, 0.03), M_CARBON)

    # cabin floor / tub hint
    box("tub", (0.0, 0, 0.42), (2.2, 1.5, 0.5), M_CARBON)
    for s in (-1, 1):
        box(f"seat{s}", (-0.30, s * 0.36, 0.62), (0.5, 0.42, 0.5), M_CARBON, rot=(0, math.radians(-8), 0))

    return scene


# ------------------------------------------------------------------ camera
def look_at(ob, target):
    d = Vector(target) - ob.location
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def camera(name, loc, target, ortho=None):
    cd = bpy.data.cameras.new(name)
    cd.type = "ORTHO" if ortho else "PERSP"
    if ortho:
        cd.ortho_scale = ortho
    cd.lens = 55
    ob = bpy.data.objects.new(name, cd)
    bpy.context.collection.objects.link(ob)
    ob.location = loc
    look_at(ob, target)
    return ob


def text_obj(name, body, loc, size, rot, m, align="CENTER"):
    bpy.ops.object.text_add(location=loc, rotation=rot)
    t = bpy.context.object
    t.name = name
    t.data.body = body
    t.data.size = size
    t.data.align_x = align
    t.data.align_y = "CENTER"
    t.data.extrude = 0.0
    assign(t, m)
    return t


def hdim(x1, x2, z, label, m, face_rot=(math.pi / 2, 0, 0), offset=(0, 0, 0)):
    """horizontal dimension line with ticks and a label, in the side plane"""
    t = 0.014
    box(f"dim_{label}_line", ((x1 + x2) / 2 + offset[0], offset[1], z + offset[2]),
        ((x2 - x1), t, t), m)
    for x in (x1, x2):
        box(f"dim_{label}_tick{x:.2f}", (x + offset[0], offset[1], z + 0.07 + offset[2]), (t, t, 0.14), m)
        box(f"dim_{label}_ext{x:.2f}", (x + offset[0], offset[1], z + 0.30 + offset[2]), (t, t, 0.44), m)
    text_obj(f"dim_{label}_txt", label, ((x1 + x2) / 2 + offset[0], offset[1] - 0.02, z + 0.14 + offset[2]),
             0.17, face_rot, m)


def vdim(z1, z2, x, label, m, offset=(0, 0, 0)):
    t = 0.014
    box(f"dim_{label}_line", (x + offset[0], offset[1], (z1 + z2) / 2 + offset[2]), (t, t, (z2 - z1)), m)
    for z in (z1, z2):
        box(f"dim_{label}_tick{z:.2f}", (x + offset[0], offset[1], z + offset[2]), (0.14, t, t), m)
    text_obj(f"dim_{label}_txt", label, (x + offset[0] + 0.26, offset[1], (z1 + z2) / 2 + offset[2]),
             0.17, (math.pi / 2, 0, 0), m)


def blueprint_dims(m):
    Y = -1.9
    hdim(X_TAIL, X_NOSE, -0.46, "4 612", m, offset=(0, Y, 0))
    hdim(X_REAR, X_FRONT, -0.86, "2 730", m, offset=(0, Y, 0))
    vdim(0.0, H, 2.75, "1 148", m, offset=(0, Y, 0))
    text_obj("plan_title", "VELDT KESTREL VK-7/26  ·  SIDE ELEVATION  1:20",
             (0, Y, -1.24), 0.19, (math.pi / 2, 0, 0), m)


def setup_freestyle(scene, on=True):
    scene.render.use_freestyle = on
    vl = scene.view_layers[0]
    vl.use_freestyle = on
    if not on:
        return
    fs = vl.freestyle_settings
    ls = fs.linesets[0] if len(fs.linesets) else fs.linesets.new("ls")
    if ls.linestyle is None:
        ls.linestyle = bpy.data.linestyles.new("kestrel_line")
    ls.select_silhouette = True
    ls.select_border = True
    ls.select_crease = True
    ls.select_edge_mark = False
    ls.linestyle.color = (0.03, 0.03, 0.03)
    ls.linestyle.thickness = 1.5
    scene.render.line_thickness_mode = "ABSOLUTE"
    scene.render.line_thickness = 1.0


def render_views(scene):
    os.makedirs(os.path.join(ROOT, OUT), exist_ok=True)
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 48
    scene.cycles.use_denoising = True
    scene.cycles.device = "CPU"
    scene.render.film_transparent = False
    scene.world.node_tree.nodes["Background"].inputs[0].default_value = (1, 1, 1, 1)
    scene.world.node_tree.nodes["Background"].inputs[1].default_value = 1.0
    if "bp_sun" not in bpy.data.objects:
        ld = bpy.data.lights.new("bp_sun", "SUN")
        ld.energy = 2.4
        ld.angle = math.radians(14)
        ob = bpy.data.objects.new("bp_sun", ld)
        bpy.context.collection.objects.link(ob)
        ob.rotation_euler = (math.radians(54), math.radians(10), math.radians(38))
    setup_freestyle(scene, True)

    M = M_STEEL
    views = [
        ("01-side", (0, -14, 0.55), (0, 0, 0.55), 5.9, (1600, 900)),
        ("02-front", (14, 0, 0.55), (0, 0, 0.55), 3.2, (1100, 900)),
        ("03-top", (0, 0, 14), (0, 0, 0), 5.9, (1600, 900)),
    ]
    for name, loc, tgt, ortho, res in views:
        cam = camera("cam_" + name, loc, tgt, ortho=ortho)
        scene.camera = cam
        scene.render.resolution_x, scene.render.resolution_y = res
        scene.render.filepath = os.path.join(ROOT, OUT, name + ".png")
        bpy.ops.render.render(write_still=True)
        bpy.data.objects.remove(cam, do_unlink=True)

    # side view annotations only for the elevation sheet
    scene.camera = camera("cam_side", (0, -14, 0.55), (0, 0, 0.55), ortho=5.9)
    blueprint_dims(M)
    scene.render.resolution_x, scene.render.resolution_y = (1600, 900)
    scene.render.filepath = os.path.join(ROOT, OUT, "04-side-dimensioned.png")
    bpy.ops.render.render(write_still=True)


def render_beauty(scene):
    os.makedirs(os.path.join(ROOT, OUT), exist_ok=True)
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 64
    scene.cycles.use_denoising = True
    scene.cycles.device = "CPU"
    setup_freestyle(scene, False)
    bg = scene.world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (0.035, 0.035, 0.04, 1)
    bg.inputs[1].default_value = 1.0

    def area(name, loc, energy, size, colour=(1, 1, 1)):
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy = energy
        ld.size = size
        ld.color = colour
        ob = bpy.data.objects.new(name, ld)
        bpy.context.collection.objects.link(ob)
        ob.location = loc
        look_at(ob, (0, 0, 0.5))
        return ob

    area("key", (4.5, -5.0, 5.5), 1400, 5.0, (1.0, 0.97, 0.92))
    area("fill", (-4.0, -4.0, 3.0), 500, 6.0, (0.85, 0.9, 1.0))
    area("rim", (-5.0, 4.5, 4.0), 900, 4.0, (1.0, 0.75, 0.55))

    cam = camera("cam_beauty", (6.2, -6.4, 2.6), (0.1, 0, 0.55))
    cam.data.lens = 62
    scene.camera = cam
    scene.render.resolution_x, scene.render.resolution_y = (1440, 900)
    scene.render.filepath = os.path.join(ROOT, OUT, "05-three-quarter.png")
    bpy.ops.render.render(write_still=True)


def export_all(scene):
    os.makedirs(os.path.join(ROOT, "blender"), exist_ok=True)
    blend = os.path.join(ROOT, "blender", "kestrel-vk7.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend)
    try:
        bpy.ops.export_scene.gltf(filepath=os.path.join(ROOT, "blender", "kestrel-vk7.glb"),
                                  export_format="GLB")
    except Exception as e:
        print("glb export failed:", e)
    try:
        bpy.ops.wm.obj_export(filepath=os.path.join(ROOT, "blender", "kestrel-vk7.obj"))
    except Exception as e:
        print("obj export failed:", e)


if __name__ == "__main__":
    sc = build()
    if MODE in ("blueprint", "all"):
        render_views(sc)
    if MODE in ("beauty", "all"):
        render_beauty(sc)
    if MODE in ("export", "all"):
        export_all(sc)
    print("DONE", MODE)
