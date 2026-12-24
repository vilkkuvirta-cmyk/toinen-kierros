"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Pause, Play } from "lucide-react";
import { createScene, DURATION, STARTS, STILLS, type Scene } from "./scene";

const stepAt = (t: number) => STARTS.findLastIndex((s) => t >= s);
const lengthOf = (i: number) => (STARTS[i + 1] ?? DURATION) - STARTS[i];

/** Etusivun tarina: pallo lammesta takaisin peliin. `price` on halvin varastossa oleva 5A/4A-pallo. */
export function BallStory({ price }: { price: string | null }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const scene = useRef<Scene | null>(null);
  const time = useRef(0);
  const still = useRef(false);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  const steps = [
    ["Huti lampeen", "Yksi huono lyönti, ja hyvä pallo on pohjassa. Yleensä pallossa itsessään ei ole mitään vikaa."],
    ["Ylös vedestä", "Golfpallo on muovia ja kumia. Kun se nostetaan ja pestään, se ei jää lampeen."],
    ["Laadusta tinkimättä", "Jokainen pallo tarkastetaan käsin. 5A/4A on lähes uudenveroinen, eikä kuorta ole maalattu uudelleen."],
    ["Takaisin peliin", `Sama malli, selvästi pienempi hinta kuin uutena.${price ? ` 5A/4A-pallot nyt alkaen ${price}/kpl.` : ""}`],
  ];

  /** Piirtää nykyhetken ja päivittää edistymispalkit ilman Reactin uudelleenpiirtoa. */
  const render = useCallback(() => {
    const t = time.current, now = stepAt(t);
    scene.current?.draw(t);
    bars.current.forEach((b, j) => {
      const i = j % STARTS.length;
      if (b) b.style.transform = `scaleX(${still.current ? (i <= now ? 1 : 0) : Math.min(1, Math.max(0, (t - STARTS[i]) / lengthOf(i)))})`;
    });
    setStep(now);
  }, []);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const s = (scene.current = createScene(el, price));
    if (!s) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const applyMotion = () => {
      still.current = motion.matches;
      setReduced(motion.matches);
      if (motion.matches) time.current = STILLS[stepAt(time.current)];
      render();
    };
    const size = new ResizeObserver(() => {
      if (!el.clientWidth) return;
      s.resize(el.clientWidth, el.clientHeight, Math.min(2, devicePixelRatio || 1));
      render();
    });
    size.observe(el);
    applyMotion();
    motion.addEventListener("change", applyMotion);
    document.fonts?.ready.then(render);
    return () => {
      size.disconnect();
      motion.removeEventListener("change", applyMotion);
      s.dispose();
      scene.current = null;
    };
  }, [price, render]);

  // Animaatio pyörii vain, kun se näkyy ruudulla.
  useEffect(() => {
    const el = canvas.current;
    if (!el || paused || reduced) return;
    let frame = 0, last = 0;
    const tick = (now: number) => {
      if (last) time.current = (time.current + Math.min(0.1, (now - last) / 1000)) % DURATION;
      last = now;
      render();
      frame = requestAnimationFrame(tick);
    };
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (e.isIntersecting) frame = requestAnimationFrame(tick);
    }, { threshold: 0.35 });
    seen.observe(el);
    return () => { seen.disconnect(); cancelAnimationFrame(frame); };
  }, [paused, reduced, render]);

  const go = (i: number) => {
    time.current = still.current || paused ? STILLS[i] : STARTS[i] + (i ? 0 : 0.35);
    render();
  };

  return (
    <section aria-labelledby="tarina" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 md:pt-20">
      <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[1.35fr_1fr] lg:grid-rows-[auto_1fr]">
        <div className="lg:col-start-2 lg:row-start-1">
          <h2 id="tarina" className="font-display text-5xl leading-[0.98] tracking-tight sm:text-6xl">Säästä hinnassa,<br />älä laadussa.</h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">Hyvä pallo on jo kerran valmistettu. Me laitamme sen takaisin peliin.</p>
        </div>

        <div className="relative lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <canvas
            ref={canvas}
            role="img"
            aria-label="Animaatio: golfpallo lentää lampeen, nostetaan ylös, pestään ja tarkastetaan. Lopuksi se on taas tiillä ja vierii reikään."
            className="block aspect-[6/5] w-full rounded-[2rem] bg-soft font-sans sm:aspect-[4/3] lg:absolute lg:inset-0 lg:aspect-auto lg:h-full"
          />
          {!reduced && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Jatka animaatiota" : "Pysäytä animaatio"}
              className="absolute right-3 top-3 grid size-11 place-items-center rounded-full bg-white/80 text-ink shadow-sm backdrop-blur transition hover:bg-white"
            >
              {paused ? <Play className="size-4 translate-x-px fill-current" /> : <Pause className="size-4 fill-current" />}
            </button>
          )}
        </div>

        <div className="lg:col-start-2 lg:row-start-2">
          {/* Puhelimessa: palkit ja yksi teksti kerrallaan */}
          <div className="grid grid-cols-4 gap-2 lg:hidden">
            {steps.map(([title], i) => (
              <button key={title} type="button" onClick={() => go(i)} aria-label={`Vaihe ${i + 1}: ${title}`} aria-current={step === i ? "step" : undefined} className="py-4">
                <span className="block h-1 overflow-hidden rounded-full bg-line"><span ref={(b) => { bars.current[i] = b; }} style={{ transform: "scaleX(0)" }} className="block h-full origin-left bg-ink" /></span>
              </button>
            ))}
          </div>
          <div className="grid lg:hidden">
            {steps.map(([title, text], i) => (
              <div key={title} className={`col-start-1 row-start-1 transition-opacity duration-300 ${step === i ? "" : "invisible opacity-0"}`}>
                <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
                <p className="mt-1.5 max-w-lg leading-relaxed text-muted">{text}</p>
              </div>
            ))}
          </div>

          {/* Isolla näytöllä: kaikki vaiheet näkyvissä */}
          <ol className="hidden lg:block">
            {steps.map(([title, text], i) => (
              <li key={title}>
                <button type="button" onClick={() => go(i)} aria-current={step === i ? "step" : undefined} className={`block w-full py-2.5 text-left transition-opacity duration-300 ${step === i ? "" : "opacity-60 hover:opacity-90"}`}>
                  <span className="block h-0.5 overflow-hidden rounded-full bg-line"><span ref={(b) => { bars.current[i + STARTS.length] = b; }} style={{ transform: "scaleX(0)" }} className="block h-full origin-left bg-ink" /></span>
                  <span className="mt-3 block text-lg font-semibold tracking-tight">{title}</span>
                  <span className="mt-0.5 block text-[15px] leading-relaxed text-muted">{text}</span>
                </button>
              </li>
            ))}
          </ol>

          <Link href="/pallot?kunto=mint" className="group mt-6 inline-flex h-14 items-center gap-2 rounded-full bg-ink px-7 font-semibold text-white transition active:scale-[0.98] lg:mt-4">
            Katso 5A/4A-pallot <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
