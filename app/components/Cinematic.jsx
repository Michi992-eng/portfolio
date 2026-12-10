"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollState } from "./scrollState";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

// `fixed`: sub-pages hold the object at a stage (+ a little drift) instead of walking the full story.
/** @param {{ fixed?: number }} props */
export default function Cinematic({ fixed }) {
  const bar = useRef(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const secs = gsap.utils.toArray("[data-stage]");
      const gates = gsap.utils.toArray("[data-at]");
      const apply = (s) => gates.forEach((el) => {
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
      <div className="cn-canvas" aria-hidden="true"><Scene /></div>
    </>
  );
}
