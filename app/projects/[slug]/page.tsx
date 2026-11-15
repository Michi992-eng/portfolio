import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "../../components/SiteHeader";

const projects = {
  suuprep: {
    number: "01", title: "Suprep", category: "SAT Math · Learning platform",
    role: "Full-Stack Developer", stack: ["React", "Node.js"],
    url: "https://suuprep-app.vercel.app/",
    intro: "Making high-quality SAT Math practice easier to reach.",
    overview: "Suprep is an SAT Math learning platform built to help high school students prepare through structured instruction and interactive practice. The platform has grown to serve more than 800 students.",
    challenge: "Test preparation can be difficult to access consistently. The goal was to build a platform that could deliver learning content and practice problems reliably to a large student community.",
    contribution: "I worked across the React frontend and Node.js backend, building dynamic practice modules and improving system performance and database workflows for concurrent student sessions.",
    highlights: ["Built a full-stack SAT Math learning experience", "Developed dynamic practice modules and interactive problem sets", "Helped scale the platform to 800+ high school students", "Optimized performance and data workflows for concurrent sessions"],
    reflection: "This project helped me connect software engineering decisions to a practical outcome: giving more students a dependable way to practice.",
  },
  sudartan: {
    number: "02", title: "Sudartan", category: "University entrance · Test preparation",
    role: "Back-End Developer · PineCone Academy", stack: ["Next.js", "React", "Back-end workflows"],
    url: "https://sudartan.com/",
    intro: "A focused preparation platform for Mongolia’s university entrance exam.",
    overview: "Sudartan is a test-preparation website for high school students studying for the national university admission exam. It brings exam preparation into a dedicated digital learning experience.",
    challenge: "Students need a clear, reliable way to prepare for a high-stakes exam. Building the product also meant coordinating backend work and feature integration across a team.",
    contribution: "As a back-end developer with PineCone Academy, I supported backend workflows, integrated full-stack features, and took part in collaborative code reviews to improve reliability and usability.",
    highlights: ["Built for students preparing for the national academic admission test", "Contributed to backend workflows and feature integration", "Worked through team code reviews and shared development practices"],
    reflection: "Sudartan gave me experience working on a product as part of a team, where clear interfaces between features and careful review matter as much as the code itself.",
  },
  rhymnast: {
    number: "03", title: "Rhymnast", category: "Sports technology · Rhythmic gymnastics",
    role: "Founder · Product and Front-End Development", stack: ["Pose tracking", "Computer vision", "Scoring interface"],
    url: "https://rhymnast.pages.dev/",
    intro: "A camera-based judging assistant shaped by my experience as a gymnast.",
    overview: "Rhymnast analyzes a gymnast’s movement from camera video and suggests measurable difficulty and execution calls. It is designed as decision support for athletes, coaches, and judges, keeping the human judge in control.",
    challenge: "Gymnastics routines happen quickly, while judging requires close attention to body positions and technical rules. I wanted to explore how movement analysis could make those details easier to review.",
    contribution: "I founded the project and helped build a tablet-friendly scoring experience for live competitions. The system tracks body pose, surfaces suggested calls with their measurements and rule context, and lets judges review or reject each suggestion.",
    highlights: ["Uses camera-based pose tracking to analyze movement", "Presents suggested difficulty and execution calls as judge-reviewed assistance", "Includes a tablet interface for recording scores during competitions", "Connects my athletic experience with my interest in computer science"],
    reflection: "Rhymnast is where two parts of my life meet. Building it has pushed me to think carefully about how technology can support expertise without pretending to replace it.",
  },
  mindmaze: {
    number: "04", title: "MindMaze Academy", category: "Education · Web design and development",
    role: "Web Developer & UI/UX Designer", stack: ["Next.js", "React", "TypeScript"],
    url: "https://mindmaze-rho.vercel.app/",
    intro: "A clearer digital home for an academy connecting learning with Mongolian puzzles.",
    overview: "MindMaze Academy uses coding lessons and traditional Mongolian games to encourage curiosity and problem-solving. I built the academy’s official website to make its programs easier to discover and understand.",
    challenge: "The academy needed a web presence that could explain its programs to students and families and make it easier to find a path into the learning experience.",
    contribution: "I built and designed the official site with Next.js, React, and TypeScript, focusing on the user interface and experience as well as the implementation. I also took part in outreach workshops introducing traditional puzzles at schools.",
    highlights: ["Built the official academy website with Next.js, React, and TypeScript", "Designed the UI/UX around clearer course and program discovery", "Supported outreach across 8 schools, with programs introduced at 3 institutions", "Helped bring workshops to more than 840 students"],
    reflection: "This work showed me how a thoughtful website can support a broader learning mission, helping students find programs that connect technology, culture, and play.",
  },
} as const;

export function generateStaticParams() {
  return Object.keys(projects).map((slug) => ({ slug }));
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = projects[slug as keyof typeof projects];
  if (!project) notFound();

  return (
    <main className="detail-page">
      <SiteHeader />
      <section className="detail-hero">
        <p className="eyebrow"><span className="status-dot" /> PROJECT {project.number} · {project.category}</p>
        <h1>{project.title}<span>.</span></h1>
        <p className="detail-intro">{project.intro}</p>
        <div className="detail-meta"><div><span>MY ROLE</span><strong>{project.role}</strong></div><div><span>TOOLS & FOCUS</span><strong>{project.stack.join(" · ")}</strong></div></div>
        <a className="primary-button" href={project.url} target="_blank" rel="noreferrer">Visit live project <span aria-hidden="true">↗</span></a>
        <span className="detail-number">{project.number} <i>/ 04</i></span>
      </section>
      <section className="detail-content">
        <div className="detail-block"><p className="section-label"><span>01</span> / THE PROJECT</p><div><h2>What it is</h2><p>{project.overview}</p></div></div>
        <div className="detail-block"><p className="section-label"><span>02</span> / THE QUESTION</p><div><h2>The challenge</h2><p>{project.challenge}</p></div></div>
        <div className="detail-block"><p className="section-label"><span>03</span> / MY CONTRIBUTION</p><div><h2>What I built</h2><p>{project.contribution}</p><ul>{project.highlights.map((item) => <li key={item}>{item}</li>)}</ul></div></div>
        <div className="detail-reflection"><span>WHAT I TOOK AWAY</span><p>{project.reflection}</p></div>
      </section>
      <nav className="detail-bottom"><Link href="/#work">← All projects</Link><Link href="/education">Education →</Link></nav>
      <footer className="footer"><Link href="/" className="logo">MI<span>.</span></Link><p>Michid-Erdene Chadraabal · Portfolio</p><Link href="/honors">Honors <span aria-hidden="true">↗</span></Link><span>© 2026</span></footer>
    </main>
  );
}
