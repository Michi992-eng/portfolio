"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollState } from "./scrollState";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

export default function Cinematic() {
  const bar = useRef(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const secs = gsap.utils.toArray("[data-stage]");
      let tops = [];
      const measure = () => { tops = secs.map((e) => e.getBoundingClientRect().top + scrollY); };
      measure();
      ScrollTrigger.addEventListener("refresh", measure);
      ScrollTrigger.create({
        start: 0, end: "max",
        onUpdate: (self) => {
          const y = scrollY; let i = 0;
          while (i < tops.length - 1 && y >= tops[i + 1]) i++;
          const next = tops[i + 1];
          scrollState.stage = next ? i + gsap.utils.clamp(0, 1, (y - tops[i]) / (next - tops[i])) : i;
          gsap.set(bar.current, { scaleX: self.progress });
        },
      });
      gsap.utils.toArray(".cn-reveal").forEach((el) =>
        gsap.fromTo(el, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none reverse" } }));
    });
    return () => ctx.revert();
  }, []);
  return (
    <>
      <div className="cn-progress" ref={bar} aria-hidden="true" />
      <div className="cn-canvas" aria-hidden="true"><Scene /></div>
    </>
  );
}
