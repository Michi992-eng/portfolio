import Link from "next/link";

export default function SiteHeader() {
  return (
    <header className="navbar">
      <Link href="/" className="logo" aria-label="MI, home">MI<span>.</span></Link>
      <nav className="nav-links" aria-label="Main navigation">
        <Link href="/#about">About</Link>
        <Link href="/#work">Projects</Link>
        <Link href="/#experience">Experience</Link>
        <Link href="/education">Education</Link>
        <Link href="/honors">Honors</Link>
      </nav>
      <a href="mailto:chmichiderdene@gmail.com" className="nav-button">Say hello <span aria-hidden="true">↗</span></a>
    </header>
  );
}
