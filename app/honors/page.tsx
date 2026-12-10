import Cinematic from "../components/Cinematic";
import { CnHeader, CnFooter } from "../components/CnChrome";
import "../cinematic.css";

const honors = [
  { year: "GRADES 10, 11", level: "NATIONAL", title: "National Master of Sports in Gymnastics", detail: "Earned the National Master of Sports title after previously receiving the Deputy Master of Sports title. Competed with the Bayangol District team and Bolor Gymnastics Club; the resume records 30+ national and international medals." },
  { year: "GRADE 12", level: "ORGANIZATION · SOFTWARE DEVELOPMENT", title: "1st & 2nd Place — PineQuest Season 5 Hackathon", detail: "Placed first and second in the PineQuest Season 5 software development hackathon." },
  { year: "GRADE 11", level: "ACADEMIC RECOGNITION", title: "Top Scholar Award", detail: "Awarded by the Children’s Palace of Mongolia." },
  { year: "GRADE 11", level: "REGIONAL · CITY & DISTRICT", title: "Mongolian Language & Literature Olympiad", detail: "2nd place at the district olympiad and 3rd place at the Ulaanbaatar city olympiad." },
  { year: "GRADE 11", level: "TEAM COMPETITION", title: "2nd Place — Team Physics Olympiad", detail: "Second place in the team physics olympiad." },
];

export const metadata = {
  title: "Honors — Michid-Erdene Chadraabal",
  description: "Selected academic, athletic, and technology honors earned by Michid-Erdene Chadraabal.",
};

export default function HonorsPage() {
  return (
    <main className="cn">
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
