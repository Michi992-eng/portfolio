"use client";
import { useRef, useState } from "react";

export default function Carousel({ images }: { images: string[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  if (images.length === 0) return null;

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: ((i + images.length) % images.length) * el.clientWidth, behavior: "smooth" });
  };

  return (
    <section className="cn-carousel" aria-roledescription="carousel" aria-label="Honors photos">
      <div
        className="cn-carousel-track"
        ref={track}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {images.map((src, i) => (
          <div className="cn-carousel-slide" key={src}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`Honors photo ${i + 1} of ${images.length}`} loading={i ? "lazy" : "eager"} />
          </div>
        ))}
      </div>
      {images.length > 1 && (
        <div className="cn-carousel-controls">
          <button type="button" onClick={() => go(index - 1)} aria-label="Previous photo">←</button>
          <span>{index + 1} / {images.length}</span>
          <button type="button" onClick={() => go(index + 1)} aria-label="Next photo">→</button>
        </div>
      )}
    </section>
  );
}
