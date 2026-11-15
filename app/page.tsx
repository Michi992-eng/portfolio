import Link from "next/link";
import Cinematic from "./components/Cinematic";
import "./cinematic.css";

const projects = [
  {
    number: "01",
    slug: "suuprep",
    title: "Suprep",
    type: "SAT math · Learning platform",
    description:
      "A full-stack SAT Math learning platform built to make structured practice more accessible to high school students.",
    tags: ["React", "Node.js", "800+ students"],
    mark: "∑",
    url: "https://suuprep-app.vercel.app/",
  },
  {
    number: "02",
    slug: "sudartan",
    title: "Sudartan",
    type: "University entrance · Test prep",
    description:
      "A test-preparation platform for students preparing for Mongolia’s national university admission exam.",
    tags: ["Next.js", "React", "Team development"],
    mark: "S",
    url: "https://sudartan.com/",
  },
  {
    number: "03",
    slug: "rhymnast",
    title: "Rhymnast",
    type: "Sports technology · AI judging",
    description:
      "A camera-based judging assistant that analyzes gymnastics movement and supports scoring during training and competition.",
    tags: ["Pose tracking", "Scoring", "Gymnastics"],
    mark: "✳",
    url: "https://rhymnast.pages.dev/",
  },
  {
    number: "04",
    slug: "mindmaze",
    title: "MindMaze Academy",
    type: "Education · Academy website",
    description:
      "The official website for an academy using coding and traditional Mongolian puzzles to spark young learners’ curiosity.",
    tags: ["Next.js", "TypeScript", "UI/UX"],
    mark: "M",
    url: "https://mindmaze-rho.vercel.app/",
  },
];

const photos = [
  { src: "/photos/1.jpg", alt: "Performing at a rhythmic gymnastics competition" },
  { src: "/photos/2.jpg", alt: "Training in the hall" },
  { src: "/photos/3.jpg", alt: "Competition leotard with a bronze medal" },
  { src: "/photos/4.jpg", alt: "Gold and silver medals" },
  { src: "/photos/5.jpg", alt: "Medals and certificates" },
  { src: "/photos/6.jpg", alt: "Medals, certificates and trophy" },
];

const glance = [
  { label: "Grade", value: "12th grade" },
  { label: "School", value: "Shine Mongol" },
  { label: "GPA", value: "4.0 / 4.0" },
  { label: "Class rank", value: "4 / 140" },
  { label: "Intended major", value: "Computer Science" },
];

const experience = [
  { tag: "INTERNSHIP", title: "Pinecone — Seattle", text: "Internship with the Pinecone team in Seattle, working in a real software environment." },
  { tag: "PROJECTS", title: "Pinecone projects", text: "Built software projects through the Pinecone program, including the PineQuest hackathon." },
  { tag: "VOLUNTEERING", title: "Red Cross", text: "Community involvement and volunteering with the Red Cross." },
  { tag: "SPORT", title: "Gymnastics — Master of Sports", text: "Years of competitive training and 30+ national and international medals." },
];

const strengths = [
  { number: "01", title: "Curiosity", text: "I like asking how things work, then making something I can learn from." },
  { number: "02", title: "Discipline", text: "Years of gymnastics taught me to show up, focus on the details, and keep improving." },
  { number: "03", title: "Experimentation", text: "I learn by building: small ideas, real feedback, and another thoughtful iteration." },
];

export default function Home() {
  return (
    <main id="home" className="cn">
      <Cinematic />
      <header className="cn-nav">
        <a href="#home" className="cn-logo" aria-label="MI, home">MI<span>.</span></a>
        <nav aria-label="Main navigation">
          <a href="#about">About</a>
          <a href="#work">Projects</a>
          <Link href="/education">Education</Link>
          <Link href="/honors">Honors</Link>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <section className="cn-sec" data-stage>
        <div className="cn-col">
          <p className="cn-eyebrow cn-reveal">MICHID-ERDENE CHADRAABAL · MONGOLIA</p>
          <h1 className="cn-reveal">Developer.<br /><em>Gymnast.</em></h1>
          <p className="cn-lead cn-reveal">Computer science student and National Master of Sports in gymnastics from Mongolia. I build software that helps students learn.</p>
          <div className="cn-photos cn-reveal">{photos.map((ph) => <img key={ph.src} src={ph.src} alt={ph.alt} loading="lazy" />)}</div>
        </div>
      </section>

      <section className="cn-sec" id="about" data-stage>
        <div className="cn-col">
          <p className="cn-eyebrow cn-reveal">01 / ABOUT ME</p>
          <h2 className="cn-reveal">Where discipline <em>meets code.</em></h2>
          <p className="cn-lead cn-reveal">I’m a 12th-grade student at Shine Mongol School in Ulaanbaatar, planning to study Computer Science. I build web platforms that help students prepare for exams, and I enjoy turning a rough idea into a product people use.</p>
          <p className="cn-lead cn-reveal">I’m also a National Master of Sports in gymnastics with 30+ national and international medals. Years of training taught me discipline and consistency, and I bring both to every project.</p>
          <div className="cn-list" id="experience">
            {experience.map((e) => <div className="cn-reveal" key={e.title}><span>{e.tag}</span><h3>{e.title}</h3><p>{e.text}</p></div>)}
          </div>
        </div>
      </section>

      <section className="cn-sec" id="work" data-stage>
        <div className="cn-col">
          <p className="cn-eyebrow cn-reveal">02 / PROJECTS</p>
          <h2 className="cn-reveal">Made with <em>curiosity.</em></h2>
          <div className="cn-list">
            {projects.map((p) => (
              <article className="cn-reveal" key={p.number}>
                <span>{p.number} · {p.type}</span>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
                <div className="cn-tags">{p.tags.map((t) => <i key={t}>{t}</i>)}</div>
                <div className="cn-links"><Link href={`/projects/${p.slug}`}>Case study ↗</Link><a href={p.url} target="_blank" rel="noreferrer">Live site ↗</a></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="cn-sec" data-stage>
        <div className="cn-col">
          <p className="cn-eyebrow cn-reveal">03 / EDUCATION</p>
          <h2 className="cn-reveal">Learning with <em>a direction.</em></h2>
          <p className="cn-lead cn-reveal">Shine Mongol School, Ulaanbaatar · Class of 2027 · Intended major: Computer Science.</p>
          <dl className="cn-glance cn-reveal"><div><dt>GPA</dt><dd>4.0 / 4.0</dd></div><div><dt>Class rank</dt><dd>4 / 140</dd></div></dl>
          <div className="cn-links cn-reveal"><Link href="/education">Full education ↗</Link><Link href="/honors">Honors &amp; awards ↗</Link></div>
        </div>
      </section>

      <section className="cn-sec cn-end" id="contact" data-stage>
        <div className="cn-col">
          <p className="cn-eyebrow cn-reveal">04 / THE NEXT HELLO</p>
          <h2 className="cn-reveal">Have a good <em>question?</em></h2>
          <a className="cn-mail cn-reveal" href="mailto:chmichiderdene@gmail.com">chmichiderdene@gmail.com ↗</a>
          <p className="cn-foot">© 2026 Michid-Erdene Chadraabal</p>
        </div>
      </section>
    </main>
  );
}
