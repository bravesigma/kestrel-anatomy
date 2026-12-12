import { useEffect } from "react";
import Elevation from "./components/Elevation";
import Gearbox from "./components/Gearbox";
import { CAR, SPEC, ROWS } from "./data/kestrel";
import hero from "./assets/plates/01-hero.jpg";
import transaxle from "./assets/plates/02-transaxle.jpg";
import v12 from "./assets/plates/03-v12.jpg";
import cockpit from "./assets/plates/04-cockpit.jpg";
import brake from "./assets/plates/05-brake.jpg";

const FIGURES: [string, string, string][] = [
  ["System output", "1 181", "hp @ 9 400"],
  ["Redline", "9 800", "rpm"],
  ["Gears", "7 + R", "dog clutch, 42 ms"],
  ["Top speed", "441", "km/h, drag-limited"],
  ["Kerb mass", "1 498", "kg, 48 : 52"],
  ["Downforce", "1 083", "kg @ 250 km/h"],
];

const PLATES: { src: string; n: string; title: string; body: string }[] = [
  { src: transaxle, n: "Plate II", title: "Rear deck off", body: "Magnesium transaxle casing, crown wheel and pinion, inboard pushrod dampers. The cassette lifts out with the propshaft still attached." },
  { src: v12, n: "Plate III", title: "The V12", body: "60° flat-plane, 94.0 × 72.0 mm, individual throttle bodies behind the plenum. The Inconel headers have gone straw-blue at 1 050 °C." },
  { src: cockpit, n: "Plate IV", title: "The cell", body: "Fixed seat shells, adjustable pedals and column, six-point harness laid open, sequential lever on the tunnel." },
  { src: brake, n: "Plate V", title: "Corner", body: "410 × 38 mm carbon-ceramic disc, six-piston monobloc caliper, forged magnesium centre-lock wheel." },
];

function useReveal() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    if (!("IntersectionObserver" in window)) {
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

export default function App() {
  useReveal();

  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="grain" aria-hidden="true" />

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
              ["Specification", "#spec"],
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

      <header className="grid lg:grid-cols-[minmax(0,46%)_minmax(0,54%)]">
        <div className="flex min-h-[62vh] flex-col justify-between border-b border-ink/25 px-5 pt-8 pb-6 sm:px-8 lg:min-h-[calc(100vh-2.5rem)] lg:border-r lg:border-b-0">
          <div>
            <div className="flex items-baseline justify-between border-b border-ink/25 pb-2">
              <span className="label">An engineering plate</span>
              <span className="label text-warm">Sheet 1 of 4</span>
            </div>
            <p className="label mt-6 text-cadmium">{CAR.marque} · {CAR.class}</p>
            <h1 className="mt-2 font-display leading-[0.82] tracking-[-0.02em]" style={{ fontSize: "clamp(3.4rem, 8.6vw, 8.6rem)" }}>
              KESTREL
            </h1>
            <p className="mt-4 max-w-lg font-display text-[19px] italic leading-snug text-ink/75 sm:text-[22px]">
              A supercar that does not exist, taken apart down to every tooth on every gear — and drawn the way the old cutaway
              plates were drawn.
            </p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-1 border-t border-ink/25 pt-3">
              <span className="label text-warm">Chassis {CAR.chassis}</span>
              <span className="label text-warm">Drawn 1 : 3.27</span>
              <span className="label text-warm">Method: anatomy</span>
            </div>
          </div>

          <dl className="mt-8 grid grid-cols-2 border-t border-ink/25 sm:grid-cols-3">
            {FIGURES.map(([label, value, unit], i) => (
              <div
                key={label}
                className={`border-b border-ink/15 py-3 pr-4 ${i % 2 === 0 ? "border-r sm:border-r" : ""} ${
                  i % 3 !== 2 ? "sm:border-r" : "sm:border-r-0"
                } sm:pl-0 pl-0 ${i % 2 === 1 ? "pl-4 sm:pl-4" : ""}`}
              >
                <dt className="label text-warm">{label}</dt>
                <dd className="num mt-1 text-[26px] leading-none">{value}</dd>
                <dd className="num mt-1 text-[11px] text-warm">{unit}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative min-h-[52vh] overflow-hidden bg-paper2 lg:min-h-[calc(100vh-2.5rem)]">
          <img
            src={hero}
            alt="Studio three-quarter front render of the Veldt Kestrel"
            className="absolute inset-0 h-full w-full object-cover object-[68%_center]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-paper via-paper/10 to-transparent lg:from-paper lg:via-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
            <p className="label text-paper/85">Plate I — studio, warm key, 50 mm</p>
            <p className="num text-right text-[11px] leading-tight text-paper/70">
              4 612 × 2 014 × 1 148 mm
              <br />
              1 498 kg · 1 181 hp
            </p>
          </div>
          <div className="absolute top-4 right-4 h-8 w-8 border-t border-r border-paper/60" />
          <div className="absolute bottom-4 left-4 h-8 w-8 border-b border-l border-paper/60 hidden sm:block" />
        </div>
      </header>

      {/* ------------------------------ figures band ------------------------------ */}
      <div className="border-y border-ink/25 bg-ink text-paper">
        <div className="mx-auto grid max-w-[1600px] grid-cols-2 gap-x-6 gap-y-3 px-5 py-4 sm:grid-cols-3 sm:px-8 lg:grid-cols-6">
          {ROWS.slice(1).map((r) => (
            <div key={r.id} className="flex items-baseline gap-2">
              <span className="font-display text-2xl leading-none text-cadmium">{r.id}</span>
              <span className="num text-[13px] leading-tight text-paper/85">
                {r.ratio.toFixed(3)}
                <span className="block text-[10px] tracking-widest text-paper/45">{r.nin}/{r.nout} T</span>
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

        {/* ------------------------------ specification ------------------------------ */}
        <section id="spec" className="border-t border-ink/25">
          <div className="mx-auto max-w-[1600px] px-5 pt-10 pb-14 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-3">
              <div className="flex items-baseline gap-4">
                <span className="label text-cadmium">Sheet 03</span>
                <h2 className="font-display text-3xl leading-none sm:text-5xl">Homologation form</h2>
              </div>
              <p className="label text-warm">Veldt Kestrel VK-7/26 · all figures nominal</p>
            </div>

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

        {/* ------------------------------ plates ------------------------------ */}
        <section id="plates" className="border-t border-ink/25 bg-paper2/60">
          <div className="mx-auto max-w-[1600px] px-5 pt-10 pb-16 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/25 pb-3">
              <div className="flex items-baseline gap-4">
                <span className="label text-cadmium">Sheet 04</span>
                <h2 className="font-display text-3xl leading-none sm:text-5xl">Render plates</h2>
              </div>
              <p className="label text-warm">renders/ · five PNGs in the repository</p>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              {PLATES.map((p, i) => (
                <figure
                  key={p.n}
                  className={`reveal group ${i === 0 ? "lg:col-span-7" : i === 1 ? "lg:col-span-5" : i === 2 ? "lg:col-span-5" : "lg:col-span-7"}`}
                >
                  <div className="relative overflow-hidden border border-ink/35 bg-paper">
                    <img
                      src={p.src}
                      alt={p.title}
                      loading="lazy"
                      className="block aspect-[3/2] w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.03]"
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
              <p className="mt-3 max-w-md font-display text-[21px] leading-snug text-paper/90">
                Built with the <em>anatomy</em> skill — one module, tooth counts first, every number on this sheet derived from the
                same model that moves the parts.
              </p>
              <p className="mt-4 max-w-md font-sans text-[13.5px] leading-relaxed text-paper/60">
                Skill installed from <span className="num">github.com/wheresryan22/anatomy</span> into{" "}
                <span className="num">.claude/skills/anatomy</span> and committed alongside this sheet. The five studio plates live in{" "}
                <span className="num">renders/</span>; the site serves optimised copies from <span className="num">src/assets/plates/</span>.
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
                  ["Sheet 03 — Homologation form", "#spec"],
                  ["Sheet 04 — Render plates", "#plates"],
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
