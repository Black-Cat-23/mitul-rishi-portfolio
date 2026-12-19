import type { Study } from "@/content/studies";
import { Arrow } from "./Marks";

export function ProjectLinks({ study }: { study: Study }) {
  if (!study.repo) return null;
  const links = [
    ["Video demo", "video" in study ? study.video : ""],
    ["Live app", study.live],
    ["GitHub", study.repo],
  ];
  return (
    <div
      className="links"
      role="group"
      aria-label={study.name + " project links"}
    >
      {links.map(
        ([label, href]) =>
          href && (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={
                label + " for " + study.name + " (opens in a new tab)"
              }
            >
              {label} <Arrow />
            </a>
          ),
      )}
    </div>
  );
}
