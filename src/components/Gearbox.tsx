import { useEffect, useRef, useState } from "react";
import { ROWS, byId, liveAt, IDLE, REDLINE, SHIFT_MS, FINAL_DRIVE, type Row } from "../data/kestrel";
import Tach from "./Tach";

/* --------------------------------------------------------------------
   One module for the whole main train: every pair sums to 94 teeth,
   so the shaft centre distance never moves.
   -------------------------------------------------------------------- */
const D = 176; // centre distance, drawing units
const CX = 260;
const Y_IN = 142;
const Y_OUT = Y_IN + D;
const MOD = (2 * D) / 94;

type Placed = { n: number; x: number; y: number; r: number; dir: 1 | -1; phi: number; p: number };

function place(row: Row): Placed[] {
  const pts: { x: number; y: number }[] = [{ x: CX, y: Y_IN }];
  if (row.idler) {
    const a1 = (MOD * (row.nin + row.idler)) / 2;
    const a2 = (MOD * (row.idler + row.nout)) / 2;
    const s = (a1 * a1 + D * D - a2 * a2) / (2 * a1 * D);
    const th = Math.atan2(s, Math.sqrt(Math.max(0, 1 - s * s)));
    pts.push({ x: CX + a1 * Math.cos(th), y: Y_IN + a1 * Math.sin(th) });
    pts.push({ x: CX, y: Y_OUT });
  } else {
    pts.push({ x: CX, y: Y_OUT });
  }
  const chain = row.idler ? [row.nin, row.idler, row.nout] : [row.nin, row.nout];

  const out: Placed[] = chain.map((n, k) => ({
    n,
    x: pts[k].x,
    y: pts[k].y,
    r: (MOD * n) / 2,
    dir: (k % 2 === 0 ? 1 : -1) as 1 | -1,
    phi: 0,
    p: (2 * Math.PI) / n,
  }));

  out[0].phi = 0;
  for (let k = 1; k < out.length; k++) {
    const a = out[k - 1];
    const b = out[k];
    const u = Math.atan2(b.y - a.y, b.x - a.x);
    const v = Math.atan2(a.y - b.y, a.x - b.x);
    const raw = v - 0.5 * b.p + (u - a.phi) * (a.n / b.n);
    b.phi = ((raw % b.p) + b.p) % b.p;
  }
  return out;
}

function gearD(n: number, r: number) {
  const p = (2 * Math.PI) / n;
  const m = (2 * r) / n;
  const rTip = r + 0.85 * m;
  const rRoot = r - 1.05 * m;
  const aTip = 0.17 * p;
  const aRoot = 0.3 * p;
  let d = "";
  for (let i = 0; i < n; i++) {
    const t = i * p;
    const pt = (rad: number, ang: number) => `${(Math.cos(ang) * rad).toFixed(2)},${(Math.sin(ang) * rad).toFixed(2)}`;
    d += (i === 0 ? "M" : "L") + pt(rRoot, t - aRoot);
    d += "L" + pt(rTip, t - aTip);
    d += "L" + pt(rTip, t + aTip);
    d += "L" + pt(rRoot, t + aRoot);
  }
  return d + "Z";
}

const ORDER = [ROWS[1], ROWS[2], ROWS[3], ROWS[4], ROWS[5], ROWS[6], ROWS[7], ROWS[0]];
const XS = [80, 190, 300, 410, 520, 630, 740, 850];
const STEP_RATIO = Math.pow(ROWS[1].total / ROWS[7].total, 1 / 6);

/* --------------------------- cross-section strip --------------------------- */
function SectionStrip({ activeId, onPick }: { activeId: string; onPick: (id: string) => void }) {
  return (
    <svg viewBox="0 0 900 300" className="block h-auto w-full" role="img" aria-label="Cross-section of all eight gear pairs">
      <line x1="20" y1="90" x2="884" y2="90" stroke="#17140f" strokeWidth="4" />
      <line x1="20" y1="184" x2="884" y2="184" stroke="#17140f" strokeWidth="4" />
      <text x="24" y="82" className="num" fontSize="11" fill="#8c8478">INPUT SHAFT</text>
      <text x="24" y="204" className="num" fontSize="11" fill="#8c8478">OUTPUT SHAFT</text>

      {ORDER.map((g, i) => {
        const x = XS[i];
        const on = g.id === activeId;
        const m = g.idler ? (2 * 94) / (g.nin + 2 * g.idler + g.nout) : 2;
        const hIn = m * g.nin;
        const hOut = m * g.nout;
        const hId = g.idler ? 94 - hIn / 2 - hOut / 2 : 0;
        const fill = on ? "#d8412a" : "#e4dccd";
        const teeth = (y: number, h: number, key: string) =>
          Array.from({ length: 14 }, (_, t) => t - 6.5).map((o) => {
            const tx = x - 15 + (o + 6.5) * 2.15;
            return (
              <g key={`${key}-${o}`}>
                <line x1={tx} y1={y - h / 2} x2={tx} y2={y - h / 2 + 5} stroke="#17140f" strokeWidth="1" />
                <line x1={tx} y1={y + h / 2} x2={tx} y2={y + h / 2 - 5} stroke="#17140f" strokeWidth="1" />
              </g>
            );
          });
        return (
          <g key={g.id} className="cursor-pointer" onClick={() => onPick(g.id)} onMouseEnter={() => onPick(g.id)}>
            <rect x={x - 42} y="14" width="84" height="256" fill="#d8412a" opacity={on ? 0.08 : 0} />
            <rect x={x - 15} y={90 - hIn / 2} width="30" height={hIn} fill={fill} stroke="#17140f" strokeWidth="1.6" />
            <rect x={x - 15} y={184 - hOut / 2} width="30" height={hOut} fill={fill} stroke="#17140f" strokeWidth="1.6" />
            {teeth(90, hIn, "i")}
            {teeth(184, hOut, "o")}
            {g.idler && (
              <rect x={x - 12} y={90 + hIn / 2} width="24" height={hId} fill="#e4dccd" stroke="#17140f" strokeWidth="1.4" strokeDasharray="5 4" />
            )}
            <text x={x} y="30" textAnchor="middle" className="num" fontSize="14" fontWeight="600" fill={on ? "#d8412a" : "#17140f"}>
              {g.id}
            </text>
            <text x={x} y="272" textAnchor="middle" className="num" fontSize="11.5" fill="#17140f">
              {g.nin}/{g.nout}
            </text>
            <text x={x} y="288" textAnchor="middle" className="num" fontSize="11" fill="#8c8478">
              {g.ratio.toFixed(3)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* --------------------------------- gate --------------------------------- */
const GATE = ["R", "1", "2", "3", "4", "5", "6", "7"];

function Gate({ gear, onPick }: { gear: string; onPick: (id: string) => void }) {
  const idx = GATE.indexOf(gear);
  const step = 46;
  return (
    <svg viewBox="0 0 150 440" className="h-[360px] w-auto" role="group" aria-label="Sequential gate">
      <rect x="58" y="30" width="26" height="380" rx="13" fill="#e4dccd" stroke="#17140f" strokeWidth="2" />
      <line x1="71" y1="44" x2="71" y2="396" stroke="#8c8478" strokeWidth="1" strokeDasharray="3 4" />
      {GATE.map((o, i) => {
        const y = 54 + i * step;
        const on = o === gear;
        return (
          <g key={o} className="cursor-pointer" onClick={() => onPick(o)}>
            <rect x="44" y={y - 17} width="54" height="34" fill="transparent" />
            <line x1={on ? 46 : 52} y1={y} x2={on ? 96 : 90} y2={y} stroke={on ? "#d8412a" : "#17140f"} strokeWidth={on ? 2 : 1} />
            <text x="112" y={y + 5} className="num" fontSize="15" fontWeight={on ? 600 : 400} fill={on ? "#d8412a" : "#8c8478"}>
              {o}
            </text>
          </g>
        );
      })}
      <g style={{ transform: `translateY(${idx * step}px)`, transition: "transform .34s cubic-bezier(.2,1.4,.4,1)" }}>
        <circle cx="71" cy="54" r="17" fill="#17140f" />
        <circle cx="71" cy="54" r="6" fill="#f1ebe0" />
        <path d="M 88,54 L 106,54" stroke="#17140f" strokeWidth="2" />
      </g>
      <text x="71" y="428" textAnchor="middle" className="num" fontSize="11" fill="#8c8478">
        PULL + / −
      </text>
    </svg>
  );
}

/* -------------------------------- gearbox -------------------------------- */
export default function Gearbox() {
  const [gear, setGear] = useState("1");
  const [throttle, setThrottle] = useState(0.62);
  const row = byId(gear);
  const placed = place(row);
  const nextRow = ORDER[ORDER.findIndex((r) => r.id === gear) + 1];

  const rpm = useRef(IDLE);
  const base = useRef(0);
  const target = useRef(IDLE);
  const spinRefs = useRef<(SVGGElement | null)[]>([]);
  const eRpm = useRef<HTMLSpanElement>(null);
  const eSpeed = useRef<HTMLSpanElement>(null);
  const eTorque = useRef<HTMLSpanElement>(null);
  const eForce = useRef<HTMLSpanElement>(null);
  const eMesh = useRef<HTMLSpanElement>(null);
  const eBar = useRef<HTMLDivElement>(null);

  const maxRpm = gear === "R" ? 4500 : REDLINE;

  useEffect(() => {
    target.current = IDLE + (maxRpm - IDLE) * throttle;
  }, [throttle, maxRpm]);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      rpm.current += (target.current - rpm.current) * (1 - Math.exp(-dt / 0.32));
      if (!still) base.current += ((rpm.current * 6) / 90) * dt;
      const live = liveAt(rpm.current, row);
      spinRefs.current.forEach((el, k) => {
        const p = placed[k];
        if (!el || !p) return;
        const ang = (p.phi * 180) / Math.PI + p.dir * (placed[0].n / p.n) * base.current;
        el.setAttribute("transform", `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${ang.toFixed(2)})`);
      });
      if (eRpm.current) eRpm.current.textContent = Math.round(rpm.current).toLocaleString("en-US");
      if (eSpeed.current) eSpeed.current.textContent = live.speed.toFixed(1);
      if (eTorque.current) eTorque.current.textContent = Math.round(live.wheelTorque).toLocaleString("en-US");
      if (eForce.current) eForce.current.textContent = Math.round(live.force).toLocaleString("en-US");
      if (eMesh.current) eMesh.current.textContent = Math.round(live.meshHz).toLocaleString("en-US");
      if (eBar.current) eBar.current.style.width = `${(((rpm.current - IDLE) / (REDLINE - IDLE)) * 100).toFixed(1)}%`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [row, placed]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON") return;
      const box = document.getElementById("plate-02");
      if (!box) return;
      const r = box.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.85 || r.bottom < window.innerHeight * 0.15) return;
      const i = GATE.indexOf(gear);
      if (e.key === "ArrowUp" || e.key === "ArrowRight") {
        e.preventDefault();
        setGear(GATE[Math.min(GATE.length - 1, i + 1)]);
      }
      if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
        e.preventDefault();
        setGear(GATE[Math.max(0, i - 1)]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [gear]);

  const readouts = [
    { label: "Engine", unit: "rpm", ref: eRpm },
    { label: "Road speed", unit: "km/h", ref: eSpeed },
    { label: "Wheel torque", unit: "Nm", ref: eTorque },
    { label: "Tractive force", unit: "N", ref: eForce },
    { label: "Mesh order", unit: "Hz", ref: eMesh },
  ];

  return (
    <section id="plate-02" className="border-t border-ink/25 bg-paper2/50">
      <div className="mx-auto max-w-[1600px] px-5 pt-10 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/25 pb-3">
          <div className="flex items-baseline gap-4">
            <span className="label text-cadmium">Plate 02</span>
            <h2 className="font-display text-3xl leading-none sm:text-5xl">Seven speeds, tooth by tooth</h2>
          </div>
          <p className="label text-warm">Module 3.50 mm · Σ teeth = 94 · centre distance 164.5 mm</p>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1600px] gap-6 px-5 pt-8 pb-6 sm:grid-cols-2 sm:px-8 xl:grid-cols-[150px_320px_minmax(0,1fr)_286px]">
        <div className="flex flex-col items-center">
          <p className="label mb-2 self-start text-warm">Gate</p>
          <Gate gear={gear} onPick={setGear} />
        </div>

        <div className="flex flex-col">
          <p className="label mb-2 text-warm">Fig. 2A — tachometer</p>
          <div className="border border-ink/40 bg-ink p-2">
            <Tach row={row} nextRow={nextRow} rpmRef={rpm} />
          </div>
          <p className="mt-2 font-sans text-[12.5px] leading-snug text-warm">
            The dashed needle is where the revs land the instant the dogs engage. It is computed from the two ratios, not
            drawn by eye — and past 9 450 the bar above it flashes.
          </p>
        </div>

        <div className="border border-ink/40 bg-paper p-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2 px-1 pb-2">
            <span className="label text-cadmium">Fig. 2 — end view, meshing pair</span>
            <span className="label text-warm">figure turns at 1/90 of crank speed</span>
          </div>
          <svg viewBox="0 0 520 470" className="block h-auto w-full" role="img" aria-label={`Meshing pair, gear ${gear}`}>
            <defs>
              <radialGradient id="steel" cx="35%" cy="30%">
                <stop offset="0%" stopColor="#efe9de" />
                <stop offset="70%" stopColor="#d8cfbd" />
                <stop offset="100%" stopColor="#b9b0a0" />
              </radialGradient>
            </defs>

            <g stroke="#2b4c7e" strokeWidth="1">
              <line x1="118" y1={Y_IN} x2="118" y2={Y_OUT} />
              <line x1="110" y1={Y_IN} x2="126" y2={Y_IN} />
              <line x1="110" y1={Y_OUT} x2="126" y2={Y_OUT} />
              <line x1="126" y1={Y_IN} x2={CX - placed[0].r - 6} y2={Y_IN} strokeDasharray="3 4" />
              <line x1="126" y1={Y_OUT} x2={CX - placed[placed.length - 1].r - 6} y2={Y_OUT} strokeDasharray="3 4" />
            </g>
            <text
              x="112"
              y={(Y_IN + Y_OUT) / 2}
              textAnchor="middle"
              className="num"
              fontSize="12"
              fill="#2b4c7e"
              transform={`rotate(-90 112 ${(Y_IN + Y_OUT) / 2})`}
            >
              164.5 mm
            </text>

            {placed.map((p, k) => (
              <g
                key={`${gear}-${k}`}
                ref={(el) => {
                  spinRefs.current[k] = el;
                  if (el) {
                    const ang = (p.phi * 180) / Math.PI + p.dir * (placed[0].n / p.n) * base.current;
                    el.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${ang})`);
                  }
                }}
              >
                <path
                  d={gearD(p.n, p.r)}
                  fill={k === placed.length - 1 ? "url(#steel)" : "#e4dccd"}
                  stroke="#17140f"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <circle r={p.r * 0.42} fill="#f1ebe0" stroke="#17140f" strokeWidth="1.4" />
                <circle r={Math.max(4, p.r * 0.13)} fill="#17140f" />
                {[0, 1, 2].map((h) => (
                  <circle
                    key={h}
                    cx={Math.cos((h * 2 * Math.PI) / 3) * p.r * 0.62}
                    cy={Math.sin((h * 2 * Math.PI) / 3) * p.r * 0.62}
                    r={Math.max(3, p.r * 0.09)}
                    fill="#17140f"
                    opacity="0.5"
                  />
                ))}
              </g>
            ))}

            {placed.map((p) => (
              <g key={`c-${p.n}-${p.x}-${p.y}`}>
                <circle cx={p.x} cy={p.y} r="3" fill="#d8412a" />
                <line x1={p.x - 9} y1={p.y} x2={p.x + 9} y2={p.y} stroke="#d8412a" strokeWidth="1" />
                <line x1={p.x} y1={p.y - 9} x2={p.x} y2={p.y + 9} stroke="#d8412a" strokeWidth="1" />
              </g>
            ))}

            <text x={CX} y="34" textAnchor="middle" className="num" fontSize="15" fontWeight="600" fill="#17140f">
              {placed[0].n} T DRIVER
            </text>
            <text x={CX} y="458" textAnchor="middle" className="num" fontSize="15" fontWeight="600" fill="#17140f">
              {placed[placed.length - 1].n} T DRIVEN
            </text>
            <text x="514" y={Y_IN + 4} textAnchor="end" className="num" fontSize="12" fill="#8c8478">
              {row.label}
            </text>
            <text x="514" y={Y_OUT + 4} textAnchor="end" className="num" fontSize="12" fill="#8c8478">
              {row.idler ? `idler ${row.idler} T` : "—"}
            </text>
          </svg>

          <div className="mt-3 flex items-center gap-4 border-t border-ink/25 px-1 pt-3">
            <span className="label shrink-0 text-warm">Throttle</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(throttle * 100)}
              onChange={(e) => setThrottle(Number(e.target.value) / 100)}
              className="w-full cursor-pointer accent-cadmium"
              aria-label="Throttle"
            />
            <span className="label shrink-0 text-cadmium">{gear === "R" ? "rev limited 4 500" : "rev to 9 800"}</span>
          </div>
        </div>

        <div className="flex flex-col">
          <p className="label mb-2 text-warm">Live readout</p>
          <div className="border border-ink/40 bg-ink p-4 text-paper">
            <div className="flex items-end justify-between">
              <span className="label text-paper/50">Gear</span>
              <span className="font-display text-6xl leading-none text-cadmium">{row.id}</span>
            </div>
            <div className="mt-3 h-2 w-full bg-paper/20">
              <div ref={eBar} className="h-full bg-cadmium" style={{ width: "0%" }} />
            </div>
            <dl className="mt-4 space-y-2">
              {readouts.map((r) => (
                <div key={r.label} className="flex items-baseline justify-between border-b border-paper/15 pb-1.5">
                  <dt className="label text-paper/55">{r.label}</dt>
                  <dd className="num text-[17px] leading-none">
                    <span ref={r.ref}>0</span>
                    <span className="ml-1.5 text-[11px] text-paper/45">{r.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-paper/20 pt-3">
              <div>
                <p className="label text-paper/50">Ratio</p>
                <p className="num text-lg">{row.ratio.toFixed(4)}</p>
              </div>
              <div>
                <p className="label text-paper/50">× final</p>
                <p className="num text-lg">{row.total.toFixed(4)}</p>
              </div>
              <div>
                <p className="label text-paper/50">Shift</p>
                <p className="num text-lg">{SHIFT_MS} ms</p>
              </div>
              <div>
                <p className="label text-paper/50">Final</p>
                <p className="num text-lg">{FINAL_DRIVE.toFixed(4)}</p>
              </div>
            </div>
          </div>
          <p className="mt-3 font-sans text-[13px] leading-relaxed text-warm">
            Drag the throttle, or use ↑ ↓ / ← → to shift. {row.note.charAt(0).toUpperCase() + row.note.slice(1)}. Reverse runs an idler
            on a third shaft — the only gear whose driven wheel turns the same way as the crank.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1600px] px-5 pb-10 sm:px-8">
        <div className="border border-ink/40 bg-paper p-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2 px-1 pb-1">
            <span className="label text-cadmium">Fig. 3 — cross-section, all eight pairs in constant mesh</span>
            <span className="label text-warm">rectangle height ∝ tooth count · engaged pair highlighted</span>
          </div>
          <SectionStrip activeId={gear} onPick={setGear} />
        </div>
      </div>

      <div className="border-t border-ink/25 bg-paper">
        <div className="mx-auto max-w-[1600px] px-5 pt-8 pb-14 sm:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink pb-2">
            <span className="label text-cadmium">Table A — the gearbox, every gear</span>
            <span className="label text-warm">9 800 rpm · 2 326 mm circumference · 0.92 efficiency</span>
          </div>
          <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            <table className="w-full min-w-[900px] border-collapse">
              <thead>
                <tr className="border-b border-ink/40">
                  {["Gear", "Driver", "Driven", "Ratio", "× final", "v max", "rpm @ 100", "Wheel torque", "Tract. g", "Mesh", "Step"].map((h) => (
                    <th key={h} className="label py-2 pr-4 text-left font-medium text-warm">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ORDER.map((r) => {
                  const on = r.id === gear;
                  return (
                    <tr
                      key={r.id}
                      onClick={() => setGear(r.id)}
                      className={`cursor-pointer border-b border-ink/15 transition-colors ${on ? "bg-cadmium text-paper" : "hover:bg-ink/6"}`}
                    >
                      <td className="num py-2.5 pr-4 text-[15px] font-semibold">{r.label}</td>
                      <td className="num py-2.5 pr-4">{r.nin} T</td>
                      <td className="num py-2.5 pr-4">
                        {r.nout} T{r.idler ? ` + ${r.idler} T` : ""}
                      </td>
                      <td className="num py-2.5 pr-4">{r.ratio.toFixed(4)}</td>
                      <td className="num py-2.5 pr-4">{r.total.toFixed(4)}</td>
                      <td className="num py-2.5 pr-4">{r.vMax.toFixed(1)} km/h</td>
                      <td className="num py-2.5 pr-4">{isNaN(r.rpm100) ? "—" : Math.round(r.rpm100).toLocaleString("en-US")}</td>
                      <td className="num py-2.5 pr-4">{Math.round(r.wheelTorque).toLocaleString("en-US")} Nm</td>
                      <td className="num py-2.5 pr-4">{r.g.toFixed(2)} g</td>
                      <td className="num py-2.5 pr-4">{Math.round(r.meshHz).toLocaleString("en-US")} Hz</td>
                      <td className="num py-2.5 pr-4">{isNaN(r.step) ? "—" : `${r.step.toFixed(3)}×`}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 max-w-3xl font-sans text-[13px] leading-relaxed text-warm">
            Every pair sums to 94 teeth — that is the whole trick. It lets one hob cut all seven gears, holds the shaft centres at
            164.5 mm, and makes the step between gears a steady {STEP_RATIO.toFixed(3)}× average. Reverse is the exception: 20 / 30 / 68
            on a triangle of shafts, module 2.30 mm, so the idler can be phased into both meshes at once.
          </p>
        </div>
      </div>
    </section>
  );
}
