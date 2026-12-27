import fs from "node:fs";
import path from "node:path";
import Carousel from "../components/Carousel";
import Cinematic from "../components/Cinematic";
import { CnHeader, CnFooter } from "../components/CnChrome";
import "../cinematic.css";

const honors = [
  { year: "GRADES 10, 11", level: "NATIONAL", title: "National Master of Sports, Rhythmic Gymnastics", detail: "Awarded by the Mongolian Gymnastics Federation, after earlier earning the Deputy Master of Sports title." },
  { year: "GRADE 12", level: "REGIONAL", title: "1st & 2nd Place — PineQuest Season 5 Hackathon", detail: "1st place in Round 1 and 2nd place in Round 2, among 12 teams." },
  { year: "GRADE 11", level: "STATE/REGIONAL", title: "Mongolian Language & Literature Olympiad", detail: "Silver at district level (2nd of 250) and bronze at city level (3rd of 50)." },
  { year: "GRADE 11", level: "NATIONAL", title: "2nd Place — National Team Physics Olympiad", detail: "Second place out of 34 teams." },
  { year: "GRADE 11", level: "NATIONAL", title: "Top Scholar Award", detail: "Awarded by the Children’s Palace of Mongolia." },
];

// Every image dropped into public/honors shows up in the carousel, sorted by file name.
function getPhotos() {
  const dir = path.join(process.cwd(), "public", "honors");
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => /\.(jpe?g|png|webp|gif|avif)$/i.test(f))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((f) => `/honors/${encodeURIComponent(f)}`);
}

export const metadata = {
  title: "Honors — Michid-Erdene Chadraabal",
  description: "Selected academic, athletic, and technology honors earned by Michid-Erdene Chadraabal.",
};

export default function HonorsPage() {
  return (
    <main className="cn honors-page">
      <Cinematic fixed={1.5} />
      <CnHeader />
      <section className="cn-sec" data-stage>
        <div className="cn-col cn-wide">
          <p className="cn-eyebrow cn-reveal">HONORS</p>
          <h1 className="cn-reveal">Practice, <em>recognized.</em></h1>
          <p className="cn-lead cn-reveal">Recognition across sport, academics, and technology.</p>
          <dl className="cn-glance cn-reveal"><div><dt>Recognitions</dt><dd>05</dd></div></dl>
        </div>
      </section>
      <div className="cn-sec"><Carousel images={getPhotos()} /></div>
      <section className="cn-sec" data-stage>
        <div className="cn-col cn-wide">
          <div className="cn-list">
            {honors.map((h, i) => (
              <article className="cn-reveal" key={h.title}>
                <span>0{i + 1} · {h.year} · {h.level}</span>
                <h3>{h.title}</h3>
                <p>{h.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <CnFooter prev={{ href: "/education", label: "Education" }} next={{ href: "/#contact", label: "Contact" }} />
    </main>
  );
}
