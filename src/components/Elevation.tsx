import { useState } from "react";
import { CALLOUTS } from "../data/kestrel";

const BODY =
  "M 110,520 C 152,486 214,438 288,406 C 330,382 366,344 424,338 " +
  "C 476,334 508,358 536,386 C 574,342 610,296 650,266 " +
  "C 692,242 720,236 756,236 C 812,234 842,240 876,252 " +
  "C 950,284 1016,320 1088,344 C 1146,362 1196,344 1256,340 " +
  "L 1400,344 C 1462,346 1506,368 1522,404 " +
  "C 1532,442 1530,498 1520,542 L 1456,562 L 1332,566 " +
  "A 126,126 0 0 0 1136,566 L 493,566 A 118,118 0 0 0 307,566 " +
  "L 110,558 Z";

const WHEELS = [
  { cx: 400, cy: 494, r: 106, rim: 70, disc: 60 },
  { cx: 1234, cy: 487, r: 113, rim: 76, disc: 65 },
];

function Wheel({ w }: { w: (typeof WHEELS)[number] }) {
  const spokes = [0, 1, 2, 3, 4].map((i) => (i * 360) / 5 - 90);
  const tread = Array.from({ length: 44 }, (_, i) => (i * 360) / 44);
  const drills = Array.from({ length: 12 }, (_, i) => (i * 360) / 12);
  return (
    <g>
      <circle cx={w.cx} cy={w.cy} r={w.r} fill="#17140f" />
      {tread.map((a) => (
        <line
          key={a}
          x1={w.cx + Math.cos((a * Math.PI) / 180) * (w.r - 9)}
          y1={w.cy + Math.sin((a * Math.PI) / 180) * (w.r - 9)}
          x2={w.cx + Math.cos((a * Math.PI) / 180) * (w.r - 1)}
          y2={w.cy + Math.sin((a * Math.PI) / 180) * (w.r - 1)}
          stroke="#f1ebe0"
          strokeOpacity="0.22"
          strokeWidth="2"
        />
      ))}
      <circle cx={w.cx} cy={w.cy} r={w.rim} fill="#e4dccd" stroke="#17140f" strokeWidth="2" />
      <circle cx={w.cx} cy={w.cy} r={w.disc} fill="#c9c1b2" stroke="#17140f" strokeWidth="1.4" />
      {drills.map((a) => (
        <circle
          key={a}
          cx={w.cx + Math.cos((a * Math.PI) / 180) * w.disc * 0.82}
          cy={w.cy + Math.sin((a * Math.PI) / 180) * w.disc * 0.82}
          r="2.4"
          fill="#8c8478"
        />
      ))}
      <rect x={w.cx - w.disc - 7} y={w.cy - 21} width="17" height="42" rx="4" fill="#d8412a" stroke="#17140f" strokeWidth="1.2" />
      {spokes.map((a) => (
        <line
          key={a}
          x1={w.cx + Math.cos((a * Math.PI) / 180) * (w.disc + 6)}
          y1={w.cy + Math.sin((a * Math.PI) / 180) * (w.disc + 6)}
          x2={w.cx + Math.cos((a * Math.PI) / 180) * (w.rim - 4)}
          y2={w.cy + Math.sin((a * Math.PI) / 180) * (w.rim - 4)}
          stroke="#17140f"
          strokeWidth="7"
          strokeLinecap="round"
        />
      ))}
      <circle cx={w.cx} cy={w.cy} r="12" fill="#17140f" />
      <circle cx={w.cx} cy={w.cy} r="4" fill="#e4dccd" />
    </g>
  );
}

export default function Elevation() {
  const [active, setActive] = useState("06");
  const c = CALLOUTS.find((x) => x.n === active)!;

  return (
    <section id="plate-01" className="border-t border-ink/25">
      <style>{`
        .ld { stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset .7s cubic-bezier(.16,1,.3,1); }
        .ld.on { stroke-dashoffset: 0; }
        .hot { cursor: pointer; }
        .hot circle.dot { transition: fill .25s, r .25s; }
        .hot:hover circle.dot { fill: #d8412a; }
        .hot:hover text { fill: #f1ebe0; }
      `}</style>

      <div className="mx-auto max-w-[1600px] px-5 pt-10 pb-4 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/25 pb-3">
          <div className="flex items-baseline gap-4">
            <span className="label text-cadmium">Plate 01</span>
            <h2 className="font-display text-3xl leading-none sm:text-5xl">Side elevation, cut away</h2>
          </div>
          <p className="label text-warm">Scale 1 : 3.27 · 1 600 × 680 units · leader 0.75 pt</p>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1600px] gap-8 px-5 pb-14 sm:px-8 lg:grid-cols-[320px_1fr]">
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <p className="label mb-3 text-warm">Index of parts</p>
          <ul className="border-t border-ink/20">
            {CALLOUTS.map((k) => {
              const on = k.n === active;
              return (
                <li key={k.n} className="border-b border-ink/20">
                  <button
                    onClick={() => setActive(k.n)}
                    className={`group flex w-full items-center gap-3 px-1 py-2.5 text-left transition-colors ${
                      on ? "bg-ink text-paper" : "hover:bg-ink/6"
                    }`}
                  >
                    <span className={`num text-[11px] ${on ? "text-cadmium" : "text-warm"}`}>{k.n}</span>
                    <span className="font-sans text-[15px] font-semibold tracking-tight">{k.title}</span>
                    <span className={`ml-auto label ${on ? "text-paper/60" : "text-warm/70"}`}>{on ? "shown" : "view"}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-5 border border-ink/30 bg-paper2 p-4">
            <p className="label text-cadmium">
              {c.n} — {c.title}
            </p>
            <p className="mt-2 font-sans text-[14.5px] leading-[1.55] text-ink/85">{c.body}</p>
            <p className="num mt-3 border-t border-ink/25 pt-2 text-[12px] tracking-wide">{c.spec}</p>
          </div>
        </aside>

        <div className="relative">
          <div className="relative border border-ink/40 bg-paper2/70 grid-paper">
            <svg viewBox="0 0 1600 680" className="block h-auto w-full" role="img" aria-label="Cutaway side elevation of the Veldt Kestrel">
              <defs>
                <clipPath id="bodyclip">
                  <path d={BODY} />
                </clipPath>
                <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2b4c7e" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#2b4c7e" stopOpacity="0.08" />
                </linearGradient>
              </defs>

              {/* ground */}
              <line x1="30" y1="600" x2="1570" y2="600" stroke="#17140f" strokeWidth="1.6" />
              {Array.from({ length: 64 }, (_, i) => 36 + i * 24).map((x) => (
                <line key={x} x1={x} y1="600" x2={x - 9} y2="612" stroke="#8c8478" strokeWidth="1" />
              ))}
              <ellipse cx="810" cy="597" rx="690" ry="12" fill="#17140f" opacity="0.1" />

              {/* ---------------- internals, clipped to the shell ---------------- */}
              <g clipPath="url(#bodyclip)">
                {/* radiator + ducting */}
                <rect x="168" y="424" width="162" height="112" fill="#e4dccd" stroke="#17140f" strokeWidth="2" />
                {Array.from({ length: 15 }, (_, i) => 176 + i * 10.5).map((x) => (
                  <line key={x} x1={x} y1="430" x2={x} y2="530" stroke="#8c8478" strokeWidth="1.6" />
                ))}
                <path d="M 330,440 L 400,432 L 400,458 L 332,466 Z" fill="none" stroke="#17140f" strokeWidth="2" />

                {/* monocoque section */}
                <path d="M 466,392 L 484,566 L 884,566 L 884,286" fill="none" stroke="#17140f" strokeWidth="9" strokeLinejoin="round" />
                <path d="M 496,404 L 512,540 L 856,540 L 856,300" fill="none" stroke="#e4dccd" strokeWidth="4" />
                <path d="M 466,392 L 484,566" stroke="#d8412a" strokeWidth="2" />

                {/* pedal box + dash + column */}
                <rect x="516" y="500" width="16" height="34" rx="3" fill="#e4dccd" stroke="#17140f" strokeWidth="1.6" />
                <rect x="516" y="536" width="16" height="26" rx="3" fill="#e4dccd" stroke="#17140f" strokeWidth="1.6" />
                <path d="M 566,404 L 646,396 L 654,424 L 572,434 Z" fill="#e4dccd" stroke="#17140f" strokeWidth="2" />
                <line x1="648" y1="438" x2="546" y2="502" stroke="#17140f" strokeWidth="3" />
                <ellipse cx="660" cy="434" rx="27" ry="17" fill="none" stroke="#17140f" strokeWidth="5" transform="rotate(-24 660 434)" />

                {/* seat */}
                <path
                  d="M 726,398 C 744,386 772,388 782,402 L 792,468 C 796,506 786,538 766,550 L 730,550 C 714,538 710,512 714,486 Z"
                  fill="#e4dccd"
                  stroke="#17140f"
                  strokeWidth="2"
                />
                <path d="M 744,414 L 774,414" stroke="#8c8478" strokeWidth="2" />
                <path d="M 740,440 L 780,440" stroke="#8c8478" strokeWidth="2" />

                {/* fuel cell */}
                <rect x="892" y="428" width="118" height="112" rx="6" fill="#e4dccd" stroke="#17140f" strokeWidth="2" strokeDasharray="7 5" />
                <line x1="892" y1="470" x2="1010" y2="470" stroke="#8c8478" strokeWidth="1.5" />
                <line x1="892" y1="504" x2="1010" y2="504" stroke="#8c8478" strokeWidth="1.5" />

                {/* V12 */}
                <rect x="1058" y="392" width="204" height="122" rx="4" fill="#e4dccd" stroke="#17140f" strokeWidth="2.4" />
                <rect x="1074" y="368" width="172" height="34" rx="8" fill="#d8cfbd" stroke="#17140f" strokeWidth="2" />
                {Array.from({ length: 6 }, (_, i) => 1084 + i * 28).map((x) => (
                  <path key={x} d={`M ${x},402 C ${x - 8},424 ${x - 4},442 ${x + 6},452`} fill="none" stroke="#17140f" strokeWidth="2.4" />
                ))}
                <rect x="1066" y="452" width="190" height="26" fill="#d8cfbd" stroke="#17140f" strokeWidth="2" />
                {Array.from({ length: 6 }, (_, i) => 1080 + i * 30).map((x) => (
                  <path key={x} d={`M ${x},478 C ${x - 26},504 ${x - 12},530 ${x + 34},536`} fill="none" stroke="#8c8478" strokeWidth="3.4" />
                ))}

                {/* gearbox */}
                <path d="M 1268,420 L 1428,434 L 1436,520 L 1274,508 Z" fill="#d8cfbd" stroke="#17140f" strokeWidth="2.4" />
                <circle cx="1330" cy="452" r="18" fill="none" stroke="#17140f" strokeWidth="2" strokeDasharray="4 3" />
                <circle cx="1330" cy="494" r="24" fill="none" stroke="#17140f" strokeWidth="2" strokeDasharray="4 3" />
                <line x1="1262" y1="470" x2="1268" y2="468" stroke="#17140f" strokeWidth="4" />

                {/* exhaust */}
                <path d="M 1256,516 C 1320,540 1380,546 1436,546 L 1512,542" fill="none" stroke="#17140f" strokeWidth="7" strokeLinecap="round" />
                <path d="M 1256,516 C 1320,540 1380,546 1436,546 L 1512,542" fill="none" stroke="#e4dccd" strokeWidth="2.4" strokeLinecap="round" />
                <rect x="1418" y="534" width="66" height="24" rx="10" fill="#d8cfbd" stroke="#17140f" strokeWidth="2" />

                {/* suspension — front */}
                <line x1="474" y1="466" x2="404" y2="462" stroke="#17140f" strokeWidth="5" />
                <line x1="482" y1="532" x2="408" y2="526" stroke="#17140f" strokeWidth="5" />
                <line x1="410" y1="522" x2="470" y2="464" stroke="#17140f" strokeWidth="4" />
                <circle cx="478" cy="458" r="8" fill="#e4dccd" stroke="#17140f" strokeWidth="2.4" />
                <rect x="486" y="436" width="86" height="18" rx="9" fill="#d8cfbd" stroke="#17140f" strokeWidth="2" />
                <line x1="572" y1="445" x2="600" y2="445" stroke="#17140f" strokeWidth="3" />

                {/* suspension — rear */}
                <line x1="1128" y1="452" x2="1230" y2="450" stroke="#17140f" strokeWidth="5" />
                <line x1="1136" y1="522" x2="1236" y2="516" stroke="#17140f" strokeWidth="5" />
                <line x1="1224" y1="520" x2="1150" y2="462" stroke="#17140f" strokeWidth="4" />
                <circle cx="1144" cy="456" r="8" fill="#e4dccd" stroke="#17140f" strokeWidth="2.4" />
                <rect x="1056" y="434" width="86" height="18" rx="9" fill="#d8cfbd" stroke="#17140f" strokeWidth="2" />
              </g>

              {/* ---------------- shell ---------------- */}
              <path d={BODY} fill="#f1ebe0" fillOpacity="0.001" stroke="#17140f" strokeWidth="3" strokeLinejoin="round" />
              <path d={BODY} fill="none" stroke="#17140f" strokeWidth="3" strokeLinejoin="round" />

              {/* glass */}
              <path d="M 590,382 L 672,268 C 706,250 734,244 756,244 L 756,258 C 722,266 688,300 646,348 C 624,372 606,384 590,382 Z" fill="url(#glass)" stroke="#17140f" strokeWidth="2" />

              {/* shutlines, intake, canards */}
              <path d="M 556,398 C 542,452 544,514 560,562" fill="none" stroke="#17140f" strokeWidth="1.6" />
              <path d="M 946,318 C 984,384 1000,470 1004,564" fill="none" stroke="#17140f" strokeWidth="1.6" />
              <path d="M 560,398 C 700,378 852,354 946,318" fill="none" stroke="#17140f" strokeWidth="1.6" />
              <path d="M 1024,398 C 1064,392 1104,398 1128,414 L 1118,462 C 1088,444 1050,436 1020,440 Z" fill="#17140f" />
              <path d="M 152,502 L 218,496 M 154,522 L 220,516" stroke="#17140f" strokeWidth="3" />
              <rect x="596" y="366" width="34" height="14" rx="4" fill="#17140f" transform="rotate(-14 613 373)" />

              {/* splitter + wing */}
              <path d="M 152,556 L 86,561 L 86,572 L 152,566 Z" fill="#17140f" />
              <path d="M 1382,300 L 1548,290 L 1550,306 L 1384,316 Z" fill="#17140f" />
              <rect x="1538" y="284" width="16" height="38" fill="#17140f" />
              <path d="M 1410,344 L 1414,312 M 1486,352 L 1494,304" stroke="#17140f" strokeWidth="6" />

              {WHEELS.map((w) => (
                <Wheel key={w.cx} w={w} />
              ))}

              {/* dimension line */}
              <g stroke="#2b4c7e" strokeWidth="1" fill="none">
                <line x1="400" y1="648" x2="1234" y2="648" />
                <line x1="400" y1="640" x2="400" y2="656" />
                <line x1="1234" y1="640" x2="1234" y2="656" />
              </g>
              <rect x="762" y="638" width="112" height="20" fill="#f1ebe0" />
              <text x="818" y="653" textAnchor="middle" className="num" fontSize="13" fill="#2b4c7e">
                2 730 mm
              </text>

              {/* callouts */}
              {CALLOUTS.map((k) => {
                const on = k.n === active;
                const [ax, ay] = k.anchor;
                const [mx, my] = k.marker;
                return (
                  <g
                    key={k.n}
                    className="hot"
                    onClick={() => setActive(k.n)}
                    onMouseEnter={() => setActive(k.n)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && setActive(k.n)}
                    aria-label={`${k.n} ${k.title}`}
                  >
                    <path
                      className={`ld ${on ? "on" : ""}`}
                      d={`M ${mx},${my} L ${mx},${ay > my ? ay - 26 : ay + 26} L ${ax},${ay}`}
                      pathLength={1}
                      fill="none"
                      stroke={on ? "#d8412a" : "#2b4c7e"}
                      strokeWidth={on ? 1.6 : 0.9}
                      strokeDasharray="1"
                    />
                    <circle cx={ax} cy={ay} r={on ? 4.5 : 3} fill={on ? "#d8412a" : "#2b4c7e"} />
                    <g transform={`translate(${mx} ${my})`}>
                      <circle className="dot" r="16" fill={on ? "#d8412a" : "#f1ebe0"} stroke="#17140f" strokeWidth="1.6" />
                      <text y="5" textAnchor="middle" className="num" fontSize="14" fontWeight="600" fill={on ? "#f1ebe0" : "#17140f"}>
                        {k.n}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* registration marks */}
              {[
                [26, 26],
                [1574, 26],
                [26, 654],
                [1574, 654],
              ].map(([x, y]) => (
                <g key={`${x}-${y}`} stroke="#17140f" strokeWidth="1">
                  <line x1={x - 9} y1={y} x2={x + 9} y2={y} />
                  <line x1={x} y1={y - 9} x2={x} y2={y + 9} />
                  <circle cx={x} cy={y} r="5" fill="none" />
                </g>
              ))}
            </svg>
          </div>
          <p className="mt-3 font-sans text-[13px] leading-relaxed text-warm">
            Fig. 1 — {c.n} {c.title}. Hover or click a number; every leader terminates on the part it names. Shell drawn at 1 : 3.27,
            internals projected from the tub centreline.
          </p>
        </div>
      </div>
    </section>
  );
}
