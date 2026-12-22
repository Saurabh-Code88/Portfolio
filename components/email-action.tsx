"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import {
  emailActionsCopy as copy,
  gmailComposeUrl,
  professionalEmail,
  profile,
} from "@/content/profile";

/** Progressive enhancement: the original mailto still works without JavaScript/popovers. */
export function EmailAction({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const id = useId();
  const trigger = useRef<HTMLAnchorElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const address = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const close = () => {
    panel.current?.hidePopover();
    trigger.current?.focus();
  };
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(professionalEmail);
      setMessage(copy.copied);
    } catch {
      address.current?.focus();
      address.current?.select();
      setMessage(copy.select);
    }
  };
  return (
    <>
      <a
        ref={trigger}
        href={profile.links.email}
        className={className}
        aria-haspopup="dialog"
        aria-controls={id}
        aria-expanded={open}
        onClick={(event) => {
          if (
            event.button !== 0 ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.altKey ||
            !panel.current?.showPopover
          )
            return;
          event.preventDefault();
          setMessage("");
          panel.current.showPopover();
          address.current?.focus();
          address.current?.select();
        }}
      >
        {children}
      </a>
      <div
        ref={panel}
        id={id}
        popover="auto"
        role="dialog"
        aria-labelledby={`${id}-title`}
        className="email-options"
        onToggle={(event) =>
          setOpen(event.currentTarget.matches(":popover-open"))
        }
        onKeyDown={(event) => {
          event.stopPropagation();
          if (event.key === "Escape") {
            event.preventDefault();
            close();
          }
        }}
      >
        <strong id={`${id}-title`}>{copy.title}</strong>
        <input
          ref={address}
          type="text"
          readOnly
          value={professionalEmail}
          aria-label={copy.address}
          onClick={(event) => event.currentTarget.select()}
        />
        <a href={profile.links.email} onClick={close}>
          {copy.mail}
        </a>
        <a
          href={gmailComposeUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={close}
        >
          {copy.gmail}
        </a>
        <button type="button" onClick={copyEmail}>
          {copy.copy}
        </button>
        <p role="status" aria-live="polite">
          {message}
        </p>
        <button type="button" onClick={close}>
          {copy.close}
        </button>
      </div>
    </>
  );
}
