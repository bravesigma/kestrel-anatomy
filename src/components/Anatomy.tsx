import { useEffect, useRef, useState } from "react";
import { SYSTEMS } from "../data/kestrel";

/* --------------------------------------------------------------------------
   Fig. 3 — the dissection index, drawn the way the anatomy kit draws: solid
   isometric plates, four-tone shading, painted back to front, one lit part.
   Eight car-shaped slabs stacked on a datum axis, exploded so every system
   can be read on its own.
   -------------------------------------------------------------------------- */

const OX = 180;
const OY = 330;
const K = 0.8660254;
const PITCH = 30;

const iso = (x: number, y: number, z: number) => [OX + (x - y) * K, OY + (x + y) * 0.5 - z] as const;

/** plan of the car, 4 612 × 2 014 mm, drawn 420 units long */
const PLAN: [number, number][] = [
  [0, 0],
  [40, -44],
  [112, -72],
  [200, -91],
  [300, -88],
  [378, -74],
  [420, -46],
  [420, 46],
  [378, 74],
  [300, 88],
  [200, 91],
  [112, 72],
  [40, 44],
];

const poly = (pts: readonly (readonly [number, number])[]) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

const CX_PLAN = 210;

function Plate({ i, on, onPick }: { i: number; on: boolean; onPick: (i: number) => void }) {
  const s = SYSTEMS[i];
  const z0 = i * PITCH;
  const top = PLAN.map(([x, y]) => iso(x, y, z0 + s.t));
  const base = PLAN.map(([x, y]) => iso(x, y, z0));
  const seam = PLAN.map(([x, y]) => iso(CX_PLAN + (x - CX_PLAN) * 0.86, y * 0.86, z0 + s.t + 0.4));

  const faces = PLAN.map((p, k) => {
    const q = PLAN[(k + 1) % PLAN.length];
    const mx = (p[0] + q[0]) / 2;
    const my = (p[1] + q[1]) / 2;
    return { k, mx, my, nx: mx - CX_PLAN, ny: my };
  })
    .filter((f) => f.nx + f.ny > 0)
    .sort((a, b) => a.mx + a.my - (b.mx + b.my));

  const datum = [iso(4, 0, z0 + s.t + 0.4), iso(416, 0, z0 + s.t + 0.4)];
  const badge = iso(420, -46, z0 + s.t);

  return (
    <g
      className="reveal cursor-pointer"
      style={{ transitionDelay: `${i * 70}ms` }}
      onClick={() => onPick(i)}
      onMouseEnter={() => onPick(i)}
      role="button"
      tabIndex={0}
      aria-label={`${s.n} ${s.title}`}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onPick(i)}
    >
      {faces.map((f) => {
        const pts = [top[f.k], top[(f.k + 1) % PLAN.length], base[(f.k + 1) % PLAN.length], base[f.k]];
        const right = f.nx >= f.ny;
        return (
          <polygon
            key={f.k}
            points={poly(pts)}
            fill={on ? (right ? "#a8301c" : "#8b2716") : right ? "#c6bdac" : "#a79d8c"}
            stroke="#17140f"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        );
      })}
      <polygon points={poly(top)} fill={on ? "#d8412a" : "#eae3d5"} stroke="#17140f" strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points={poly(seam)} fill="none" stroke="#17140f" strokeOpacity="0.3" strokeWidth="1" />
      <line
        x1={datum[0][0]}
        y1={datum[0][1]}
        x2={datum[1][0]}
        y2={datum[1][1]}
        stroke={on ? "#f1ebe0" : "#2b4c7e"}
        strokeOpacity="0.7"
        strokeWidth="1"
        strokeDasharray="10 5 2 5"
      />
      <text
        x={iso(CX_PLAN, 0, z0 + s.t)[0]}
        y={iso(CX_PLAN, 0, z0 + s.t)[1] + 9}
        textAnchor="middle"
        className="iso-num"
        fontSize="30"
        fill={on ? "#f1ebe0" : "#17140f"}
        fillOpacity={on ? 1 : 0.75}
      >
        {s.n}
      </text>

      {/* leader — terminates on the corner it names */}
      <g>
        <line
          x1={badge[0]}
          y1={badge[1]}
          x2={644}
          y2={badge[1]}
          stroke={on ? "#d8412a" : "#2b4c7e"}
          strokeWidth={on ? 1.4 : 0.8}
        />
        <circle cx={badge[0]} cy={badge[1]} r={on ? 4 : 2.6} fill={on ? "#d8412a" : "#2b4c7e"} />
        <circle cx={654} cy={badge[1]} r="9" fill={on ? "#d8412a" : "#f1ebe0"} stroke="#17140f" strokeWidth="1.4" />
        <text x={654} y={badge[1] + 4} textAnchor="middle" className="iso-num" fontSize="10" fontWeight="600" fill={on ? "#f1ebe0" : "#17140f"}>
          {s.n}
        </text>
        <text x={672} y={badge[1] + 4} className="iso-num" fontSize="13" fontWeight={on ? 600 : 400} fill={on ? "#d8412a" : "#17140f"}>
          {s.title.toUpperCase()}
        </text>
        <text x={672} y={badge[1] + 18} className="iso-num" fontSize="10" fill="#8c8478">
          {s.spec.split(" · ")[0]}
        </text>
      </g>
    </g>
  );
}

type Props = { value: number; onChange: (i: number) => void };

export default function Anatomy({ value, onChange }: Props) {
  const [touched, setTouched] = useState(false);
  const [visible, setVisible] = useState(false);
  const root = useRef<HTMLElement>(null);
  const s = SYSTEMS[value];

  useEffect(() => {
    const el = root.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((e) => setVisible(e[0].isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (touched || !visible || still) return;
    const id = window.setInterval(() => onChange((value + 1) % SYSTEMS.length), 3400);
    return () => window.clearInterval(id);
  }, [touched, visible, value, onChange]);

  const pick = (i: number) => {
    setTouched(true);
    onChange(i);
  };

  return (
    <section id="anatomy" ref={root} className="border-t border-ink/25">
      <div className="mx-auto max-w-[1600px] px-5 pt-10 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/25 pb-3">
          <div className="flex items-baseline gap-4">
            <span className="label text-cadmium">Sheet 03</span>
            <h2 className="font-display text-3xl leading-none sm:text-5xl">Eight systems, taken apart</h2>
          </div>
          <p className="label text-warm">Isometric · 45° / 30° · one plate per system</p>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1600px] gap-8 px-5 pt-8 pb-14 sm:px-8 lg:grid-cols-[1fr_400px]">
        <div className="border border-ink/40 bg-paper2/70 grid-paper">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink/25 px-4 py-2.5">
            <span className="label text-cadmium">Fig. 3 — exploded stack</span>
            <span className="label text-warm">hover a plate · idle tour runs until you touch it</span>
          </div>
          <svg viewBox="0 0 780 640" className="block h-auto w-full" role="img" aria-label="Isometric exploded stack of the Kestrel's eight systems">
            <ellipse cx={OX + CX_PLAN * K} cy={OY + CX_PLAN * 0.5 + 22} rx="215" ry="96" fill="#17140f" opacity="0.1" />
            <line
              x1={OX + CX_PLAN * K}
              y1={OY + CX_PLAN * 0.5 + 14}
              x2={OX + CX_PLAN * K}
              y2={OY + CX_PLAN * 0.5 - 8 * PITCH - 30}
              stroke="#17140f"
              strokeWidth="1"
              strokeDasharray="4 6"
              opacity="0.5"
            />
            {SYSTEMS.map((_, i) => (
              <Plate key={i} i={i} on={i === value} onPick={pick} />
            ))}
            <g stroke="#17140f" strokeWidth="1" opacity="0.75">
              <line x1="24" y1="24" x2="46" y2="24" />
              <line x1="24" y1="24" x2="24" y2="46" />
              <circle cx="24" cy="24" r="5" fill="none" />
            </g>
          </svg>
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-ink/25 px-4 py-2.5">
            <span className="label text-warm">Hint — ↑ ↓ or click a plate</span>
            <span className="num text-[12px] text-ink">
              <span className="text-cadmium">{s.n}</span> {s.title} · {s.spec}
            </span>
          </div>
        </div>

        <aside className="lg:sticky lg:top-14 lg:self-start">
          <p className="label mb-3 text-warm">Index of systems</p>
          <ul className="border-t border-ink/20">
            {SYSTEMS.map((x, i) => {
              const on = i === value;
              return (
                <li key={x.n} className="border-b border-ink/20">
                  <button
                    onClick={() => pick(i)}
                    aria-current={on}
                    className={`flex w-full items-baseline gap-3 px-1 py-2 text-left transition-colors ${on ? "bg-ink text-paper" : "hover:bg-ink/10"}`}
                  >
                    <span className={`num text-[11px] ${on ? "text-cadmium" : "text-warm"}`}>{x.n}</span>
                    <span className="font-display text-[19px] leading-none tracking-tight">{x.title}</span>
                    <span className={`num ml-auto text-[11px] ${on ? "text-paper/60" : "text-warm/80"}`}>{x.spec.split(" · ")[0]}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-5 border border-ink/30 bg-paper2 p-4">
            <p className="label text-cadmium">
              {s.n} — {s.title}
            </p>
            <p className="mt-2 font-sans text-[14.5px] leading-[1.58] text-ink/85">{s.body}</p>
            <p className="num mt-3 border-t border-ink/25 pt-2 text-[12px] tracking-wide">{s.spec}</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
