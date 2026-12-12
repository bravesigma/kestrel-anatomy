import { useEffect, useState } from "react";
import Elevation from "./components/Elevation";
import Gearbox from "./components/Gearbox";
import Anatomy from "./components/Anatomy";
import { CAR, ROWS, SPEC, SYSTEMS } from "./data/kestrel";
import bpSide from "./assets/blueprint/01-side.jpg";
import bpFront from "./assets/blueprint/02-front.jpg";
import bpTop from "./assets/blueprint/03-top.jpg";
import bpDim from "./assets/blueprint/04-side-dimensioned.jpg";
import bp34 from "./assets/blueprint/05-three-quarter.jpg";

const FIGURES: [string, string, string][] = [
  ["System output", "1 181", "hp @ 9 400"],
  ["Redline", "9 800", "rpm"],
  ["Gears", "7 + R", "dog clutch, 42 ms"],
  ["Top speed", "441", "km/h, drag-limited"],
  ["Kerb mass", "1 498", "kg, 48 : 52"],
  ["Downforce", "1 083", "kg @ 250 km/h"],
];

const PLATES: { src: string; n: string; title: string; body: string }[] = [
  {
    src: bpSide,
    n: "Plate I",
    title: "Side elevation",
    body: "Orthographic, freestyle line work laid over a Cycles clay pass. Wheelbase 2 730 mm, overall 4 612 mm, roof 1 148 mm — every dimension read out of the model, none of it drawn by hand.",
  },
  {
    src: bpFront,
    n: "Plate II",
    title: "Front elevation",
    body: "Track 1 668 mm over 265/35 R20. The splitter sits 85 mm off the datum line and the two flank intakes are the only openings that reach a radiator.",
  },
  {
    src: bpTop,
    n: "Plate III",
    title: "Plan view",
    body: "2 014 mm at the widest point, just ahead of the rear axle. The cockpit is 820 mm across; everything outboard of it is ducting.",
  },
];

function useReveal() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    if (!(("IntersectionObserver" in window))) {
      nodes.forEach((n) => n.classList.add("on"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("on")),
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" },
    );
    nodes.forEach((n) => io.observe(n));
    const safety = window.setTimeout(() => nodes.forEach((n) => n.classList.add("on")), 4000);
    return () => {
      io.disconnect();
      window.clearTimeout(safety);
    };
  }, []);
}

/* ------------------------------ the spine ------------------------------ */
function Spine({ sys, setSys }: { sys: number; setSys: (i: number) => void }) {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setPct(h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const go = (i: number) => {
    setSys(i);
    document.getElementById("anatomy")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="fixed bottom-0 left-0 top-10 z-40 hidden w-[54px] flex-col items-center justify-between border-r border-ink/25 bg-paper py-4 xl:flex">
      <span className="num text-[11px] font-semibold text-cadmium">№7</span>

      <nav aria-label="Dissection index" className="flex flex-col items-center gap-1">
        {SYSTEMS.map((s, i) => {
          const on = i === sys;
          return (
            <button
              key={s.n}
              onClick={() => go(i)}
              title={s.title}
              aria-label={`${s.n} ${s.title}`}
              aria-current={on}
              className={`num flex h-8 w-9 items-center justify-center text-[11px] transition-colors ${
                on ? "bg-ink text-paper" : "text-warm hover:bg-ink/10 hover:text-ink"
              }`}
            >
              {s.n}
            </button>
          );
        })}
      </nav>

      <span className="spine label text-warm">{CAR.marque} {CAR.model} · {CAR.chassis}</span>

      <div className="absolute -right-px top-0 w-[2px] bg-cadmium transition-[height] duration-150" style={{ height: `${pct}%` }} />
    </div>
  );
}

export default function App() {
  useReveal();
  const [sys, setSys] = useState(2);

  return (
    <div className="min-h-screen bg-paper text-ink xl:pl-[54px]">
      <div className="grain" aria-hidden="true" />
      <Spine sys={sys} setSys={setSys} />

      {/* ------------------------------ masthead ------------------------------ */}
      <div className="sticky top-0 z-50 border-b border-ink/25 bg-paper/92 backdrop-blur-[2px]">
        <div className="mx-auto flex h-10 max-w-[1600px] items-center justify-between gap-4 px-5 sm:px-8">
          <span className="label whitespace-nowrap">
            {CAR.marque} {CAR.model} <span className="text-warm">{CAR.chassis}</span>
          </span>
          <nav className="hidden gap-6 md:flex">
            {[
              ["Cutaway", "#plate-01"],
              ["Gearbox", "#plate-02"],
              ["Systems", "#anatomy"],
              ["Form", "#spec"],
              ["Plates", "#plates"],
            ].map(([t, h]) => (
              <a key={h} href={h} className="label text-warm transition-colors hover:text-cadmium">
                {t}
              </a>
            ))}
          </nav>
          <span className="label whitespace-nowrap text-cadmium">{CAR.plate}</span>
        </div>
      </div>

      {/* ------------------------------ cover ------------------------------ */}
      <header className="grid lg:grid-cols-[minmax(0,46%)_minmax(0,54%)]">
        <div className="flex min-h-[62vh] flex-col justify-between border-b border-ink/25 px-5 pt-8 pb-6 sm:px-8 lg:min-h-[calc(100vh-2.5rem)] lg:border-r lg:border-b-0">
          <div>
            <div className="flex items-baseline justify-between border-b border-ink/25 pb-2">
              <span className="label">An engineering plate</span>
              <span className="label text-warm">Sheet 1 of 5</span>
            </div>
            <p className="label mt-6 text-cadmium">
              {CAR.marque} · {CAR.class}
            </p>
            <h1 className="mt-1 font-display leading-[0.8] tracking-[-0.03em]" style={{ fontSize: "clamp(3.6rem, 11vw, 10.5rem)" }}>
              KESTREL
            </h1>
            <div className="mt-1 flex items-baseline gap-4 border-t border-ink pt-2">
              <span className="num text-[15px] tracking-[0.3em]">VK-7 / 26</span>
              <span className="label text-warm">Type approval № 2026-H-0774</span>
            </div>
            <p className="aside-voice mt-5 max-w-lg text-[21px] leading-[1.35] text-ink/80 sm:text-[24px]">
              A supercar that does not exist, taken apart down to every tooth on every gear — and drawn the way the old
              homologation plates were drawn.
            </p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-1 border-t border-ink/25 pt-3">
              <span className="label text-warm">Chassis {CAR.chassis}</span>
              <span className="label text-warm">Drawn 1 : 3.27</span>
              <span className="label text-warm">Method: anatomy</span>
            </div>
          </div>

          <dl className="mt-8 grid grid-cols-2 border-t border-ink/25 sm:grid-cols-3">
            {FIGURES.map(([label, value, unit]) => (
              <div key={label} className="border-b border-ink/15 py-3 pr-5">
                <dt className="label text-warm">{label}</dt>
                <dd className="num mt-1 text-[26px] leading-none">{value}</dd>
                <dd className="num mt-1 text-[11px] text-warm">{unit}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative min-h-[52vh] overflow-hidden bg-paper2 lg:min-h-[calc(100vh-2.5rem)]">
          <img
            src={bp34}
            alt="Blender Cycles three-quarter render of the Veldt Kestrel"
            className="absolute inset-0 h-full w-full object-cover object-[52%_center]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-paper via-paper/10 to-transparent lg:from-paper lg:via-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent" />

          <div className="absolute right-4 top-4 rotate-[-6deg] border-2 border-paper/80 px-3 py-1.5 text-center backdrop-blur-[1px]">
            <p className="label text-paper/90">Homologated</p>
            <p className="num text-[10px] text-paper/70">FIA LMH · 2026</p>
          </div>

          <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
            <p className="label text-paper/85">Plate I — studio, warm key, 50 mm</p>
            <p className="num text-right text-[11px] leading-tight text-paper/70">
              4 612 × 2 014 × 1 148 mm
              <br />
              1 498 kg · 1 181 hp
            </p>
          </div>
          <div className="absolute bottom-4 left-4 h-8 w-8 border-b border-l border-paper/60" />
        </div>
      </header>

      {/* ------------------------------ the seven pairs ------------------------------ */}
      <div className="border-y border-ink/25 bg-ink text-paper">
        <div className="mx-auto grid max-w-[1600px] grid-cols-2 gap-x-6 gap-y-3 px-5 py-4 sm:grid-cols-4 sm:px-8 lg:grid-cols-7">
          {ROWS.slice(1).map((r) => (
            <div key={r.id} className="flex items-baseline gap-2">
              <span className="font-display text-2xl leading-none text-cadmium">{r.id}</span>
              <span className="num text-[13px] leading-tight text-paper/85">
                {r.ratio.toFixed(3)}
                <span className="block text-[10px] tracking-widest text-paper/45">
                  {r.nin}/{r.nout} T
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>

      <main>
        <div className="reveal">
          <Elevation />
        </div>
        <div className="reveal">
          <Gearbox />
        </div>
        <Anatomy value={sys} onChange={setSys} />

        {/* ------------------------------ specification ------------------------------ */}
        <section id="spec" className="border-t border-ink/25">
          <div className="mx-auto max-w-[1600px] px-5 pt-10 pb-14 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-3">
              <div className="flex items-baseline gap-4">
                <span className="label text-cadmium">Sheet 04</span>
                <h2 className="font-display text-3xl leading-none sm:text-5xl">Homologation form</h2>
              </div>
              <p className="label text-warm">Veldt Kestrel VK-7/26 · all figures nominal</p>
            </div>
            <p className="aside-voice mt-4 max-w-3xl text-[19px] leading-snug text-ink/70">
              Nothing on this sheet was chosen because it looked right: every ratio, mesh frequency and road speed below is
              derived from the tooth counts on Sheet 02.
            </p>

            <div className="mt-6 grid gap-x-12 gap-y-9 lg:grid-cols-2">
              {SPEC.map((g) => (
                <div key={g.group} className="reveal break-inside-avoid">
                  <p className="label border-b border-ink/40 pb-1.5 text-cadmium">{g.group}</p>
                  <dl>
                    {g.rows.map(([k, v, note]) => (
                      <div
                        key={k}
                        className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 border-b border-ink/15 py-2 transition-colors hover:bg-ink/5 sm:grid-cols-[1.1fr_1fr_auto]"
                      >
                        <dt className="font-sans text-[14.5px] font-medium">{k}</dt>
                        <dd className="num text-right text-[14px] sm:text-left">{v}</dd>
                        <dd className="label col-span-2 mt-0.5 text-warm sm:col-span-1 sm:mt-0 sm:text-right">{note}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ------------------------------ interleaf ------------------------------ */}
        <section className="relative border-t border-ink/25 bg-paper2">
          <div className="relative w-full overflow-hidden">
            <img
              src={bpDim}
              alt="Dimensioned side elevation rendered in Blender"
              className="block w-full"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-paper/85 via-transparent to-transparent" />
            <div className="absolute left-5 top-4 max-w-md sm:left-8 sm:top-6">
              <p className="label text-cadmium">Interleaf — side elevation, dimensioned, Cycles + Freestyle</p>
              <p className="aside-voice mt-2 text-[21px] leading-[1.25] text-ink sm:text-[27px]">
                “Nothing on this sheet was drawn. It was computed, then ray-traced.”
              </p>
            </div>
            <div className="absolute right-5 top-5 h-8 w-8 border-t border-r border-ink/40" />
          </div>
        </section>

        {/* ------------------------------ plates ------------------------------ */}
        <section id="plates" className="border-t border-ink/25 bg-paper2/60">
          <div className="mx-auto max-w-[1600px] px-5 pt-10 pb-16 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/25 pb-3">
              <div className="flex items-baseline gap-4">
                <span className="label text-cadmium">Sheet 05</span>
                <h2 className="font-display text-3xl leading-none sm:text-5xl">Render plates</h2>
              </div>
              <a
                href="https://github.com/bravesigma/kestrel-anatomy/tree/master/renders"
                target="_blank"
                rel="noreferrer"
                className="label text-warm underline decoration-ink/30 underline-offset-4 transition-colors hover:text-cadmium hover:decoration-cadmium"
              >
                renders/blender/ · 5 Cycles plates + .blend ↗
              </a>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              {PLATES.map((p, i) => (
                <figure
                  key={p.n}
                  className={`reveal group ${i === 2 ? "lg:col-span-12" : i === 0 ? "lg:col-span-7" : "lg:col-span-5"}`}
                >
                  <div className="relative overflow-hidden border border-ink/35 bg-paper">
                    <img
                      src={p.src}
                      alt={p.title}
                      loading="lazy"
                      className="block aspect-[16/9] w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.03]"
                    />
                    <span className="absolute left-0 top-0 bg-paper px-2 py-1 label text-cadmium">{p.n}</span>
                  </div>
                  <figcaption className="mt-2 border-t border-ink/30 pt-2">
                    <h3 className="font-display text-xl">{p.title}</h3>
                    <p className="mt-1 max-w-prose font-sans text-[13.5px] leading-relaxed text-ink/75">{p.body}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* ------------------------------ colophon ------------------------------ */}
        <footer className="border-t border-ink bg-ink text-paper">
          <div className="mx-auto grid max-w-[1600px] gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[1.3fr_1fr_1fr]">
            <div>
              <p className="label text-cadmium">Colophon</p>
              <p className="mt-3 max-w-md font-display text-[26px] uppercase leading-[1.05] tracking-tight text-paper/90">
                Built with the <span className="text-cadmium">anatomy</span> skill
              </p>
              <p className="mt-4 max-w-md font-sans text-[13.5px] leading-relaxed text-paper/60">
                One module, tooth counts first, every number on this sheet derived from the same model that moves the
                parts. Skill installed from <span className="num">github.com/wheresryan22/anatomy</span> into{" "}
                <span className="num">.claude/skills/anatomy</span> and committed alongside this sheet. The imagery is{" "}
                <span className="num">Blender 4.2.9</span>, ray-traced by Cycles from{" "}
                <span className="num">blender/kestrel.py</span> — no generated pictures anywhere. Five plates in{" "}
                <span className="num">renders/blender/</span>, model exports as{" "}
                <span className="num">kestrel-vk7.blend / .glb / .obj</span>.
              </p>
              <a
                href="https://github.com/bravesigma/kestrel-anatomy"
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-block border border-paper/40 px-4 py-2 label transition-colors hover:border-cadmium hover:bg-cadmium hover:text-paper"
              >
                github.com/bravesigma/kestrel-anatomy
              </a>
            </div>

            <div>
              <p className="label text-paper/45">Index</p>
              <ul className="mt-3 space-y-2">
                {[
                  ["Sheet 01 — Side elevation, cut away", "#plate-01"],
                  ["Sheet 02 — Seven speeds", "#plate-02"],
                  ["Sheet 03 — Eight systems", "#anatomy"],
                  ["Sheet 04 — Homologation form", "#spec"],
                  ["Sheet 05 — Render plates", "#plates"],
                ].map(([t, h]) => (
                  <li key={h}>
                    <a href={h} className="font-sans text-[14px] text-paper/75 transition-colors hover:text-cadmium">
                      {t}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="label text-paper/45">The numbers, once more</p>
              <ul className="mt-3 space-y-1.5 num text-[13px] text-paper/75">
                <li>5 996 cc · 13.2 : 1 · 9 800 rpm</li>
                <li>1 020 hp + 120 kW = 1 181 hp</li>
                <li>Σ teeth 94 · 164.5 mm centres</li>
                <li>45 / 13 final · 3.4615</li>
                <li>CdA 0.673 · ClA 3.60</li>
                <li>441 km/h · 2.6 s to 100</li>
              </ul>
              <p className="mt-5 label text-paper/40">
                Fictional vehicle · drawn for study
                <br />
                Sheet set 2026
              </p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
