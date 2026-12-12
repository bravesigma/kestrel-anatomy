/* ------------------------------------------------------------------
   VELDT KESTREL VK-7 — the model.
   Every number on the page is derived here, from the tooth counts up.
   ------------------------------------------------------------------ */

export const REDLINE = 9800;
export const IDLE = 1100;
export const SHIFT_MS = 42;

/** rear tyre rolling circumference, metres (345/30 R21: 533.4 + 2×103.5 mm) */
export const CIRC_M = 2.326;
/** loaded tyre radius, metres */
export const TYRE_R_M = 0.3702;
/** kerb mass with fluids, kg */
export const MASS_KG = 1498;
/** system torque at the crank, Nm (V12 780 + MGU-K 200) */
export const SYS_TORQUE = 980;
/** gearbox + final drive efficiency */
export const EFF = 0.92;
/** crown wheel 45 T / pinion 13 T */
export const FINAL_DRIVE = 45 / 13;

export type GearDef = {
  id: string;
  label: string;
  nin: number;
  nout: number;
  idler?: number;
  ratio: number;
  note: string;
};

/** main train: every pair sums to 94 T so the shaft centre distance never moves. */
const pair = (nin: number, nout: number): number => nout / nin;

export const GEARS: GearDef[] = [
  { id: "R", label: "REV", nin: 20, nout: 68, idler: 30, ratio: pair(20, 68), note: "idler triad, module 2.30 mm" },
  { id: "1", label: "1ST", nin: 24, nout: 70, ratio: pair(24, 70), note: "shortest pair, 70 T crown gear" },
  { id: "2", label: "2ND", nin: 28, nout: 66, ratio: pair(28, 66), note: "launch-control gate" },
  { id: "3", label: "3RD", nin: 33, nout: 61, ratio: pair(33, 61), note: "traction limit 1.45 g" },
  { id: "4", label: "4TH", nin: 38, nout: 56, ratio: pair(38, 56), note: "constant-mesh, dog engaged" },
  { id: "5", label: "5TH", nin: 43, nout: 51, ratio: pair(43, 51), note: "overdrive begins" },
  { id: "6", label: "6TH", nin: 48, nout: 46, ratio: pair(48, 46), note: "first net overdrive" },
  { id: "7", label: "7TH", nin: 53, nout: 41, ratio: pair(53, 41), note: "tallest, 8.66 kHz mesh" },
];

export type Row = GearDef & {
  total: number;
  vMax: number;
  rpm100: number;
  wheelTorque: number;
  force: number;
  g: number;
  meshHz: number;
  step: number;
};

const rpmToKmh = (rpm: number, total: number) => (rpm / 60) * CIRC_M * 3.6 / total;
const kmhToRpm = (kmh: number, total: number) => (kmh / 3.6) / CIRC_M * 60 * total;

export const ROWS: Row[] = GEARS.map((g) => {
  const total = g.ratio * FINAL_DRIVE;
  const wheelTorque = SYS_TORQUE * total * EFF;
  return {
    ...g,
    total,
    vMax: rpmToKmh(REDLINE, total),
    rpm100: kmhToRpm(100, total),
    wheelTorque,
    force: wheelTorque / TYRE_R_M,
    g: wheelTorque / TYRE_R_M / (MASS_KG * 9.80665),
    meshHz: (REDLINE / 60) * g.nin,
    step: 0,
  };
});

ROWS.forEach((r, i) => {
  const prev = ROWS[i - 1];
  r.step = prev && prev.id !== "R" && r.id !== "R" ? prev.total / r.total : NaN;
});

/* reverse is road-speed limited to 4 500 rpm — 53 km/h, and never driven at 100 */
const REV = ROWS[0];
REV.vMax = rpmToKmh(4500, REV.total);
REV.rpm100 = NaN;
REV.meshHz = (4500 / 60) * REV.nin;

export const byId = (id: string) => ROWS.find((r) => r.id === id)!;

/* ---------------------------- live state ---------------------------- */

export function liveAt(rpm: number, row: Row) {
  const speed = (rpm / 60) * CIRC_M * 3.6 / row.total;
  const wheelTorque = SYS_TORQUE * row.total * EFF;
  const force = wheelTorque / TYRE_R_M;
  return {
    speed,
    wheelTorque,
    force,
    accelG: force / (MASS_KG * 9.80665),
    meshHz: (rpm / 60) * row.nin,
    crankHz: rpm / 60,
  };
}

/* ------------------------------ the car ------------------------------ */

export const CAR = {
  marque: "VELDT",
  model: "KESTREL",
  chassis: "VK-7/26",
  class: "Hypercar, LMH-derived · road homologation",
  plate: "ANATOMY №7",
};

export const SPEC: { group: string; rows: [string, string, string][] }[] = [
  {
    group: "DIMENSION & MASS",
    rows: [
      ["Length / Width / Height", "4 612 / 2 014 / 1 148 mm", "excl. mirrors"],
      ["Wheelbase", "2 730 mm", "front overhang 986 mm"],
      ["Track front / rear", "1 668 / 1 626 mm", "camber −3.2° / −2.4°"],
      ["Kerb mass / dry", "1 498 / 1 402 kg", "48 : 52, with driver"],
      ["Power to weight", "788 hp / tonne", "system, DIN kerb"],
      ["Torsional stiffness", "42 000 Nm / deg", "tub alone, 63 kg"],
    ],
  },
  {
    group: "POWERTRAIN",
    rows: [
      ["Engine", "60° V12, flat-plane crank", "DOHC 48 valves, dry sump"],
      ["Bore × stroke", "94.0 × 72.0 mm", "over-square, 1.306 ratio"],
      ["Displacement", "5 996 cc", "12 × 499 682 mm³"],
      ["Compression", "13.2 : 1", "98 RON, DI + port"],
      ["Redline / idle", "9 800 / 1 100 rpm", "soft cut 10 100"],
      ["Combustion output", "1 020 hp @ 9 400", "761 kW, 170.1 hp/L"],
      ["Combustion torque", "780 Nm @ 7 000", "flat to 4 200"],
      ["MGU-K", "120 kW / 200 Nm", "400 V, 0.9 kWh, crank nose"],
      ["System output", "1 181 hp @ 9 400", "980 Nm combined"],
      ["Exhaust", "Inconel 625, 4.1 kg", "118 dB(A) @ 9 000"],
      ["Fuel cell", "78 L, FIA bladder", "14.2 L / 100 km combined"],
    ],
  },
  {
    group: "TRANSMISSION — the subject of this plate",
    rows: [
      ["Type", "7-speed sequential dog-clutch", "rear transaxle, cassette"],
      ["Main-train module", "3.50 mm", "all pairs sum to 94 T"],
      ["Shaft centre distance", "164.5 mm", "input ↔ output"],
      ["Reverse triad", "20 / 30 / 68 T", "module 2.30 mm, idler shaft"],
      ["Final drive", "45 : 13 = 3.4615", "hypoid, crown wheel 45 T"],
      ["Shift time", "42 ms", "flat shift, ignition cut"],
      ["Gearbox mass", "74 kg", "Mg casing, incl. differential"],
      ["Oil", "3.2 L, 75W-140 synthetic", "scavenge, 1.8 bar hot"],
      ["Highest mesh order", "8 657 Hz @ redline", "7th gear, 53 T pinion"],
    ],
  },
  {
    group: "CHASSIS, SUSPENSION, BRAKES",
    rows: [
      ["Monocoque", "T800 / T400 pre-preg", "63 kg, 11 autoclave cycles"],
      ["Front suspension", "Double wishbone, pushrod", "Öhlins TTX40 inboard"],
      ["Rear suspension", "Double wishbone, pushrod", "4-way, semi-active"],
      ["Wheel travel", "118 / 126 mm", "anti-roll 24 / 26 mm"],
      ["Brakes front", "410 × 38 mm CCM-R", "6-piston monobloc, 1 050 °C"],
      ["Brakes rear", "390 × 36 mm CCM-R", "4-piston, brake-by-wire"],
      ["Stopping 100 → 0", "28.4 m", "200 → 0 in 72.6 m"],
      ["Wheels", "Forged magnesium 20 / 21 in", "centre-lock, 8.9 / 9.6 kg"],
      ["Tyres", "265/35 R20 · 345/30 R21", "rear circumference 2 326 mm"],
    ],
  },
  {
    group: "AERO & PERFORMANCE",
    rows: [
      ["Drag coefficient / area", "0.34 / 1.98 m²", "CdA 0.673"],
      ["Downforce", "1 083 kg @ 250 km/h", "ClA 3.60, ground effect"],
      ["Active aero", "2-stage wing 12° → 68°", "DRS, 0.6 s to full"],
      ["Top speed (drag-limited)", "441 km/h", "in 7th at 8 463 rpm"],
      ["Top speed (gearing)", "511 km/h", "7th at 9 800 rpm"],
      ["0 → 100 km/h", "2.6 s", "launch control, 1.45 g"],
      ["0 → 200 km/h", "7.4 s", "0 → 300 in 15.9 s"],
      ["Standing ¼ mile", "9.84 s @ 241.6 km/h", "1 402 m"],
    ],
  },
];

export type Callout = {
  n: string;
  title: string;
  anchor: [number, number];
  marker: [number, number];
  body: string;
  spec: string;
};

export const CALLOUTS: Callout[] = [
  { n: "01", title: "Splitter", anchor: [150, 566], marker: [150, 630], body: "12 mm carbon laminate with an 18 mm fence. It feeds the front venturi tunnel and carries the ride-height sensors that trim the wing 40 times a second.", spec: "1 180 N @ 250 km/h" },
  { n: "02", title: "Monocoque", anchor: [577, 470], marker: [577, 116], body: "One tub, T800 over T400, 63 kg, eleven autoclave cycles. The toe board sits 690 mm behind the front axle — the driver's feet are behind the wheel, not over it.", spec: "63 kg · 42 000 Nm/deg" },
  { n: "03", title: "Front suspension", anchor: [640, 460], marker: [640, 630], body: "Unequal-length wishbones, pushrod into an inboard Öhlins TTX40 bolted to the tub. The rocker is machined from one billet and pivots on spherical bearings, not bushes.", spec: "118 mm travel · 4-way" },
  { n: "04", title: "Carbon brakes", anchor: [340, 494], marker: [330, 116], body: "410 × 38 mm carbon-ceramic discs, 6-piston monobloc calipers, 1 050 °C maximum. The rear axle blends up to 0.25 g of regen through the MGU-K.", spec: "100 → 0 in 28.4 m" },
  { n: "05", title: "Fuel cell", anchor: [940, 470], marker: [940, 630], body: "78 litres in a foam-filled FIA bladder sitting low between the tub and the engine, 48 : 52 balance when full and 51 : 49 when it is not.", spec: "78 L · 34 kg dry" },
  { n: "06", title: "V12, flat-plane", anchor: [1150, 386], marker: [1150, 116], body: "60° V12 on a flat-plane crank: even firing every 60°, no cross-plane balance shaft, an exhaust note whose second order climbs to 8 657 Hz before the driver lifts.", spec: "5 996 cc · 9 800 rpm" },
  { n: "07", title: "MGU-K", anchor: [1070, 455], marker: [1064, 116], body: "120 kW on the crank nose, 200 Nm, filled between 4 200 and 7 000 rpm so the V12 never has to make its own torque down there.", spec: "120 kW · 400 V" },
  { n: "08", title: "Dog-box transaxle", anchor: [1420, 470], marker: [1420, 630], body: "Seven speeds, constant mesh, dog rings instead of synchros. The cassette lifts out with the propshaft attached — 42 ms from one gate to the next.", spec: "74 kg · 42 ms" },
  { n: "09", title: "Diffuser", anchor: [1480, 555], marker: [1480, 630], body: "14° ramp, four strakes, sealed to the underfloor. It makes 61 % of the car's downforce and costs 0.06 of Cd doing it.", spec: "ClA 3.60 total" },
  { n: "10", title: "Cockpit", anchor: [790, 450], marker: [790, 116], body: "Two seat shells, fixed; the pedals and column move instead. Six-point harness, 2.4 turns lock-to-lock, and a shift light that arms at 9 200.", spec: "2.4 turns · 1 148 mm roof" },
];

/* --------------------------- the dissection index --------------------------- */

export type System = { n: string; title: string; spec: string; body: string; t: number };

export const SYSTEMS: System[] = [
  {
    n: "01",
    title: "Skin",
    spec: "14 panels · 3.0 mm gaps · 110 µm",
    t: 15,
    body:
      "Fourteen carbon panels hanging on eleven locating brackets. The doors cut into the roof so the tub never loses a section, and the front clip lifts off in one piece with the lamps still connected. Every gap is 3.0 mm ±0.4 — at 441 km/h the air finds a 0.6 mm step and whistles.",
  },
  {
    n: "02",
    title: "Skeleton",
    spec: "63 kg tub · 42 000 Nm/deg",
    t: 20,
    body:
      "One tub, T800 over T400 pre-preg, 63 kg, eleven autoclave cycles, 42 000 Nm/deg with the engine out. Titanium subframes carry suspension loads around it rather than through it, and the toe board sits 690 mm behind the front axle — the driver's feet are behind the wheel, not over it.",
  },
  {
    n: "03",
    title: "Muscle",
    spec: "5 996 cc · 1 181 hp system",
    t: 26,
    body:
      "A 60° V12 on a flat-plane crank, 94.0 × 72.0 mm, 13.2 : 1, redline 9 800, worth 1 020 hp alone. A 120 kW MGU-K sits on the crank nose and fills 4 200 – 7 000 rpm, so the turbos never have to make torque the driver can feel arriving late. Together: 1 181 hp and 980 Nm.",
  },
  {
    n: "04",
    title: "Circulation",
    spec: "94 L/min · 78 L cell · 8.5 L sump",
    t: 13,
    body:
      "Two intercoolers and three radiators, 78 litres in an FIA bladder sitting low in the floor, an 8.5 L dry sump with a scavenge pump on each bank. Coolant moves 94 L/min at 6 000 rpm and the oil is held under 130 °C at 9 800 rpm in a 38 °C ambient.",
  },
  {
    n: "05",
    title: "Respiration",
    spec: "2 × 64 mm throttle · 118 dB(A)",
    t: 14,
    body:
      "Twin magnesium airboxes feeding two 64 mm throttle bodies, Inconel 625 manifolds that go straw-blue at 1 050 °C, and a 4.1 kg exhaust that exits above the diffuser where the low-pressure zone pulls on it. 118 dB(A) at 9 000 — two cylinders short of the limit.",
  },
  {
    n: "06",
    title: "Nervous",
    spec: "240 Hz damping · 12 ms traction",
    t: 11,
    body:
      "A six-core ECU on a 400 V bus, 240 Hz damper control, 12 ms traction sampling and drive-by-wire with a mechanical backup cable to the throttles. Every sensor on the car is read forty times before the driver has finished deciding what the corner did.",
  },
  {
    n: "07",
    title: "Joints",
    spec: "118 / 126 mm · 410 mm CCM-R",
    t: 17,
    body:
      "Double wishbone front and rear, pushrod into inboard Öhlins TTX40 bolted to the tub, 118 and 126 mm of travel, four-way adjustable. 410 × 38 mm carbon-ceramic discs behind six-piston monoblocs: 100 → 0 in 28.4 m, 200 → 0 in 72.6 m.",
  },
  {
    n: "08",
    title: "Reflexes",
    spec: "42 ms shift · 1.45 g launch",
    t: 12,
    body:
      "Launch control holds 1.45 g, the dog-box commits in 42 ms behind an ignition cut, the rear axle blends up to 0.25 g of regen through the MGU-K, and the wing travels 12° → 68° in 0.6 s. The car reacts four times faster than the driver's foot.",
  },
];
