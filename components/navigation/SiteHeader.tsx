"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { Arrow, Logo } from "../Marks";
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const header = bar.current!;
    function update() {
      header.toggleAttribute("data-scrolled", window.scrollY > 24);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  function switchColors() {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.theme = dark ? "dark" : "light";
    } catch {}
  }
  function theme(event: React.MouseEvent<HTMLButtonElement>) {
    if (
      !document.startViewTransition ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      switchColors();
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2,
      y = rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y),
    );
    const root = document.documentElement;
    const dark = !root.classList.contains("dark");
    const transition = document.startViewTransition(switchColors);
    transition.ready
      .then(() => {
        // A rippling edge grows out of the theme switch.
        const frames = Array.from({ length: 18 }, (_, i) => {
          const t = i / 17;
          const points = Array.from({ length: 120 }, (_, n) => {
            const a = (n * Math.PI) / 60;
            const r =
              t *
              radius *
              1.04 *
              (1 +
                Math.sin(t * Math.PI) *
                  (0.055 * Math.sin(9 * a + 4 * t) +
                    0.033 * Math.cos(21 * a - 7 * t) +
                    0.02 * Math.sin(32 * a)));
            return x + r * Math.cos(a) + "px " + (y + r * Math.sin(a)) + "px";
          });
          return {
            clipPath: "polygon(" + points.join(",") + ")",
            filter:
              "brightness(" +
              (1 + (dark ? -0.34 : 0.37) * Math.sin(t * Math.PI)) +
              ")",
          };
        });
        root.animate(frames, {
          duration: 800,
          easing: "cubic-bezier(.36,.1,.2,1)",
          pseudoElement: "::view-transition-new(root)",
        });
      })
      .catch(() => {});
  }
  return (
    <header
      ref={bar}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <div className="wrap mast">
        <Link className="brand" href="/" onClick={() => setOpen(false)}>
          <Logo />
          Mitul Rishi
        </Link>
        <button
          className="menu"
          aria-label={open ? "Close menu" : "Menu"}
          ref={trigger}
          aria-expanded={open}
          aria-controls="sections"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
          <span aria-hidden="true">{open ? "×" : "☰"}</span>
        </button>
        <nav aria-label="Main" id="sections" data-open={open}>
          {["Work", "Experience", "About"].map((label) => (
            <Link
              key={label}
              href={"/#" + label.toLowerCase()}
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="utilities">
          <button
            className="theme"
            aria-label="Toggle color theme"
            title="Switch reading theme"
            onClick={theme}
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              aria-hidden="true"
              stroke="currentColor"
              strokeWidth="1.6"
              fill="none"
            >
              <circle cx="12" cy="12" r="9" />
              <path fill="currentColor" d="M12 3a9 9 0 0 1 0 18Z" />
            </svg>
          </button>
          <Link
            className="contact"
            href="/#contact"
            onClick={() => setOpen(false)}
          >
            Contact <Arrow />
          </Link>
        </div>
      </div>
    </header>
  );
}
