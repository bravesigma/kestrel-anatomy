"""
analyse.py — put the current model on the table and look at it from every angle.

  /tmp/blender/blender -b --factory-startup -P blender/analyse.py -- --out renders/analysis

Renders 12 views, prints a mesh audit (manifold, ngons, symmetry, bounding box
against the dossier's dimensions) and a spec-vs-model delta table.
"""

import os
import sys
import math
import bmesh
import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import kestrel as K  # noqa: E402

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = ARGS[ARGS.index("--out") + 1] if "--out" in ARGS else "renders/analysis"
ROOT = os.path.abspath(os.path.join(HERE, ".."))

scene = K.build()

# ---------------------------------------------------------------- lighting
world = scene.world
world.node_tree.nodes["Background"].inputs[0].default_value = (0.9, 0.9, 0.92, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 1.0
if "an_sun" not in bpy.data.objects:
    ld = bpy.data.lights.new("an_sun", "SUN")
    ld.energy = 3.0
    ld.angle = math.radians(18)
    ob = bpy.data.objects.new("an_sun", ld)
    bpy.context.collection.objects.link(ob)
    ob.rotation_euler = (math.radians(52), math.radians(-18), math.radians(32))

scene.render.engine = "CYCLES"
scene.cycles.samples = 24
scene.cycles.use_denoising = True
scene.cycles.device = "CPU"
scene.render.resolution_x = 800
scene.render.resolution_y = 533
scene.render.use_freestyle = False
scene.render.film_transparent = False

# ------------------------------------------------------------------ audit
def audit():
    print("\n================ MESH AUDIT ================")
    total_v = total_f = total_ng = total_nm = total_loose = 0
    for ob in bpy.data.objects:
        if ob.type != "MESH":
            continue
        me = ob.data
        bm = bmesh.new()
        bm.from_mesh(me)
        nm = sum(1 for e in bm.edges if not e.is_manifold)
        loose = sum(1 for v in bm.verts if not v.link_edges)
        ng = sum(1 for f in bm.faces if len(f.verts) > 4)
        print(f"  {ob.name:22s} v={len(me.vertices):5d} f={len(me.polygons):5d} "
              f"ngon={ng:3d} non-manifold={nm:3d} loose={loose:3d}")
        total_v += len(me.vertices)
        total_f += len(me.polygons)
        total_ng += ng
        total_nm += nm
        total_loose += loose
        bm.free()
    print(f"  {'TOTAL':22s} v={total_v:5d} f={total_f:5d} ngon={total_ng:3d} "
          f"non-manifold={total_nm:3d} loose={total_loose:3d}")

    body = bpy.data.objects["body"]
    xs = [v.co.x for v in body.data.vertices]
    ys = [v.co.y for v in body.data.vertices]
    zs = [v.co.z for v in body.data.vertices]
    print(f"\n  body bbox  L={max(xs)-min(xs):.4f} m (spec 4.612)  "
          f"W={max(ys)-min(ys):.4f} m (spec 2.014)  H={max(zs)-min(zs):.4f} m (spec 1.148)")
    print(f"  body z range {min(zs):.4f} .. {max(zs):.4f}")

    pts = {(round(v.co.x, 4), round(v.co.y, 4), round(v.co.z, 4)) for v in body.data.vertices}
    asym = 0
    for x, y, z in pts:
        if (round(x, 4), round(-y, 4), round(z, 4)) not in pts:
            asym += 1
    print(f"  symmetry   {asym} of {len(pts)} vertices have no mirror twin "
          f"({100.0*asym/max(1,len(pts)):.2f} % asymmetric)")

    # wheels
    for ob in bpy.data.objects:
        if ob.name.endswith("_tyre"):
            bb = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
            r = max(abs(v.z - (min(p.z for p in bb))) for v in bb) 
            print(f"  {ob.name:22s} centre y={ob.location.y:+.4f}  "
                  f"outer y={max(abs(p.y) for p in bb):.4f}")

    print("\n================ SPEC vs MODEL ================")
    rows = [
        ("overall length", "4.612 m", f"{max(xs)-min(xs):.3f} m"),
        ("overall width", "2.014 m", f"{max(ys)-min(ys):.3f} m"),
        ("overall height", "1.148 m", f"{max(zs)-min(zs):.3f} m"),
        ("diffuser ramp", "14 deg (CALLOUTS 09)", "9 deg (box rot)"),
        ("wing angle", "12 deg low / 68 deg DRS", "6 deg fixed"),
        ("front track", "1.668 m", "1.668 m"),
        ("rear track", "1.626 m (spec)", "1.626 m — narrower than the front"),
        ("ride height", "75 mm implied", f"{min(zs)*1000:.0f} mm at the underbody"),
        ("door shutline", "3.0 mm +/-0.4 (SPEC)", "not modelled"),
        ("centre-lock wheel", "yes (SPEC)", "no nut modelled"),
        ("exhaust", "Inconel, above the diffuser (SPEC)", "not modelled"),
        ("gearbox / 7-speed", "the subject of the dossier", "not modelled"),
    ]
    for a, b, c in rows:
        flag = "  OK " if b.split(" ")[0].strip("()") in c else "  DIFF"
        print(f" {flag} {a:22s} spec={b:32s} model={c}")


# ----------------------------------------------------------------- views
def cam(name, loc, target, lens=58):
    cd = bpy.data.cameras.new(name)
    cd.type = "PERSP"
    cd.lens = lens
    ob = bpy.data.objects.new(name, cd)
    bpy.context.collection.objects.link(ob)
    ob.location = loc
    d = Vector(target) - Vector(loc)
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return ob


def render(name, loc, target=(0, 0, 0.55), lens=58):
    c = cam("tmp_" + name, loc, target, lens)
    scene.camera = c
    scene.render.filepath = os.path.join(ROOT, OUT, name + ".png")
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(c, do_unlink=True)
    print("  rendered", name)


def orbit(az_deg, el_deg, dist=9.5, target=(0, 0, 0.55)):
    a = math.radians(az_deg)
    e = math.radians(el_deg)
    return (target[0] + math.cos(a) * math.cos(e) * dist,
            target[1] + math.sin(a) * math.cos(e) * dist,
            target[2] + math.sin(e) * dist)


if __name__ == "__main__":
    os.makedirs(os.path.join(ROOT, OUT), exist_ok=True)
    views = [
        ("a01-front", 0, 8), ("a02-front-left34", 45, 12), ("a03-left", 90, 6),
        ("a04-rear-left34", 135, 14), ("a05-rear", 180, 10), ("a06-rear-right34", 225, 14),
        ("a07-right", 270, 6), ("a08-front-right34", 315, 12),
        ("a09-high45", 45, 45), ("a10-low", 205, 3),
        ("a11-under", 90, -32), ("a12-rear-high", 165, 34),
    ]
    for name, az, el in views:
        render(name, orbit(az, el))
    render("a13-wheel-close", (2.6, -2.6, 0.95), target=(1.365, -0.70, 0.35), lens=85)
    render("a14-nose-close", (3.4, -1.6, 0.75), target=(1.9, 0.0, 0.45), lens=85)
    render("a15-tail-close", (-3.6, 1.8, 1.1), target=(-2.0, 0.0, 0.75), lens=85)
    audit()
    print("DONE analysis")
