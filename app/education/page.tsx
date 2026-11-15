import Image from "next/image";
import Cinematic from "../components/Cinematic";
import { CnHeader, CnFooter } from "../components/CnChrome";
import "../cinematic.css";

const focus = [
  { title: "Computer science", copy: "Software engineering, creative computing, and technology that helps people learn and perform." },
  { title: "Mathematics", copy: "One of my strongest subjects, and a way of approaching complex problems patiently, step by step." },
  { title: "Sports technology", copy: "Computer vision and movement analysis, and how technology can support athletes and judges." },
];

export const metadata = {
  title: "Education — Michid-Erdene Chadraabal",
  description: "Academic background and learning interests of Michid-Erdene Chadraabal.",
};

export default function EducationPage() {
  return (
    <main className="cn">
      <Cinematic />
      <CnHeader />
      <section className="cn-sec" data-stage>
        <div className="cn-col cn-wide">
          <p className="cn-eyebrow cn-reveal">EDUCATION</p>
          <h1 className="cn-reveal">Learning with <em>a direction.</em></h1>
          <div className="cn-school cn-reveal">
            <Image src="/shine-mongol-logo.png" alt="Shine Mongol School logo" width={96} height={96} />
            <div>
              <span>CLASS OF 2027 · SECONDARY EDUCATION</span>
              <h2>Shine Mongol School</h2>
              <p>Ulaanbaatar, Mongolia · Mongolian National Curriculum, Grade 12. Intended major: Computer Science.</p>
            </div>
          </div>
          <dl className="cn-glance cn-reveal"><div><dt>GPA</dt><dd>4.0 / 4.0</dd></div><div><dt>Class rank</dt><dd>4 / 140</dd></div></dl>
        </div>
      </section>
      <section className="cn-sec" data-stage>
        <div className="cn-col cn-wide">
          <p className="cn-eyebrow cn-reveal">WHAT I’M DRAWN TO</p>
          <div className="cn-list">
            {focus.map((f, i) => <div className="cn-reveal" key={f.title}><span>0{i + 1}</span><h3>{f.title}</h3><p>{f.copy}</p></div>)}
          </div>
        </div>
      </section>
      <CnFooter prev={{ href: "/#work", label: "Projects" }} next={{ href: "/honors", label: "Honors" }} />
    </main>
  );
}
