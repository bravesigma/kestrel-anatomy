# ANALYSE v1 — the current model, roasted

**Subject:** `blender/kestrel-vk7.blend` (built by `blender/kestrel.py`, 4.2.9 LTS)
**Method:** 15 renders from 15 angles (`renders/analysis/a01 … a15`), a bmesh audit of all
60 objects, and a delta table against the dossier's own specification.
**Verdict:** the bounding box is right and everything inside it is wrong.

---

## 1. Evidence (numbers, not opinions)

| Check | Result |
| --- | --- |
| Overall L × W | **4.612 × 2.014 m — correct** |
| Overall H (body shell alone) | **0.905 m vs 1.148 m spec — 243 mm short** |
| Non-manifold edges (body) | **139** |
| N-gons | **182** (156 of them in the body) |
| Asymmetric vertices | **236 of 1 884 = 12.53 %** |
| Total geometry | **4 003 verts / 3 055 faces** |
| Objects | **60, of which 46 are 8-vertex cubes (77 %)** |
| Diffuser ramp | **9° modelled vs 14° in CALLOUTS 09** |
| Wing angle | **6° fixed vs 12°/68° in SPEC** |
| Door shutlines | **not modelled** (spec: 3.0 mm ±0.4) |
| Centre-lock nut | **not modelled** (spec: centre-lock) |
| Exhaust | **not modelled** (spec: Inconel, above the diffuser) |
| Gearbox / seven speeds | **not modelled — the dossier's entire subject** |
| Front tyre outer face | y = 0.9665 → **40 mm inside the body line** |
| Rear tyre outer face | y = 0.9855 → **14 mm inside the body line** |

A production car mesh is 200 000–2 000 000 polygons. This one is **3 055**, and 46 of its
60 objects are the cube Blender starts with.

---

## 2. The problems — 190 of them

### A. Silhouette and proportion (1–24)

1. From `a09-high45` it reads as a closed-cockpit LMP car, not a hypercar — the whole
   brief is missed in one glance.
2. The roofline holds 1.13–1.148 m for 1.6 m of length: a flat plateau, not a roof.
3. There is no windscreen rake as a *line* — the greenhouse just swells out of the deck.
4. The nose is a 0.44 m vertical wall (`a01-front`); a road car nose ends near 0.28 m.
5. The tail is a soft round bulge (`a05-rear`), not the Kamm cut the spec implies.
6. Plan view is a lozenge: no front fender crest, no rear haunch, no coke-bottle waist.
7. The shoulders are at a constant 1.007 m from nose-to-tail region — no taper to the tail.
8. The underbody is a flat slab at 75 mm over the full 4.6 m; real floors rake up 2–3°.
9. No front splitter lip beyond the box — the "splitter" is a brick under the nose.
10. The wheelbase (2 730) is right but visually the cabin sits 200 mm too far rearward for
    a car with a 950 mm front overhang — the driver is behind the axle line entirely.
11. Ride height and tyre radius agree (75 mm floor, 347 mm tyre) yet the car looks jacked
    up because the arch openings are cut to a fixed radius unrelated to the body edge.
12. The body is 905 mm tall but the roof is 1 148 mm: **two shells, no continuous
    silhouette** — from the side you can see where one object stops and the other starts.
13. The greenhouse base is `TOP(x) − 0.07`, so it sinks 70 mm into the body and creates a
    hidden intersection instead of a beltline.
14. No tumblehome: the flanks are vertical from sill to shoulder.
15. No diffuser-to-body transition — the diffuser is a separate brick bolted underneath.
16. Front and rear overhangs are within 18 mm of each other; mid-engine cars don't do that.
17. The nose tip (0.62 half-width) is as wide as a truck bed relative to the cabin (0.82).
18. The car has no visible fuel filler, tow eye, or antenna — a homologation car has all three.
19. The overall proportion is 4.61 long × 1.15 tall = 4.0:1, but it *reads* 3.4:1 because
    the roof slab is visually thick.
20. Nothing in the model suggests the 61 % diffuser downforce claim — the floor is flat.
21. No front louvres, no fender vents, no brake extraction slots.
22. The A-pillar, B-pillar and C-pillar are all the same surface — there are no pillars.
23. The rear deck has no engine cover, no slats, no viewing window over the V12.
24. `a10-low` shows the car floating: no contact shadow, no ground plane, nothing to judge
    stance against.

### B. Surfacing and topology (25–50)

25. **139 non-manifold edges** on the body. Not a style choice — a broken mesh.
26. **156 n-gons** in the body alone; n-gons on a curved loft shade as creases.
27. **12.53 % of vertices have no mirror twin.** A car body must be mirror-symmetric.
28. The two wheel-arch booleans left the mesh non-manifold and asymmetric at the same time.
29. No edge crease or edge-mark anywhere, so Freestyle draws almost no panel lines.
30. Smooth shading is applied to every polygon of the body with no angle limit — the arch
    edges melt into the flank (`a13-wheel-close` shows a soft smudge where a lip should be).
31. The arch openings have no rolled lip, no flange, no thickness — they are holes.
32. There are no shutlines: no door, no bonnet, no engine cover, no boot.
33. The spec's 3.0 mm ±0.4 panel gap appears nowhere in the geometry.
34. No surface curvature continuity — the loft is C0 at every keyframe station, so the
    highlight breaks at each of the 46 stations (`a09-high45` shows banding on the deck).
35. The section function has dead code: `y = hw_b*math.cos(math.pi - th)*-1` is written and
    immediately overwritten on the next line.
36. `section()` takes a `crown_index` parameter it never uses.
37. `lerp()` returns 2-tuples for TOP and 1-tuples for BOT through the same call signature —
    it works by accident and will silently return the wrong arity if a key is added.
38. Face creation failures are swallowed by `try/except ValueError: pass` — that is how you
    get 139 non-manifold edges and a green checkmark.
39. End caps are single n-gons over 40+ non-coplanar vertices — guaranteed shading artefacts.
40. `remove_doubles(dist=0.0008)` runs *after* the caps, so it can weld a cap to a wall.
41. No UVs. None. Not a single unwrap on 60 objects.
42. No weighted normals, no auto-smooth angle, no bevel modifier on any hard edge.
43. The body has no material seams — one material over 1 629 faces.
44. The boolean solver is EXACT but the cutters are 64-vert cylinders, so the arch edge is a
    64-gon polyline pretending to be a circle.
45. No thickness anywhere: every shell is a single surface, so from below (`a11-under`) the
    car is hollow.
46. The greenhouse is a separate closed shell that interpenetrates the body — no boolean
    union, so the intersection line is whatever the renderer guesses.
47. The `tub` box (2.2 × 1.5 × 0.5) is buried inside the body and contributes nothing.
48. The two `seat` boxes poke through the greenhouse (`a09-high45` — two grey slabs on the
    roof line). Dead geometry that is visible through the glass.
49. Object naming is a mess: `endplate-1` / `endplate1`, `mirrorarm1`, `strake0…3` — no
    hierarchy, no collections, nothing grouped by assembly.
50. There is no origin strategy: objects sit wherever `box()` dropped them.

### C. Wheels, tyres, brakes (51–72)

51. **The rims are invisible.** The tyre is a solid cylinder; the rim is buried inside it.
52. `a13-wheel-close` is a flat dark disc. That is the whole wheel assembly: a disc.
53. The five spokes are cubes buried inside a solid rim cylinder — they have never been seen.
54. The brake disc and caliper are inside the tyre as well. The orange caliper in the spec
    exists in the file and appears in no render.
55. There is no centre-lock nut — the spec says centre-lock, the model says nothing.
56. The tyre has no tread pattern, no shoulder radius, no sidewall bulge, no lettering.
57. Tyre edges are sharp 90° corners; real tyres have a 12–18 mm shoulder radius.
58. Rim diameter is right (254/266.7 mm) but the rim face is flat — no lip, no barrel,
    no offset, no concave.
59. Front wheels sit 40 mm inside the body line, rears 14 mm — the stance is inconsistent
    corner to corner.
60. The wheel-arch radius is `R + 75 mm` at both ends, so the gap over the front tyre and
    the rear tyre is visually identical despite different tyre diameters.
61. No suspension geometry is modelled: no wishbone, no pushrod, no rocker, no damper —
    all of it is specified in Sheet 01.
62. Wheels are dead straight; there is no steering axis, no camber, no toe.
63. No wheel wells inside the arch — the floor continues straight across, so from `a11-under`
    the tyre passes through solid geometry.
64. The disc has no drilling, no vanes, no hat.
65. The caliper is one 100 × 91 × 170 mm box — not a monobloc, not a piston, not a pad.
66. No hub, no upright, no ball joint, no bushing — nothing for the suspension to attach to.
67. Wheel objects have no parent; rotating a "wheel" rotates a cylinder, not an assembly.
68. Rim material is `metallic 1.0, roughness 0.28` on a flat disc — it reads as grey plastic.
69. The tyre material is `0.07 grey, roughness 0.9` — in `a05-rear` the tyres are black holes
    with no shape at all.
70. No sidewall shading break, so the tyre and the arch shadow merge into one blob.
71. Track values are taken from the spec (1 668 / 1 626) but the *rear track is narrower
    than the front* — nobody has questioned it, and the model copies it blindly.
72. Nothing marks the wheel centre in the blueprint, so the two track dimensions cannot be
    checked against the drawing.

### D. Aerodynamics (73–88)

73. The wing is a 320 × 2 000 × 45 mm box. It is a shelf, not an aerofoil.
74. Wing incidence is fixed at 6°; the spec says 12° low and 68° DRS. Neither is modelled.
75. There is no DRS actuator, no pivot, no hydraulic ram.
76. The pylons are 50 × 45 × 300 mm boxes with a 16° tilt — they do not blend into the deck.
77. Endplates are flat orange rectangles with no chord, no slot, no cut-out.
78. The wing sits at z = 1.06 with a visible daylight gap above the deck — it hovers.
79. Diffuser ramp is 9° in the model and 14° in CALLOUTS 09. The dossier contradicts itself
    and the model picked the wrong one.
80. The four strakes hang *below* the diffuser plane like legs (`a05-rear`).
81. Strakes are 18 mm thick boxes — no NACA profile, no sweep, no end plates.
82. There is no underfloor, no venturi tunnel, no throat — the spec claims ground effect.
83. No front splitter fence, no dive planes, no canards.
84. No side-skirt undercut: the flank meets the floor at a right angle.
85. No rear louvres, no brake ducts, no NACA ducts anywhere.
86. Cooling exits are not modelled — the spec has three radiators and two intercoolers.
87. `ClA 3.60` and `CdA 0.673` are quoted on the page; nothing in the geometry supports
    either number, and no CFD or aero-body check has been run.
88. The light bar, wing and diffuser all float free of the surfaces they should be mounted to.

### E. Glazing (89–98)

89. The "glass" has no transmission — it is an opaque grey solid. You cannot see in.
90. The greenhouse is one continuous loft: no windshield, no side glass, no backlight split.
91. There is no window frame, no seal, no quarter-light.
92. The glass extends 70 mm *into* the body, so the lower edge is a buried intersection.
93. The roof highlight is broken by two n-gons flagged in the audit.
94. No sun visor, no mirror inside, no harness slot in the seat back.
95. The windscreen has no wiper, no camera housing, no ASL (aimed sun strip).
96. Glass material has no IOR, no coating, no tint gradient — spec says nothing, model says less.
97. From `a09-high45` the roof reads as a grey plate dropped on a white bar of soap.
98. No roof scoop or intake over the cabin, which every LMH-derived road car has.

### F. Interior (99–107)

99. Two cubes for seats. That is the entire interior.
100. No steering wheel, no column, no dashboard, no display.
101. No pedals — spec says adjustable pedal box.
102. No harness, no roll hoop, no door bar.
103. No centre tunnel, no gear lever — spec says sequential lever on the tunnel.
104. No floor, no bulkhead, no fire extinguisher, no extinguisher handle.
105. The `tub` cube is 1.5 m wide inside a 2.014 m body — it does not represent the tub.
106. Nothing in the interior can be seen anyway, because the glass has no transmission.
107. The two seat cubes poke through the roof. Interior geometry is *outside* the car.

### G. Lights, intakes and trim (108–122)

108. Headlamps are two boxes rotated 14° and 8° — they float in front of the nose
     (`a09-high45`: two peach slabs hanging off the front).
109. No lens, no reflector, no LED signature, no housing depth.
110. The tail light is a single 30 × 860 × 35 mm orange bar floating in the deck
     (`a05-rear`: a thin orange line with nothing around it).
111. No light bar recess, no bezel, no difference between lit and unlit.
112. The side intakes are 620 × 50 × 240 mm boxes stuck on the flank — grey plates, not
     ducts. In `a09-high45` they read as stuck-on patches.
113. Intakes have no depth, no mesh, no internal ducting to the intercoolers.
114. Mirrors are 140 × 100 × 60 mm boxes on 100 mm arms — no aero shape, no glass.
115. Mirror position (y = ±1.03) puts them 23 mm outside the body — barely protruding.
116. No door handles, no flush latch, no push-button (spec has doors that cut the roof).
117. No fuel filler cap, no air jack points, no tow-eye receptacle.
118. No exhaust outlets at all — spec: Inconel 625, 4.1 kg, above the diffuser.
119. No rear fog light, no reverse light, no number-plate recess.
120. No badges, no type-approval plate, no VIN plate.
121. No aerial, no camera (many rivals use camera mirrors — nothing here).
122. Every trim part is an untextured flat colour; there is no carbon weave, no anodising,
     no chrome, no rubber seal anywhere in the file.

### H. The subject of the dossier (123–130)

123. **The seven-speed gearbox is not in the gearbox model.** Not one gear.
124. No engine, no V12, no cylinder banks, no plenum, no turbos.
125. No exhaust manifold, no intercooler, no radiator — the "Circulation" and "Respiration"
     systems in Sheet 03 have no geometry behind them.
126. No monocoque, no subframes, no suspension — "Skeleton" and "Joints" are prose only.
127. The `.blend` cannot support a single cutaway view, which is what Sheet 01 claims to be.
128. There is no exploded-view capability: nothing is parented, nothing has an assembly tree.
129. No section planes, no cutaway object, no hide/reveal groups.
130. The file is a shell with details glued on, not a car with systems inside it.

### I. Mesh integrity (131–140)

131. 139 non-manifold edges — a mesh you cannot 3D-print, cannot boolean again, and cannot
     hand to a surface modeller.
132. 182 n-gons — every one a potential shading break.
133. 12.53 % asymmetry — mirror-modelling would fail immediately.
134. 4 003 vertices total; the front wheel arch alone should carry more than that.
135. 46 of 60 objects are six-face cubes — 77 % of the model is Blender's default shape.
136. No subdivision surface, no control cage, no crease weights.
137. No normals check has ever been run (`Mesh > Normals > Recalculate` would already move
     parts of the arch).
138. No non-manifold, no loose-verts and no self-intersection report is stored with the file.
139. Object count60, collection count 1 — everything is in `Collection`.
140. File size 1.3 MB, which for a car model is a rounding error.

### J. Materials and shading (141–149)

141. Paint is `0.80 grey`. The launch colour is not in the file.
142. Clearcoat is set to 0.6 but there is no environment to reflect, so it does nothing.
143. Glass has no transmission — see E.
144. Seven materials for 60 objects; no material slots per face, no decals, no livery.
145. No carbon-fibre weave, no brushed magnesium, no anodised accent — all flat Principled.
146. No bump, no normal map, no roughness variation anywhere.
147. No UV unwrap (repeated from B because it deserves to be).
148. Tyres are `0.07 / 0.9 rough` — pure shadow in every render.
149. The orange accent (`0.85, 0.26, 0.16`) appears on endplates and calipers only, with no
     logic — the dossier's cadmium is used as a sticker, not as a design decision.

### K. The blueprint sheet (150–163)

150. The "blueprint" background is 0.9 grey, not white, not blue-print, not paper.
151. There is **no title block** — no drawing number, no scale, no projection symbol, no
     revision, no drawn-by, no date.
152. The scale claim "1:20" is a lie: at ortho 5.9 m across 1 600 px the drawing is roughly
     1:2.7 on a 1600-px sheet, and unprintable at 1:20 on A3.
153. Only three dimensions exist (4 612, 2 730, 1 148) on a homologation drawing.
154. Track (1 668 / 1 626), overhangs (950 / 932), wheel diameters (693.5 / 740.4), ride
     height (75), and the 14° diffuser are all undimensioned.
155. The "1 148" dimension sits at x = 2.75 m with **no extension lines touching the car** —
     a floating number (`04-side-dimensioned.png`).
156. The title text is placed at z = −1.24 m, outside the 5.9 m ortho frame — it is cropped
     out of its own drawing.
157. Extension lines are modelled as 14 mm boxes that stop 80 mm short of the object.
158. There are no section arrows, no detail circles, no revision triangles.
159. The front elevation has no dimensions at all.
160. The plan view has no centreline, no dimensions, no symmetry mark.
161. No first-angle/third-angle projection symbol — a machinist cannot read the sheet.
162. Dimension text is Blender text objects with `extrude = 0`, so they are zero-thickness
     faces that will disappear from any export except the render.
163. No border, no margin, no sheet numbering ("sheet 3 of 5") on the drawing itself.

### L. Render and presentation (164–172)

164. The car floats in a grey void — no ground plane, no shadow catcher, no contact.
165. No studio, no backdrop, no turntable, nothing to give scale.
166. 24 samples with denoising still leaves blotchiness in the arch shadows (`a05-rear`).
167. One sun plus a white world = flat, directionless light; no key/fill/rim in the analysis set.
168. The beauty shot uses three area lights and no HDRI, so the paint has nothing to reflect.
169. Lens choices are arbitrary: 58 mm default, 85 mm for close-ups, 62 mm for the beauty —
     no consistent focal length across the sheet set.
170. Camera height is never stated; half the analysis views are from a human eye height that
     flatters nothing.
171. `a13-wheel-close` is focused on a black disc — a close-up that shows no detail because
     there is no detail to show.
172. No turntable, no contact sheet, no wireframe pass, no clay pass, no topology overlay.

### M. Specification consistency (173–180)

173. Height: spec 1 148 mm, model shell 905 mm. Nobody reconciled them.
174. Diffuser: 14° in prose, 9° in geometry.
175. Wing: 12°/68° in prose, 6° in geometry.
176. Rear track narrower than front track — copied from the spec without question; either
     the spec is wrong or the model is.
177. Top speed 441 km/h and geared 510.8 km/h are on the page, but no aero body exists to
     make either true.
178. Sheet 01 claims "cut away" — the model has no cutaway.
179. The dossier says "every number comes from the model"; the model's own dimensions were
     never fed back into the mesh (height failed the check).
180. `renders/blender/` is labelled a blueprint but is a clay render with lines.

### N. Code and pipeline (181–190)

181. `kestrel.py` builds everything in one 470-line function — no assembly functions, no
     reuse, no test.
182. Wheel construction is copy-pasted four times inside a loop that still hardcodes
     `R_F if x > 0 else R_R` in three places.
183. The arch cutter's z uses a conditional expression `(R_F if x > 0 else R_R)` written as
     `r if False else (...)` — dead branch left in the code.
184. `box()` applies scale via `bpy.ops.object.transform_apply` with no active-object guard —
     it will transform whatever happens to be selected.
185. No `if __name__ == "__main__"` guard discipline in `analyse.py` for the module-level
     build (it builds on import).
186. No export validation: `.glb` and `.obj` are written without checking that the mesh is
     manifold first — the files ship broken.
187. No CI, no render check, no golden image, no `--audit` equivalent for Blender (the
     anatomy skill has one; this pipeline does not).
188. `/tmp/blender` is hardcoded in the docs and gets wiped with every sandbox reset — the
     toolchain is not reproducible from the repo.
189. No `requirements`/setup script: installing this model takes 600 words of chat history.
190. Nothing in `CLAUDE.md` yet says how to rebuild the renders, so the next agent starts
     from zero — which is exactly how this file got written.

---

## 3. Fix plan

**P0 — the model is not shippable until these are done**

| # | Fix | Effort |
| --- | --- | --- |
| 1 | Rebuild the wheel as a real assembly: tyre (torus-ish with shoulder), rim barrel + lip + face, 5 open spokes, disc, caliper, centre-lock. Cut the arch to `R + 35 mm`. | 1 session |
| 2 | Repair the body: re-loft with quads only, cap with triangles, run a manifold check that **fails the build** (139 → 0). | 1 session |
| 3 | Enforce mirror symmetry in the loft itself; audit must read 0.00 % asymmetric. | hours |
| 4 | Union the greenhouse into the body, then cut a real beltline. | hours |
| 5 | Feed the spec back in: body height must measure 1.148 m or the spec changes. | 1 hour |
| 6 | Model the exhaust, the shutlines and the centre-lock — three lines of the spec that are visibly absent. | 1 session |

**P1 — makes it look like a car**

7. Reshape the nose (0.44 → 0.28 m tip) and cut a flat Kamm tail.
8. Give the roof a real profile: peak at −0.20, fastback into the deck.
9. Recess the intakes, flush the lamps, add lens geometry.
10. Wing as a NACA section with a pivot, at 12°, with actuators.
11. Diffuser to 14° with strakes *inside* the ramp.
12. Underfloor with two venturi tunnels and a real throat.
13. Add the seven-speed transaxle and the V12 as visible geometry — the dossier's subject.

**P2 — makes it a document**

14. Title block, projection symbol, revision table, sheet numbers.
15. Dimension everything the spec claims: track, overhangs, wheel dia, ride height, angles.
16. Fix the two cropped/floating dimensions (title at z = −1.24, "1 148" at x = 2.75).
17. White paper, black line, one accent — and a consistent50 mm focal length across the set.
18. Ground plane + contact shadow for every render.
19. Rebuild `/tmp/blender` as a script in the repo (`setup.sh`) so the pipeline survives resets.

---

## 4. What "done" looks like

- `non-manifold = 0`, `ngon = 0`, `asymmetric = 0.00 %`, `H = 1.148 m ± 0.002`.
- Every spec row in the dossier has a matching geometric feature, checked by script.
- One render set at one focal length, on paper, with a title block.
- A cutaway that actually cuts, showing the gearbox the whole dossier is about.
- `blender/setup.sh` + `blender/kestrel.py` reproduce every file in this repo from scratch.

**Reproduce this analysis:**

```sh
blender -b --factory-startup -P blender/analyse.py -- --out renders/analysis
```

Evidence: `renders/analysis/a01-front.png` … `a15-tail-close.png` (15 views).
