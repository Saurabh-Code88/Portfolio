"use client";
/* eslint-disable @next/next/no-img-element -- Local decorative brand SVG. */
import { socialIcons } from "@/content/technologies";
import {
  profile,
  profileContactLinks,
  profileResume,
  professionalEmail,
  contactFinaleCopy,
} from "@/content/profile";
import { EmailAction } from "@/components/email-action";
import { siteCopy } from "@/content/site";
import { expeditionCopy } from "@/content/expedition";
import Link from "next/link";
import { homeCommand } from "@/content/home-command";

const contactIcons = { ...socialIcons, Email: "gmail" };

export function ContactSection() {
  return (
    <section
      className="content-section contact-section"
      id="contact"
      aria-labelledby="contact-heading"
    >
      <div className="section-heading">
        <div>
          <p className="section-kicker">{profile.location}</p>
          <h2 id="contact-heading">{siteCopy.contactHeading}</h2>
        </div>
        <p>
          <span className="portfolio-original">{siteCopy.contactPrompt}</span>
          <span className="chapter-only">{contactFinaleCopy.invitation}</span>
        </p>
      </div>
      <p className="chapter-only contact-availability">
        {homeCommand.availability}
      </p>
      <div className="chapter-only contact-primary">
        <EmailAction className="contact-primary-action">
          <img
            src="/icons/technology/gmail.svg"
            width={24}
            height={24}
            alt=""
            aria-hidden="true"
          />
          {contactFinaleCopy.email} <span aria-hidden="true">&#8599;</span>
        </EmailAction>
        <a className="contact-address" href={profile.links.email}>
          {professionalEmail}
        </a>
      </div>
      <nav aria-label={siteCopy.contactHeading} className="contact-links">
        {profileContactLinks.map((link) => {
          const contents = (
            <>
              {contactIcons[link.label as keyof typeof contactIcons] && (
                <img
                  className="chapter-only social-icon"
                  src={`/icons/technology/${contactIcons[link.label as keyof typeof contactIcons]}.svg`}
                  width={22}
                  height={22}
                  alt=""
                  aria-hidden="true"
                />
              )}
              {link.label}
              {!link.download && <span aria-hidden="true"> ↗</span>}
            </>
          );
          return link.label === "Email" ? (
            <EmailAction key={link.label} className="contact-link--email">
              {contents}
            </EmailAction>
          ) : (
            <a
              key={link.label}
              href={link.href}
              {...(link.download
                ? { download: profileResume.filename }
                : { target: "_blank", rel: "noreferrer" })}
            >
              {contents}
            </a>
          );
        })}
      </nav>
      <button
        type="button"
        className="chapter-only chapter-button contact-return-action"
        onClick={() =>
          window.dispatchEvent(new Event("portfolio:return-station"))
        }
      >
        {expeditionCopy.return} <span aria-hidden="true">↗</span>
      </button>
      <Link
        className="chapter-only journey-reading-link"
        href="/reading#contact"
      >
        {expeditionCopy.readChapter}
      </Link>
    </section>
  );
}
