"use client";

import { Menu, Moon, Sun, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SoundSwitch } from "./sound-switch";
import { useTheme } from "./theme-provider";

const sections = ["Writing", "Research", "Experience", "Projects", "About"];

export function NavBar() {
  const { toggle } = useTheme();
  const pathname = usePathname();
  const Destination = pathname === "/" ? "a" : Link;
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const mast = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    function dismiss(event: Event) {
      if (!mast.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", onEscape);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("keydown", onEscape);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);
  return (
    <header ref={mast} className="mast shell print:hidden">
      <Destination
        href={pathname === "/" ? "#top" : "/#top"}
        className="brand"
        onClick={() => setOpen(false)}
      >
        <svg width="36" height="32" viewBox="0 0 36 32" aria-hidden="true">
          <path fill="#ff652b" d="M2 3h5l7 5h8l7-5h5v22h-4v4H6v-4H2z" />
          <path fill="#22201e" d="M9 14h4v6H9zm14 0h4v6h-4zm-7 6h4v3h-4z" />
        </svg>
        paraz.in
      </Destination>
      <div className="controls">
        <SoundSwitch />
        <button
          type="button"
          className="lamp"
          onClick={toggle}
          aria-label="Toggle day and night"
          title="Toggle day and night"
        >
          <Moon size={19} className="day" />
          <Sun size={20} className="night" />
        </button>
        <button
          type="button"
          ref={trigger}
          aria-label="Menu"
          className="mobile-menu"
          aria-expanded={open}
          aria-controls="navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <nav aria-label="Main" id="navigation" data-open={open}>
        {sections.map((section) => (
          <Destination
            key={section}
            onClick={() => setOpen(false)}
            href={
              section === "Writing" && pathname !== "/"
                ? "/posts"
                : `${pathname === "/" ? "" : "/"}#${section.toLowerCase()}`
            }
            aria-current={
              pathname.startsWith("/posts") && section === "Writing"
                ? "page"
                : undefined
            }
          >
            {section}
          </Destination>
        ))}
      </nav>
    </header>
  );
}
