import { phoneHref, profile } from "@/data/profile";
import { CopyButton } from "./CopyButton";
import { Reveal } from "./Reveal";

export function Contact() {
  return (
    <footer id="contact">
      <div className="in">
        <Reveal as="h2">Let’s build something intelligent</Reveal>
        <div className="go">
          <a className="btn" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <CopyButton text={profile.email}>Copy email</CopyButton>
        </div>
        <div className="go">
          <a className="btn alt" href={phoneHref}>
            {profile.phone}
          </a>
          <CopyButton text={phoneHref.slice(4)}>Copy number</CopyButton>
        </div>
        <div className="go">
          <a className="btn" href={profile.resume} download>
            Download CV (PDF)
          </a>
        </div>
        <p className="links">
          {profile.links.map((link) => (
            <a key={link.label} href={link.href}>
              {link.label}
            </a>
          ))}
        </p>
      </div>
    </footer>
  );
}
