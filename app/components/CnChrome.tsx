import Link from "next/link";

export function CnHeader() {
  return (
    <header className="cn-nav">
      <Link href="/" className="cn-logo" aria-label="MI, home">MI<span>.</span></Link>
      <nav aria-label="Main navigation">
        <Link href="/#about">About</Link>
        <Link href="/myprojects">Projects</Link>
        <Link href="/education">Education</Link>
        <Link href="/honors">Honors</Link>
        <Link href="/#contact">Contact</Link>
      </nav>
    </header>
  );
}

type Pg = { href: string; label: string };
export function CnFooter({ prev, next }: { prev: Pg; next: Pg }) {
  return (
    <footer className="cn-footer">
      <div className="cn-pager">
        <Link href={prev.href}><small>Previous</small><span>← {prev.label}</span></Link>
        <Link href={next.href} className="r"><small>Next</small><span>{next.label} →</span></Link>
      </div>
      <div className="cn-footbar">
        <span>© 2026 Michid-Erdene Chadraabal</span>
        <a href="mailto:chmichiderdene@gmail.com">chmichiderdene@gmail.com</a>
      </div>
    </footer>
  );
}
