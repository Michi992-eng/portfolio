"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollState } from "./scrollState";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

const NAMES = ["Hoop", "Ball", "Clubs", "Ribbon"];

// Moving the cursor into the bottom-left corner (or pressing the button) shows the next apparatus. Scrolling hands control back to the story.
function Switcher() {
  const [pick, setPick] = useState(null);
  const next = () => {
    const st = scrollState.stage;
    if (st < 0.85 || (st >= 2.1 && st < 3.15) || st >= 5.3) return; // intro, background and contact belong to the figure
    const i = ((scrollState.pick ?? scrollState.shown) + 1) % NAMES.length;
    scrollState.pick = i; setPick(i);
  };
  useEffect(() => {
    let inside = false;
    const move = (e) => {
      if (e.pointerType !== "mouse") return;
      const now = e.clientX < Math.min(240, innerWidth * 0.2) && e.clientY > innerHeight - Math.min(200, innerHeight * 0.25);
      if (now && !inside) next();
      inside = now;
    };
    const reset = () => { scrollState.pick = null; setPick(null); };
    addEventListener("pointermove", move);
    addEventListener("scroll", reset, { passive: true });
    return () => { removeEventListener("pointermove", move); removeEventListener("scroll", reset); scrollState.pick = null; };
  }, []);
  return (
    <button type="button" className="cn-switch" onClick={(e) => { if (e.detail === 0 || e.nativeEvent.pointerType !== "mouse") next(); }} aria-label="Show next apparatus">
      <span aria-live="polite">{pick === null ? "Apparatus" : NAMES[pick]}</span>
      {NAMES.map((n, i) => <i key={n} className={i === pick ? "on" : ""} />)}
    </button>
  );
}

const CHAPTERS = [["About", 1.6], ["Background", 2.65], ["Projects", 3.5], ["Education", 5.0], ["Contact", 5.95]];

// "Next: …" in the bottom-left corner; CSS shows the one that follows the current chapter.
function Next() {
  const go = (s) => {
    const secs = [...document.querySelectorAll("[data-stage]")], i = Math.min(Math.floor(s), secs.length - 1);
    const top = (e) => e.getBoundingClientRect().top + scrollY;
    const span = i < secs.length - 1 ? top(secs[i + 1]) - top(secs[i]) : secs[i].offsetHeight - innerHeight;
    scrollTo({ top: top(secs[i]) + (s - i) * span, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <nav className="cn-next" aria-label="Next section">
      {CHAPTERS.map(([n, s]) => <button key={n} type="button" onClick={() => go(s)}>Next: {n} ↓</button>)}
      <button type="button" onClick={() => go(0)}>Back to start ↑</button>
    </nav>
  );
}

// `fixed`: sub-pages hold the object at a stage (+ a little drift) instead of walking the full story.
/** @param {{ fixed?: number }} props */
export default function Cinematic({ fixed }) {
  const bar = useRef(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const secs = gsap.utils.toArray("[data-stage]");
      const gates = gsap.utils.toArray("[data-at]");
      const main = document.querySelector("main.cn");
      const chapter = (s) => (s < 0.85 ? 0 : s < 2.1 ? 1 : s < 3.15 ? 2 : s < 4.6 ? 3 : s < 5.3 ? 4 : 5);
      const apply = (s) => { if (fixed === undefined && main) { main.dataset.chapter = chapter(s); main.dataset.theme = chapter(s) % 2 ? "light" : "dark"; } gate(s); };
      const gate = (s) => gates.forEach((el) => {
        const at = parseFloat(el.dataset.at);
        const u = el.dataset.until ?? el.closest("[data-until]")?.dataset.until;
        el.classList.toggle("on", s >= at && (u === undefined || s < parseFloat(u)));
      });
      let tops = [], heights = [];
      const measure = () => { tops = secs.map((e) => e.getBoundingClientRect().top + scrollY); heights = secs.map((e) => e.offsetHeight); };
      measure();
      ScrollTrigger.addEventListener("refresh", measure);

      const q = process.env.NODE_ENV !== "production" ? new URLSearchParams(location.search).get("stage") : null;
      if (q !== null) { scrollState.stage = parseFloat(q); scrollState.snap = true; apply(scrollState.stage); document.documentElement.classList.add("cn-debug"); }

      ScrollTrigger.create({
        start: 0, end: "max",
        onUpdate: (self) => {
          gsap.set(bar.current, { scaleX: self.progress });
          if (scrollState.snap) return;
          let s;
          if (fixed !== undefined) s = fixed + self.progress * 0.25;
          else {
            const y = scrollY; let i = 0;
            while (i < tops.length - 1 && y >= tops[i + 1]) i++;
            const span = i < tops.length - 1 ? tops[i + 1] - tops[i] : Math.max(1, heights[i] - innerHeight);
            s = i + gsap.utils.clamp(0, 1, (y - tops[i]) / span);
          }
          scrollState.stage = s; apply(s);
        },
      });
      if (fixed !== undefined && !scrollState.snap) scrollState.stage = fixed;
      gsap.utils.toArray(".cn-reveal").forEach((el) =>
        gsap.fromTo(el, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none reverse" } }));
    });
    return () => ctx.revert();
  }, [fixed]);
  return (
    <>
      <div className="cn-progress" ref={bar} aria-hidden="true" />
      <div className="cn-canvas" aria-hidden="true"><Scene room={fixed === undefined} /></div>
      {fixed === undefined && <><Switcher /><Next /></>}
    </>
  );
}
