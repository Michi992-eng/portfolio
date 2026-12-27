import Link from "next/link";
import Cinematic from "./components/Cinematic";
import "./cinematic.css";

// Scroll "stage": 0 intro · 1 hoop · 2 ball · 3 clubs · 4 ribbon · 5 contact
export default function Home() {
  return (
    <main id="home" className="cn">
      <Cinematic />
      <header className="cn-nav">
        <a href="#home" className="cn-logo" aria-label="Home">Michid-Erdene</a>
        <nav aria-label="Main navigation">
          <a href="#about">About</a>
          <Link href="/myprojects">Projects</Link>
          <Link href="/education">Education</Link>
          <Link href="/honors">Honors</Link>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      {/* 00 — INTRODUCTION (no apparatus) */}
      <section className="cn-scene cn-split cn-intro on" data-at="-1" data-until="0.7">
        <div className="cn-col">
          <h1 className="cn-sr">Michid-Erdene Chadraabal</h1>
          <p className="cn-role cn-rise" style={{ animationDelay: ".3s" }}>Computer science enthusiast, creative technologist, rhythmic gymnast.</p>
          <p className="cn-lead cn-rise" style={{ animationDelay: ".55s" }}>Exploring the intersection of technology, artificial intelligence, and human movement.</p>
          <a className="cn-start cn-rise" style={{ animationDelay: ".8s" }} href="#about">Start with About ↓</a>
        </div>
      </section>

      {/* 01 — HOOP: about (left) */}
      <section className="cn-scene cn-split" data-at="1.05" data-until="2.0">
        <div className="cn-col">
          <p className="cn-eyebrow cn-item" data-at="1.1">01 / ABOUT</p>
          <h2 className="cn-item" data-at="1.2">A student, an athlete, <em>a developer.</em></h2>
        </div>
        <div className="cn-col cn-side">
          <p className="cn-lead cn-item" data-at="1.35">I’m a 12th-grade student at Shine Mongol School in Ulaanbaatar, preparing to study Computer Science.</p>
          <p className="cn-lead cn-item" data-at="1.5">I’m a National Master of Sports in rhythmic gymnastics, with more than 30 national and international medals.</p>
          <p className="cn-lead cn-item" data-at="1.65">I’m interested in computer science, artificial intelligence, and the technology that makes software useful to the people who use it.</p>
        </div>
      </section>

      {/* 02 — BALL: background (left, ball zooms in) */}
      <section className="cn-scene cn-split" data-at="2.2" data-until="3.1">
        <div className="cn-col">
          <p className="cn-eyebrow cn-item" data-at="2.25">02 / BACKGROUND</p>
          <h2 className="cn-item" data-at="2.35">From the floor <em>to the code.</em></h2>
        </div>
        <div className="cn-col cn-side">
          <p className="cn-lead cn-item" data-at="2.45">Gymnastics taught me to break a complex movement into small, repeatable parts. That habit now shapes how I approach programming.</p>
          <p className="cn-lead cn-item" data-at="2.6">I’m especially interested in using computational tools, such as computer vision and motion tracking, to understand and measure human movement.</p>
          <p className="cn-lead cn-item" data-at="2.75">That interest drives my projects: software that helps athletes and students learn, practise, and improve.</p>
        </div>
      </section>

      {/* 03 — CLUBS: projects (right) */}
      <section className="cn-scene right" data-at="3.3" data-until="4.5">
        <div className="cn-col" id="projects">
          <p className="cn-eyebrow cn-item" data-at="3.35">03 / PROJECTS</p>
          <article className="cn-project cn-item" data-at="3.35" data-until="3.58">
            <span>PROJECT 01 · FOUNDER</span>
            <h2>Gymnastics Competition Management System</h2>
            <p>An AI-powered judging system that uses camera-based motion tracking to analyze gymnasts’ movements and assist in performance scoring, with a tablet-based interface for judges.</p>
            <div className="cn-tags"><i>Artificial Intelligence</i><i>Computer Vision</i><i>Motion Tracking</i><i>Human Movement Analysis</i></div>
            <div className="cn-links"><a href="https://rhymnast.pages.dev/" target="_blank" rel="noreferrer">Live site ↗</a></div>
          </article>
          <article className="cn-project cn-item" data-at="3.58" data-until="3.81">
            <span>PROJECT 02 · FULL-STACK DEVELOPER</span>
            <h2>Suprep</h2>
            <p>An SAT Math learning platform built with React and Node.js, used by 250+ high school students to expand access to standardized test prep.</p>
            <div className="cn-tags"><i>React</i><i>Node.js</i><i>SAT Math</i></div>
            <div className="cn-links"><a href="https://suuprep-app.vercel.app/" target="_blank" rel="noreferrer">Live site ↗</a></div>
          </article>
          <article className="cn-project cn-item" data-at="3.81" data-until="4.04">
            <span>PROJECT 03 · WEB DEVELOPER &amp; UI/UX DESIGNER</span>
            <h2>MindMaze Academy</h2>
            <p>The official website of MindMaze Academy, with UI/UX designed to improve course discoverability and students’ access to its programs.</p>
            <div className="cn-tags"><i>Next.js</i><i>React</i><i>TypeScript</i><i>UI/UX</i></div>
            <div className="cn-links"><a href="https://mindmaze-rho.vercel.app/" target="_blank" rel="noreferrer">Live site ↗</a></div>
          </article>
          <article className="cn-project cn-item" data-at="4.04" data-until="4.27">
            <span>PROJECT 04 · BACK-END DEVELOPER</span>
            <h2>Sudartan</h2>
            <p>A university entrance-exam prep site built with Next.js and React during my internship at PineCone Academy, where I supported back-end workflows, feature integration and team code reviews.</p>
            <div className="cn-tags"><i>Next.js</i><i>React</i></div>
            <div className="cn-links"><a href="https://sudartan.com/" target="_blank" rel="noreferrer">Live site ↗</a></div>
          </article>
          <article className="cn-project cn-item" data-at="4.27">
            <span>PROJECT 05 · FULL-STACK DEVELOPER</span>
            <h2>Charity Movie Night</h2>
            <p>I built the booking website behind our school’s charity movie night, turning every seat into support: 3 million MNT (about $850) raised to buy daily essentials for local children.</p>
            <div className="cn-tags"><i>Full-Stack</i><i>Booking System</i><i>Charity</i></div>
            <div className="cn-links"><a href="https://movienight-booking.vercel.app/" target="_blank" rel="noreferrer">Live site ↗</a></div>
          </article>
        </div>
      </section>

      {/* 04 — RIBBON: education & skills (left) */}
      <section className="cn-scene cn-split" data-at="4.7" data-until="5.35">
        <div className="cn-col">
          <p className="cn-eyebrow cn-item" data-at="4.75">04 / EDUCATION &amp; SKILLS</p>
          <h2 className="cn-item" data-at="4.85">Shine Mongol School</h2>
          <p className="cn-lead cn-item" data-at="4.95">Ulaanbaatar · Class of 2027 · Intended major: Computer Science</p>
        </div>
        <div className="cn-col cn-side">
          <dl className="cn-glance cn-item" data-at="5.0"><div><dt>GPA</dt><dd>4.0 / 4.0</dd></div><div><dt>Class rank</dt><dd>5 / 140</dd></div></dl>
          <div className="cn-tags cn-item" data-at="5.1"><i>React</i><i>Next.js</i><i>TypeScript</i><i>Node.js</i><i>Three.js</i><i>Computer vision</i></div>
          <div className="cn-links cn-item" data-at="5.15"><Link href="/education">Education ↗</Link><Link href="/honors">Honors ↗</Link></div>
        </div>
      </section>

      {/* 05 — CONTACT (ribbon keeps moving) */}
      <section className="cn-scene cn-split" data-at="5.45">
        <div className="cn-col">
          <h2 className="cn-item" data-at="5.5">Get in Touch</h2>
          <p className="cn-lead cn-item" data-at="5.6">I’m always interested in connecting with people working across technology, creativity, and innovation.</p>
        </div>
        <div className="cn-col cn-side">
          <a className="cn-mail cn-item" data-at="5.7" href="mailto:chmichiderdene@gmail.com">chmichiderdene@gmail.com ↗</a>
          <p className="cn-foot">© 2026 Michid-Erdene Chadraabal</p>
        </div>
      </section>

      {/* Scroll spacers: each integer stage starts at the top of one */}
      <div className="cn-spacer s0" data-stage />
      <div className="cn-spacer" data-stage><i id="about" style={{ top: "35%" }} /></div>
      <div className="cn-spacer" data-stage />
      <div className="cn-spacer" data-stage />
      <div className="cn-spacer" data-stage />
      <div className="cn-spacer" data-stage><i id="contact" style={{ top: "99%" }} /></div>
    </main>
  );
}
