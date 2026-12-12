# CLAUDE.md — read this before you touch anything

> **Handoff prompt.** Any AI agent (Claude, Codex, Cursor, Antigravity, Gemini) starts here.
> Read this file, then `README.md`, then the four source files listed under *Read in this order*.
> Do not start work until you understand the **model-first rule**.

---

## 1. What this project is

A single-page **factory homologation dossier** for the **VELDT KESTREL VK-7/26** — a
mid-engine hypercar that does not exist — drawn as five interactive sheets. It is built
with the **[anatomy](https://github.com/wheresryan22/anatomy)** agent skill: figures are
real machines made of many small precise parts, and **every number on the page comes from
one pure model**, not from copy.

Repo: `github.com/bravesigma/kestrel-anatomy` · branch `master` · build output is a single
self-contained `dist/index.html` (no runtime fetches, images inlined as base64).

## 2. Non-negotiable rules

1. **Model first.** `src/data/kestrel.ts` is the only place a number is defined. Tooth
   counts → ratios → road speed, rpm, mesh frequency, wheel torque, tractive g. If you find
   yourself typing a figure into JSX, derive it instead. After any change, re-verify the
   derived tables (see §6).
2. **Push after every single step.** Small tasks, one commit each, push immediately:
   ```sh
   git add -A && git -c user.name=bravesigma commit -m "step N: …" && git push origin master
   ```
   The user has been rate-limited repeatedly. Never batch work without committing it.
   **Never commit the GitHub PAT.** If `.git` is gone (the sandbox resets it), re-link with
   `git init && git remote add origin https://x-access-token:$GITHUB_TOKEN@github.com/bravesigma/kestrel-anatomy.git && git fetch origin master && git update-ref refs/heads/master FETCH_HEAD && git add -A`.
3. **The skill stays installed** at `.claude/skills/anatomy/` and is committed. Read its
   `SKILL.md` before drawing any figure; follow its craft rules (solids not wireframes,
   four-tone shading, painter's order, leaders that terminate on a part, framed card with
   `Fig n` / title / hint / live readout, calm motion, reduced motion, idle tour).
4. **Tailwind v4.** `src/index.css` must keep `@import "tailwindcss";` as line 1. The theme
   lives in `@theme { … }`. Never convert it to `@tailwind` directives.
5. **Verify before you push.** `npx tsc --noEmit` must be silent and `npm run build` must
   succeed. Both are cheap; run them every time.
6. **Do not delete `renders/`** — it is the folder of real render PNGs the user asked for.
   `public/renders/` was removed on purpose (it duplicated 40 MB).

## 3. Read in this order

| # | File | Why |
|---|---|---|
| 1 | `CLAUDE.md` (this file) | rules + state |
| 2 | `README.md` | the full spec, the verified gear table, the skill mapping |
| 3 | `src/data/kestrel.ts` | the model — car, 8 gears, spec, callouts, 8 systems |
| 4 | `src/App.tsx` | page structure: cover → sheets → colophon |
| 5 | `src/components/Gearbox.tsx` | Sheet 02, the subject of the whole dossier |
| 6 | `src/components/Elevation.tsx` | Sheet 01 cutaway |
| 7 | `src/components/Anatomy.tsx` | Sheet 03 isometric stack |
| 8 | `src/components/Tach.tsx` | Fig. 2A instrument |

## 4. Commands

```sh
npm run dev        # local dev server
npm run build      # → dist/index.html (single file, ~3.4 MB with inlined plates)
npx tsc --noEmit   # type check — must be silent
convert renders/06-gearset.png -resize 1800x1800 -quality 84 -strip src/assets/plates/06-gearset.jpg   # re-optimise a plate
```

## 5. Design system (do not invent a second one)

| Token | Value | Use |
|---|---|---|
| `paper` | `#f1ebe0` | page surface — warm bone stock |
| `paper2` | `#e4dccd` | recessed panels, figure grounds |
| `ink` | `#17140f` | type, outlines, full-bleed dark bands |
| `cadmium` | `#d8412a` | the one accent: section numerals, redline, the lit part |
| `warm` | `#8c8478` | tinted neutral for micro-labels |
| `blueline` | `#2b4c7e` | schematics and dimension lines only |

Type: **Antonio** (display, condensed, tight tracking) · **IBM Plex Sans** (body) ·
**IBM Plex Mono** (every figure, `.num`, tabular) · **Bodoni Moda italic** (`.aside-voice`,
editorial asides only). Loaded as four separate Google Fonts `<link>` tags in `index.html` —
keep them separate so one failure cannot kill the others.

Layout: fixed **spine rail** (54 px, `xl:` and up, page gets `xl:pl-[54px]`), asymmetric
label/data measure, hairline `.grid-paper`, paper `.grain` overlay, sheets numbered
01–05, figures numbered `Fig. n`, plates numbered `Plate I…VI` plus one `Interleaf`.

## 6. How to verify a change to the model

```sh
node -e 'const F=45/13,C=2.326,T=980,E=.92;[["1",24,70],["7",53,41]].forEach(([id,a,b])=>{const t=b/a*F;console.log(id,(9800/60)*C*3.6/t,(100/3.6)/C*60*t,T*t*E,(9800/60)*a)})'
```
Expected (7th): `510.8 km/h`, `1 919 rpm @ 100`, `2 414 Nm`, `8 657 Hz`. The README table
and the page must both agree with the model.

## 7. Current state — done

- [x] Skill installed at `.claude/skills/anatomy/`, committed
- [x] `renders/` — 7 PNGs (hero, transaxle, v12, cockpit, brake, gearset, dark rear)
- [x] Sheet 01 cutaway elevation, 10 callouts, leaders land on parts
- [x] Sheet 02 gearbox: gate, meshing pair with real tooth profiles, tachometer with
      shift lights and a ghost needle, cross-section, Table A with 11 columns
- [x] Sheet 03 exploded isometric stack of the 8 systems + idle tour
- [x] Sheet 04 homologation form, Interleaf, Sheet 05 plates, colophon
- [x] Fixed spine rail, scroll progress, Antonio/IBM Plex/Bodoni type
- [x] `npx tsc --noEmit` clean, `npm run build` clean, everything pushed

## 8. Next — open questions for the user (ask before building)

1. Keep the hybrid (1 020 hp V12 + 120 kW MGU-K = 1 181 hp) or go pure V12 and lose 161 hp?
2. Replace the SVG cross-section with the skill's **beta 3D mode** (`kit/turn.mjs`)?
3. Rebuild Sheet 01 as an **isometric exploded cutaway** in the kit's own camera?
4. Re-render the five original plates as a **dark studio set**, or keep both sets?
5. Print the dossier as **A4** via `scripts/print.mjs` (poster / drawing / detailed)?

## 9. Voice

Dry, technical, faintly funny. Short declarative sentences. Numbers with thin spaces
(`1 181 hp`). No marketing adjectives, no exclamation marks, never "seamless" or
"crafted with love". The car is fictional and the dossier admits it once, in the footer.
