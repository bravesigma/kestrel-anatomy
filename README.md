# VELDT KESTREL VK-7/26 — Anatomy №7

An interactive engineering plate for a supercar that does not exist: a five-sheet
homologation dossier that takes the car apart down to every tooth on every gear.

> **AI agent?** Read [`CLAUDE.md`](CLAUDE.md) first — it is the handoff prompt: rules, file
> map, commands, design system, current state and the open questions.

**Live build:** `npm run dev` · `npm run build` → a single self-contained `dist/index.html`.

---

## 1. The skill

The figure work in this repo is built with **[wheresryan22/anatomy](https://github.com/wheresryan22/anatomy)**,
installed as an Agent Skill and committed in full:

```
.claude/skills/anatomy/          SKILL.md + kit/ + references/ + examples/
```

Install used (project scope): `git clone https://github.com/wheresryan22/anatomy .claude/skills/anatomy`

Rules from `SKILL.md` that are actually visible in this build:

| Rule from the skill | Where it shows up |
| --- | --- |
| **Truth first** — collect the real numbers before any geometry | `src/data/kestrel.ts` is one pure module: tooth counts → ratios → road speed, mesh frequency, wheel torque. Nothing on the page is hand-typed. |
| **The object is the explanation** | Sheet 01 is a cutaway elevation, Sheet 02 a gearbox cross-section, Sheet 03 an exploded isometric stack of the eight systems. |
| **Parts list, 40–80 parts** | 10 numbered callouts on Sheet 01, 8 isometric plates on Sheet 03, 8 gear pairs + gate on Sheet 02. |
| **Solids, not wireframes; four-tone shading** | Isometric plates: top `#eae3d5`, x-face `#c6bdac`, y-face `#a79d8c`, and one lit part in cadmium `#d8412a`. |
| **Painter's order, back to front** | Plate side faces sorted by `mx + my` (true depth along the view axis), plates drawn bottom → top. |
| **Lines resolve — no leader floating in the air** | Every callout leader on Sheet 01 and every isometric leader terminates on the part it names. |
| **Framed card: `Fig n`, title, hint, live readout** | Every figure card carries all four. |
| **Calm motion, idle tour, reduced motion** | Exponential needle follow, an idle tour over the eight systems that stops when you touch it, `prefers-reduced-motion` honoured everywhere. |
| **Verify like a critic** | `npx tsc --noEmit` clean, `npm run build` clean; every number cross-checked against the model. |

## 2. The car (all nominal, all fictional)

| | |
| --- | --- |
| Layout | Mid-engine hypercar, LMH-derived road homologation |
| Chassis | VK-7/26 · carbon monocoque 63 kg, Ti subframes, 42 000 Nm/deg |
| Engine | 60° V12, flat-plane crank, 5 996 cc, 94.0 × 72.0 mm, 13.2 : 1, redline 9 800 rpm |
| Output | 1 020 hp @ 9 400 + 120 kW MGU-K = **1 181 hp**, 980 Nm |
| Gearbox | 7-speed sequential dog-clutch transaxle, 42 ms, 74 kg, Σ teeth 94 per pair |
| Final drive | 45 : 13 = 3.4615, hypoid |
| Mass | 1 498 kg kerb, 48 : 52 |
| Aero | CdA 0.673, ClA 3.60, 1 083 kg downforce @ 250 km/h, wing 12° → 68° in 0.6 s |
| Performance | 0–100 2.6 s · 0–200 7.4 s · ¼ mile 9.84 s @ 241.6 km/h · 441 km/h drag-limited |

### The seven gears, from the tooth counts

Every main-train pair sums to **94 teeth**, so one hob cuts all seven and the shaft
centres never move from **164.5 mm**.

| Gate | Driver | Driven | Ratio | × final | v max @ redline | rpm @ 100 km/h | Wheel torque | Mesh @ redline |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R | 20 T | 68 T (+30 idler) | 3.4000 | 11.7692 | 53.4 km/h @ 4 500 | — | 10 611 Nm | 1 500 Hz |
| 1 | 24 T | 70 T | 2.9167 | 10.0962 | 135.5 km/h | 7 234 | 9 103 Nm | 3 920 Hz |
| 2 | 28 T | 66 T | 2.3571 | 8.1593 | 167.6 km/h | 5 846 | 7 356 Nm | 4 573 Hz |
| 3 | 33 T | 61 T | 1.8485 | 6.3986 | 213.7 km/h | 4 585 | 5 769 Nm | 5 390 Hz |
| 4 | 38 T | 56 T | 1.4737 | 5.1012 | 268.1 km/h | 3 655 | 4 599 Nm | 6 207 Hz |
| 5 | 43 T | 51 T | 1.1860 | 4.1055 | 333.1 km/h | 2 942 | 3 702 Nm | 7 023 Hz |
| 6 | 48 T | 46 T | 0.9583 | 3.3173 | 412.3 km/h | 2 377 | 2 991 Nm | 7 840 Hz |
| 7 | 53 T | 41 T | 0.7736 | 2.6778 | 510.8 km/h | 1 919 | 2 414 Nm | **8 657 Hz** |

Step between gates holds at 1.237 – 1.275 ×. 7th is geared to 510.8 km/h; the car is
drag-limited to **441 km/h at 8 461 rpm in 7th**, so the last gate never reaches its
theoretical maximum. Reverse runs an idler on a third shaft — the only gear whose
driven wheel turns the same way as the crank.

## 3. The render plates

Seven Blender-grade studio renders live in **`renders/`** (PNG, committed in full).
The site serves optimised JPEG copies from `src/assets/plates/`.

| File | Plate | What it is |
| --- | --- | --- |
| `renders/01-hero.png` | I | Three-quarter front, warm key, 50 mm |
| `renders/02-transaxle.png` | II | Rear deck off — transaxle, crown wheel, inboard dampers |
| `renders/03-v12.png` | III | The V12, Inconel headers straw-blue at 1 050 °C |
| `renders/04-cockpit.png` | IV | The cell — fixed shells, harness laid open |
| `renders/05-brake.png` | V | Corner — 410 mm CCM-R, six-piston monobloc |
| `renders/06-gearset.png` | VI | The seven pairs laid out on the bench |
| `renders/07-rear.png` | Interleaf | Rear, wing at 68°, dark studio |

## 4. Repository layout

```
renders/                 the seven render PNGs (the folder GitHub keeps)
src/assets/plates/       optimised JPEGs the page actually loads
src/data/kestrel.ts      the single model: teeth → every other number
src/components/
  Elevation.tsx          Sheet 01 — cutaway side elevation, 10 callouts
  Gearbox.tsx            Sheet 02 — gate, meshing pair, cross-section, table
  Tach.tsx               Fig. 2A — 10 000 rpm dial, shift lights, ghost needle
  Anatomy.tsx            Sheet 03 — exploded isometric stack, eight systems
.claude/skills/anatomy/  the skill, committed in full
```

## 5. Open questions for the next sheet

1. Should the car keep its hybrid MGU-K, or go to a pure 6.0 V12 and lose 161 hp?
2. Do you want a **live3D gearbox** (the skill's beta `turn.mjs` mode) instead of the SVG cross-section?
3. Should Sheet 01 become an **isometric exploded cutaway** in the kit's own camera, rather than a side elevation?
4. Do you want the five original renders replaced with a new dark-studio set, or kept alongside?
5. Should the dossier print as A4 (`scripts/print.mjs` — poster / drawing / detailed)?

Fictional vehicle, drawn for study. Sheet set 2026.
