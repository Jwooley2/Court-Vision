"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import SoundToggle from "./SoundToggle";

const links = [
  ["/players", "Players"],
  ["/rankings", "Rankings"],
  ["/starting-five", "Starting Five"],
  ["/compare", "Compare"],
] as const;

export default function Header() {
  const pathname = usePathname();
  return <SiteNavigation key={pathname} pathname={pathname} />;
}

export function SiteNavigation({ pathname, linkBase = "" }: { pathname: string; linkBase?: string }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const landing = pathname === "/";
  return (
    <header className={landing ? "site-header cv-home-header" : "site-header"} onKeyDown={(event) => {
      if (event.key === "Escape" && open && toggle.current?.getClientRects().length) {
        event.preventDefault();
        setOpen(false);
        toggle.current.focus();
      }
    }}>
      <Link href={linkBase + "/"} className="site-logo" onClick={() => setOpen(false)}>
        {landing && <Image src="/icon.svg" alt="" width={38} height={38} unoptimized /> }
        {landing ? <span>COURT VISION</span> : "Court Vision"}
      </Link>

      <button className="site-menu-toggle" type="button" ref={toggle}
        aria-controls="site-navigation" aria-expanded={open}
        onClick={() => setOpen(!open)}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d={open ? "M6 6l12 12M18 6L6 18" : "M4 6h16M4 12h16M4 18h16"} />
        </svg>
        Menu
      </button>

      <nav id="site-navigation" className="site-nav" aria-label="Main navigation" data-open={open}>
        {links.map(([href, label]) => {
          const current = pathname === href;
          const active = current || pathname.startsWith(href + "/");
          return <Link key={href} href={linkBase + href} aria-current={current ? "page" : undefined}
            data-active={active} onClick={() => setOpen(false)}>{label}</Link>;
        })}
      </nav>
      <SoundToggle />
    </header>
  );
}
