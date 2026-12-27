import Link from "next/link";
import "../cinematic.css";

type Project = {
  name: string;
  role: string;
  org?: string;
  description: string;
  tags: string[];
  liveUrl?: string;
};

const groups: { id: string; title: string; projects: Project[] }[] = [
  {
    id: "technology",
    title: "Technology",
    projects: [
      {
        name: "Gymnastics Competition Management System",
        role: "Founder",
        description:
          "An AI-powered judging system that uses camera-based motion tracking to analyze gymnasts’ movements and assist in performance scoring, with a tablet-based interface for judges to manage scores during live competitions.",
        tags: ["AI", "Computer Vision", "Motion Tracking", "TypeScript"],
        liveUrl: "https://rhymnast.pages.dev/",
      },
      {
        name: "Suprep",
        role: "Full-Stack Developer",
        org: "SAT Math platform · 250+ students",
        description:
          "For our generation, the daily commute is a silent thief—stealing hours of focus in crowded buses and standstill traffic, leaving students drained before they ever open a textbook. Suprep was born to reclaim that lost territory. We built a bridge between dead time and deep learning, turning every red light and bus stop into a stepping stone toward SAT Math mastery.",
        tags: ["React", "Node.js", "SAT Math"],
        liveUrl: "https://suuprep-app.vercel.app/",
      },
      {
        name: "MindMaze Academy",
        role: "Web Developer & UI/UX Designer",
        description:
          "Built and designed the web platform for MindMaze Academy, connecting digital learning programs with hands-on logical problem-solving. Focused on clean UI/UX and course discoverability so students and schools can easily explore courses and workshops online.",
        tags: ["Next.js", "React", "TypeScript", "UI/UX"],
        liveUrl: "https://mindmaze-rho.vercel.app/",
      },
      {
        name: "Sudartan",
        role: "Back-End Developer",
        org: "PineCone Academy · Internship",
        description:
          "A test-preparation site for Mongolia’s national university entrance exam. I supported back-end workflows, feature integration and team code reviews.",
        tags: ["Next.js", "React"],
        liveUrl: "https://sudartan.com/",
      },
    ],
  },
  {
    id: "leadership",
    title: "Leadership & experience",
    projects: [
      {
        name: "Rhythmic Gymnastics",
        role: "Selected Gymnast · Master of Sports",
        org: "Bayangol District Team · Bolor Gymnastics Club · Mongolian Gymnastics Federation",
        description:
          "Selected for the Bayangol District gymnastics team, earned the Master of Sports title, and won 30+ medals at national and international apparatus competitions.",
        tags: ["Athletics", "30+ medals"],
      },
      {
        name: "IT Club",
        role: "President · Embedded Systems Developer",
        org: "Shine Mongol Student Council",
        description:
          "Led the IT Club’s C++, Python and Arduino projects, and wrote Raspberry Pi scripts connecting software to hardware in a fully functional smart-lighting system.",
        tags: ["C++", "Python", "Arduino", "Raspberry Pi"],
      },
      {
        name: "IT & Cybersecurity Internship",
        role: "Intern",
        org: "Newcom LLC",
        description:
          "Worked under Newcom’s Chief Security Officer, troubleshooting networks and hardware and resolving daily technical and IT support requests for company staff.",
        tags: ["Cybersecurity", "Networking", "IT Support"],
      },
    ],
  },
  {
    id: "community",
    title: "Community & environment",
    projects: [
      {
        name: "Red Cross Club",
        role: "Project Manager",
        org: "Shine Mongol High School",
        description:
          "Managed a 3-day first-aid training, and led the “Magic Santa” gift drive and a district dzud relief campaign supporting winter-affected herder families.",
        tags: ["Volunteering", "First Aid", "Disaster Relief"],
      },
      {
        name: "UNCCD COP17 Regional Event",
        role: "Volunteer Interpreter & Liaison",
        description:
          "Provided live interpretation for international experts and facilitated discussions on desertification and sustainability.",
        tags: ["Interpretation", "Cultural Exchange", "Sustainability"],
      },
      {
        name: "Charity Movie Night",
        role: "Full-Stack Website Developer",
        org: "Shine Mongol School",
        description:
          "Built a booking website for a school charity movie night, raising 3 million MNT (about $850) to buy daily essentials for local children.",
        tags: ["Full-Stack", "Booking System", "Charity"],
        liveUrl: "https://movienight-booking.vercel.app/",
      },
    ],
  },
];

export default function ProjectsPage() {
  let count = 0;
  return (
    <main className="cn projects-page">
      <header className="cn-nav projects-nav">
        <Link href="/" className="cn-logo" aria-label="MI, home">
          MI<span>.</span>
        </Link>

        <nav aria-label="Main navigation">
          <Link href="/#about">About</Link>
          <Link href="/myprojects" aria-current="page">Projects</Link>
          <Link href="/education">Education</Link>
          <Link href="/honors">Honors</Link>
          <Link href="/#contact">Contact</Link>
        </nav>
      </header>

      <div className="pj-wrap">
        <section className="pj-hero">
          <p className="pj-eyebrow">Portfolio · 2026</p>
          <h1>My <em>projects</em></h1>
          <p className="pj-lead">
            Ten projects and experiences across technology, gymnastics,
            and community work.
          </p>
          <nav className="pj-jump" aria-label="Project categories">
            {groups.map((group) => (
              <a key={group.id} href={`#${group.id}`}>
                {group.title} <span>{group.projects.length}</span>
              </a>
            ))}
          </nav>
        </section>

        {groups.map((group) => (
          <section className="pj-group" id={group.id} key={group.id}>
            <h2>{group.title}</h2>
            <div className="pj-grid">
              {group.projects.map((project) => (
                <article className="pj-card" key={project.name}>
                  <div className="pj-top">
                    <span className="pj-number">
                      {String(++count).padStart(2, "0")}
                    </span>
                    <span className="pj-role">{project.role}</span>
                  </div>
                  <h3>{project.name}</h3>
                  {project.org && <p className="pj-org">{project.org}</p>}
                  <p className="pj-description">{project.description}</p>
                  <ul className="pj-tags">
                    {project.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                  {project.liveUrl && (
                    <a
                      className="pj-live"
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Visit website <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </article>
              ))}
            </div>
          </section>
        ))}

        <footer className="pj-footer">
          <Link href="/">← Back to home</Link>
          <span>© 2026 Michid-Erdene Chadraabal</span>
        </footer>
      </div>
    </main>
  );
}
