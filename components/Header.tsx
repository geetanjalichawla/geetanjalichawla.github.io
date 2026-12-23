"use client";

import { useEffect, useState } from "react";
import { nav, profile } from "@/data/profile";
import { useMotion } from "./MotionProvider";

export function Header() {
  const { still, toggle } = useMotion();
  const [scrolled, setScrolled] = useState(false);

  // A dark backing appears once content slides under the header.
  useEffect(() => {
    const check = () => setScrolled(scrollY > 40);
    check();
    addEventListener("scroll", check, { passive: true });
    return () => removeEventListener("scroll", check);
  }, []);

  return (
    <header className={scrolled ? "top scrolled" : "top"}>
      <div className="in">
        <a className="me" href="#top">
          <img src="/photo.jpg" alt={profile.name} width={44} height={44} />
          <span>{profile.name}</span>
        </a>
        <nav aria-label="Main">
          {nav.map(([label, href]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
        <a className="chip" href={profile.resume} download>
          Download CV
        </a>
        <button className="chip" onClick={toggle}>
          {still ? "Play motion" : "Pause motion"}
        </button>
      </div>
    </header>
  );
}
