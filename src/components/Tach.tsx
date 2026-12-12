import { useEffect, useRef, type RefObject } from "react";
import { CIRC_M, IDLE, type Row } from "../data/kestrel";

/* --------------------------------------------------------------------------
   Fig. 2A — the instrument. A 10 000 rpm dial with a 270° sweep, a shift-light
   bar, a ghost needle that shows where the revs land after the upshift, and a
   machined knurled bezel. The needle is driven from the gearbox's rpm ref by
   writing attributes on refs: nothing here re-renders per frame.
   -------------------------------------------------------------------------- */

const CX = 200;
const CY = 200;
const MAX = 10000;
const START = 135;
const SWEEP = 270;
const R_FACE = 168;
const R_RING = 178;

const ang = (rpm: number) => START + (Math.min(Math.max(rpm, 0), MAX) / MAX) * SWEEP;
const P = (a: number, r: number) =>
  [CX + Math.cos((a * Math.PI) / 180) * r, CY + Math.sin((a * Math.PI) / 180) * r] as const;

const arcD = (r: number, a0: number, a1: number) => {
  const [x0, y0] = P(a0, r);
  const [x1, y1] = P(a1, r);
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};

const LEDS = Array.from({ length: 11 }, (_, i) => 6800 + i * 300);
const MINOR = Array.from({ length: 41 }, (_, i) => i * 250);
const MAJOR = Array.from({ length: 11 }, (_, i) => i * 1000);

type Props = { row: Row; nextRow?: Row; rpmRef: RefObject<number> };

export default function Tach({ row, nextRow, rpmRef }: Props) {
  const needle = useRef<SVGGElement>(null);
  const ghost = useRef<SVGGElement>(null);
  const eRpm = useRef<SVGTextElement>(null);
  const eSpeed = useRef<SVGTextElement>(null);
  const eLand = useRef<SVGTextElement>(null);
  const leds = useRef<(SVGCircleElement | null)[]>([]);

  useEffect(() => {
    let raf = 0;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = (t: number) => {
      const rpm = rpmRef.current;
      const a = ang(rpm);
      if (needle.current) needle.current.setAttribute("transform", `rotate(${a.toFixed(2)} ${CX} ${CY})`);

      const landing = nextRow ? (rpm * row.total) / nextRow.total : rpm;
      if (ghost.current) ghost.current.setAttribute("transform", `rotate(${ang(landing).toFixed(2)} ${CX} ${CY})`);
      if (eLand.current)
        eLand.current.textContent = nextRow
          ? `${nextRow.label} lands ${Math.round(landing).toLocaleString("en-US")}`
          : "top of the box — 7th is the last gate";

      if (eRpm.current) eRpm.current.textContent = Math.round(rpm).toLocaleString("en-US");
      if (eSpeed.current) eSpeed.current.textContent = (((rpm / 60) * CIRC_M * 3.6) / row.total).toFixed(1);

      const flash = rpm >= 9450 && !still;
      LEDS.forEach((th, i) => {
        const el = leds.current[i];
        if (!el) return;
        const on = rpm >= th;
        const lit = on && (!flash || Math.floor(t / 90) % 2 === 0);
        el.setAttribute("fill", lit ? (th >= 9000 ? "#d8412a" : th >= 8100 ? "#d9a12a" : "#5f8f45") : "#2c2822");
        el.setAttribute("opacity", lit ? "1" : "0.55");
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [row, nextRow, rpmRef]);

  return (
    <svg viewBox="0 0 400 400" className="block h-auto w-full" role="img" aria-label={`Tachometer, gear ${row.label}`}>
      <defs>
        <radialGradient id="dialface" cx="42%" cy="34%">
          <stop offset="0%" stopColor="#262119" />
          <stop offset="70%" stopColor="#17140f" />
          <stop offset="100%" stopColor="#0d0b08" />
        </radialGradient>
        <linearGradient id="bez" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e4dccd" />
          <stop offset="48%" stopColor="#a49b8c" />
          <stop offset="100%" stopColor="#d8cfbd" />
        </linearGradient>
      </defs>

      {/* knurled bezel */}
      <circle cx={CX} cy={CY} r={R_RING + 9} fill="url(#bez)" stroke="#17140f" strokeWidth="2" />
      {Array.from({ length: 84 }, (_, i) => {
        const a = (i * 360) / 84;
        if (a > 198 && a < 342) return null; // the shift-light bar takes this span of the bezel
        const [x1, y1] = P(a, R_RING + 1);
        const [x2, y2] = P(a, R_RING + 8);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#17140f" strokeWidth="1" opacity="0.55" />;
      })}
      <circle cx={CX} cy={CY} r={R_RING} fill="url(#dialface)" stroke="#17140f" strokeWidth="2.5" />

      {/* working arc + redline */}
      <path d={arcD(R_FACE + 6, START, ang(9500))} fill="none" stroke="#f1ebe0" strokeOpacity="0.28" strokeWidth="3" />
      <path d={arcD(R_FACE + 6, ang(9500), START + SWEEP)} fill="none" stroke="#d8412a" strokeWidth="7" />

      {/* ticks */}
      {MINOR.map((r) => {
        const a = ang(r);
        const [x1, y1] = P(a, R_FACE);
        const [x2, y2] = P(a, R_FACE - (r % 1000 === 0 ? 20 : 10));
        return (
          <line
            key={r}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#f1ebe0"
            strokeOpacity={r % 1000 === 0 ? 0.9 : 0.4}
            strokeWidth={r % 1000 === 0 ? 3 : 1.4}
          />
        );
      })}
      {MAJOR.map((r) => {
        const [x, y] = P(ang(r), R_FACE - 44);
        return (
          <text
            key={r}
            x={x}
            y={y + 6}
            textAnchor="middle"
            className="tach-num"
            fontSize="19"
            fill={r >= 9000 ? "#d8412a" : "#f1ebe0"}
          >
            {r / 1000}
          </text>
        );
      })}
      <text x={CX - 80} y={CY + 98} textAnchor="middle" className="tach-num" fontSize="11" fill="#f1ebe0" fillOpacity="0.55">
        rpm × 1000
      </text>

      {/* shift light bar */}
      {LEDS.map((th, i) => {
        const a = 204 + (i * 132) / (LEDS.length - 1);
        const [x, y] = P(a, 177.5);
        return (
          <circle
            key={th}
            ref={(el) => {
              leds.current[i] = el;
            }}
            cx={x}
            cy={y}
            r="6"
            fill="#2c2822"
            stroke="#0d0b08"
            strokeWidth="1.5"
          />
        );
      })}
      <text x={CX} y={396} textAnchor="middle" className="tach-num" fontSize="9" fill="#f1ebe0" fillOpacity="0.45" letterSpacing="4">
        SHIFT LIGHT · ARMS AT 9 450
      </text>

      {/* ghost needle — where the revs land after the upshift */}
      <g ref={ghost} transform={`rotate(${ang(IDLE)} ${CX} ${CY})`}>
        <line x1={CX} y1={CY} x2={CX + 150} y2={CY} stroke="#93b7dd" strokeWidth="2" strokeDasharray="7 6" />
        <circle cx={CX + 150} cy={CY} r="4" fill="#93b7dd" />
      </g>

      {/* needle */}
      <g ref={needle} transform={`rotate(${ang(IDLE)} ${CX} ${CY})`}>
        <path
          d={`M ${CX - 16},${CY + 9} L ${CX + 156},${CY - 2.5} L ${CX + 156},${CY + 2.5} L ${CX - 16},${CY - 9} Z`}
          fill="#d8412a"
          stroke="#17140f"
          strokeWidth="1"
        />
        <path d={`M ${CX - 16},${CY + 9} L ${CX - 34},${CY + 13} L ${CX - 34},${CY - 13} L ${CX - 16},${CY - 9} Z`} fill="#d8412a" />
      </g>

      {/* readouts */}
      <text x={CX} y={128} textAnchor="middle" className="tach-num" fontSize="10" fill="#f1ebe0" fillOpacity="0.5" letterSpacing="4">
        GEAR
      </text>
      <text x={CX} y={196} textAnchor="middle" className="tach-gear" fontSize="76" fill="#d8412a">
        {row.id}
      </text>
      <text ref={eRpm} x={CX} y={236} textAnchor="middle" className="tach-num" fontSize="30" fill="#f1ebe0">
        1 100
      </text>
      <text x={CX} y={254} textAnchor="middle" className="tach-num" fontSize="10" fill="#f1ebe0" fillOpacity="0.5" letterSpacing="3">
        RPM
      </text>
      <text ref={eSpeed} x={CX} y={296} textAnchor="middle" className="tach-num" fontSize="26" fill="#f1ebe0" fillOpacity="0.85">
        0.0
      </text>
      <text x={CX} y={313} textAnchor="middle" className="tach-num" fontSize="10" fill="#f1ebe0" fillOpacity="0.5" letterSpacing="3">
        KM/H
      </text>
      <text ref={eLand} x={CX} y={344} textAnchor="middle" className="tach-num" fontSize="11" fill="#93b7dd">
        —
      </text>

      <circle cx={CX} cy={CY} r="15" fill="#e4dccd" stroke="#17140f" strokeWidth="2" />
      <circle cx={CX} cy={CY} r="5" fill="#17140f" />
    </svg>
  );
}
