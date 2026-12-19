"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Certificate, ContactControl } from "./Controls";
import s from "./story.module.css";

export function Observer() {
  return (
    <section id="about" className={s.about}>
      <div className={s.frame}>
        <div>
          <h2>
            About <em>me</em>
          </h2>
          <div className={s.portrait}>
            <Image
              src="/story/mitul.webp"
              alt="Mitul Rishi"
              width={800}
              height={800}
            />
            <svg aria-hidden="true" fill="none">
              <rect width="100%" height="100%" rx="22" pathLength="100" />
            </svg>
          </div>
          <p>
            I enjoy building software that brings ideas to life, combining
            thoughtful interfaces with reliable engineering. For me, development
            goes beyond writing code. It’s about understanding problems,
            exploring possibilities, and creating experiences that make a
            meaningful difference.
          </p>
          <p>
            My journey has been driven by curiosity about how things work
            beneath the surface. From developing full-stack applications and
            experimenting with new technologies to contributing to open-source
            projects, I enjoy exploring different parts of the stack and
            learning through building.
          </p>
          <p>
            Whether I’m solving complex problems, refining a user experience, or
            working on the systems behind an application, I strive to create
            software that feels intuitive, works reliably, and makes a genuine
            impact.
          </p>
        </div>
      </div>
    </section>
  );
}

const clubs = [
  {
    name: "GeeksforGeeks",
    chapter: "Campus Body, IIIT Kota",
    role: "Technical Community Head",
    date: "Oct 2025",
    id: "gfg",
    detail:
      "I led nine events for 1,200+ students and mentored 25+ juniors. Our active developer community grew by 35%.",
  },
  {
    name: "Team Green",
    chapter: "Campus Chapter, IIIT Kota",
    role: "Event Management Head",
    date: "Sep 2025",
    id: "green",
    detail:
      "I coordinated 11 initiatives for 1,000+ students and 50+ faculty members. Sponsorships and outreach helped grow club engagement by 42%.",
  },
  {
    name: "ARC Robotics",
    chapter: "IIIT Kota",
    role: "AI & ML Lead",
    date: "Aug 2025 – Sep 2026",
    id: "robotics",
    detail:
      "I led a team of four in building an autonomous robot that could navigate a maze. We competed at the IIT Bombay Techfest zonals.",
  },
];

const events = [
  ["Jun–Jul 2026", "GeoAI Intern", "Suhora Technologies · Noida", "suhora"],
  ...clubs.map(({ date, role, name, id }) => [
    date,
    role,
    name + " · IIIT Kota",
    id,
  ]),
  [
    "Jan 2025",
    "Reliance Foundation Scholar",
    "Undergraduate merit scholarship",
    "scholar",
  ],
  [
    "Aug 2024",
    "IIIT Kota",
    "B.Tech in Computer Science and Engineering · Expected May 2028",
    "kota",
  ],
  [
    "May 2024",
    "Class XII · 93.4%",
    "CBSE · Dayawati Modi Public School, Modinagar",
    "senior",
  ],
  [
    "Jul 2022",
    "Class X · 96.2%",
    "CBSE · Dayawati Modi Public School, Modinagar",
    "school",
  ],
];
export function Trajectory() {
  const list = useRef<HTMLOListElement>(null);
  const ribbon = useRef<SVGSVGElement>(null);
  const [selected, select] = useState(0);
  const links = [
    ["suhora", "2026"],
    ["gfg", "2025"],
    ["kota", "2024"],
    ["school", "2022"],
  ];
  useEffect(() => {
    const root = list.current!,
      items = Array.from(root.querySelectorAll("article"));
    const svg = ribbon.current!,
      line = svg.querySelector("path")!,
      head = svg.querySelector("circle")!,
      mask = svg.querySelector("rect")!;
    let frame = 0,
      points: number[] = [],
      amplitude = 0;
    function draw() {
      frame = 0;
      const y = Math.max(
        0,
        Math.min(
          root.offsetHeight,
          innerHeight * 0.48 - root.getBoundingClientRect().top,
        ),
      );
      const i = Math.max(
        0,
        points.findLastIndex((p) => p <= y),
      );
      const phase = Math.min(
        1,
        Math.max(0, (y - points[i]) / ((points[i + 1] ?? y + 1) - points[i])),
      );
      const x =
        40 +
        amplitude *
          (i % 2 === 0 ? -1 : 1) *
          Math.cos(Math.PI * (i === points.length - 1 ? 0 : phase));
      mask.setAttribute("height", String(y));
      head.setAttribute("cx", String(x));
      head.setAttribute("cy", String(y));
      const active = i + (phase > 0.5 ? 1 : 0);
      items.forEach((el, n) =>
        el.toggleAttribute("data-current", active === n),
      );
      select(linksIndex(active));
    }
    function linksIndex(active: number) {
      return active >= 7 ? 3 : active >= 5 ? 2 : active >= 1 ? 1 : 0;
    }
    function update() {
      if (points.length && !frame) frame = requestAnimationFrame(draw);
    }
    function layout() {
      points = items.map((el) => el.offsetTop + el.offsetHeight / 2);
      amplitude = innerWidth < 720 ? 11 : 25;
      svg.setAttribute("viewBox", "0 0 80 " + root.offsetHeight);
      let d = "M" + (40 - amplitude) + " 0V" + points[0];
      for (let i = 1; i < points.length; i++) {
        const dy = points[i] - points[i - 1],
          dx = 2 * amplitude * (i % 2 ? 1 : -1);
        d +=
          " c0 " + dy * 0.42 + " " + dx + " " + dy * 0.58 + " " + dx + " " + dy;
      }
      line.setAttribute("d", d + "V" + root.offsetHeight);
      update();
    }
    const resize = new ResizeObserver(layout);
    resize.observe(root);
    const visible = new IntersectionObserver(([e]) => {
      window.removeEventListener("scroll", update);
      if (e.isIntersecting) {
        window.addEventListener("scroll", update, { passive: true });
        update();
      }
    });
    visible.observe(root);
    return () => {
      resize.disconnect();
      visible.disconnect();
      window.removeEventListener("scroll", update);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <section id="trajectory" className={s.path}>
      <div className={s.frame}>
        <div className={s.index}>
          <h2>
            My <em>journey</em>
          </h2>
          <div>
            {links.map(([id, label], i) => (
              <a
                href={"#" + id}
                key={id}
                aria-current={i === selected ? "step" : undefined}
              >
                {label}
              </a>
            ))}
          </div>
        </div>
        <div className={s.record}>
          <ol ref={list}>
            {events.map(([date, title, description, id]) => (
              <li key={title}>
                <article id={id}>
                  <span>{date}</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              </li>
            ))}
            <li aria-hidden="true" className={s.ribbon}>
              <svg
                ref={ribbon}
                preserveAspectRatio="none"
                width="80"
                height="100%"
                fill="none"
              >
                <defs>
                  <path id="route" />
                  <clipPath id="cut">
                    <rect width="80" />
                  </clipPath>
                </defs>
                <use href="#route" stroke="var(--line)" strokeWidth="2" />
                <use
                  href="#route"
                  stroke="var(--orange)"
                  strokeWidth="3"
                  clipPath="url(#cut)"
                />
                <circle
                  fill="var(--orange)"
                  stroke="var(--paper)"
                  strokeWidth="4"
                  r="10"
                />
              </svg>
            </li>
          </ol>
        </div>
      </div>
      <div className={s.clubs} id="clubs">
        <h3>
          Campus <em>leadership</em>
        </h3>
        <ul>
          {clubs.map(({ name, chapter, role, detail, id }, index) => (
            <li key={id}>
              <svg viewBox="-54 -54 108 108" fill="none" aria-hidden="true">
                {Array.from({ length: 12 }, (_, i) => (
                  <g
                    key={i}
                    transform={`rotate(${i * (index === 1 ? 30 : 15)})`}
                  >
                    {index === 2 ? (
                      <rect
                        x="-34"
                        y="-34"
                        width="68"
                        height="68"
                        rx="7"
                        transform={`scale(${1 - i * 0.066})`}
                      />
                    ) : (
                      <ellipse
                        cy={index ? -24 : 0}
                        rx={index ? 11 : 19}
                        ry={index ? 24 : 48}
                      />
                    )}
                  </g>
                ))}
                <circle r="5" fill="currentColor" stroke="none" />
              </svg>
              <h4>{name}</h4>
              <span>{chapter}</span>
              <strong>{role}</strong>
              <p>{detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const results = [
  [
    "Sep–Oct 2026",
    "Amazon ML Challenge",
    "AIR 563 among 32,000+ teams · Top 1.76%",
    "The challenge drew 90,000+ applicants nationwide.",
    "challenge",
  ],
  [
    "Jul 2026",
    "Amazon ML Summer School",
    "Top 2.2% · 3,000 selected from 1,34,000+ applicants nationwide",
    "Studied deep learning, probabilistic models and reinforcement learning with Amazon scientists.",
  ],
  [
    "Mar 2026",
    "India Innovates",
    "Grand finale qualifier · Top 5,000 of 12,600,000+ participants (top 0.04%)",
    "With Team Xcalibur, I presented AURORA, our geospatial AI project for flood mapping, to the Chief Minister of Delhi and a national panel of judges.",
    "finalist",
  ],
  [
    "Sep 2025",
    "International Astronomy & Astrophysics Competition",
    "Silver Honor · Top 8% of 12,300+ participants worldwide",
    "My result made headlines in four national media outlets.",
    "iaac",
  ],
  [
    "Oct 2025",
    "Void Hacks 7.0",
    "First runner-up · 2nd among 360+ teams nationwide",
    "Covered by three national publications.",
  ],
  [
    "Nov 2025",
    "Techfest IIT Bombay",
    "2nd place · Meshmerize, Bhopal Zonals",
    "Our ARC Robotics team was featured in three national news outlets.",
  ],
  [
    "Feb 2026",
    "Jaipur Cybrathon 2025",
    "5th among 1,500+ teams",
    "Featured in three national news outlets.",
  ],
  ["Hackathons", "National-level hackathons", "13× Grand Finalist", ""],
  [
    "Oct 2024",
    "Vigilance Awareness Quiz",
    "1st among 1,000+ students on campus",
    "Organised by the Central Bank of India.",
  ],
  [
    "UG batch 2024",
    "Reliance Foundation Scholar",
    "₹2,00,000 merit scholarship",
    "One of 5,000 scholars selected from 1,50,000+ applicants nationwide.",
  ],
  [
    "2026",
    "INTRA IIIT KHEL",
    "1st in football, 2nd in chess and badminton",
    "",
  ],
];

export function Achievements() {
  return (
    <section id="achievements" className={s.honours}>
      <div className={s.frame}>
        <h2 className={s.headline}>
          What I <em>achieved</em>
        </h2>
        <ul>
          {results.map(([date, name, result, detail, id]) => (
            <li key={name} id={id}>
              <span>{date}</span>
              <h3>{name}</h3>
              <div>
                <strong>{result}</strong>
                {detail && <p>{detail}</p>}
                {id === "iaac" && <Certificate />}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
const groups = [
  [
    "Languages",
    "Python",
    "Java",
    "C",
    "C++",
    "JavaScript",
    "TypeScript",
    "SQL",
  ],
  [
    "Frontend",
    "React",
    "Next.js",
    "Tailwind CSS",
    "HTML",
    "CSS",
    "Deck.gl",
    "MapLibre",
  ],
  [
    "Backend",
    "Spring Boot",
    "FastAPI",
    "REST APIs",
    "PostgreSQL",
    "PostGIS",
    "MongoDB",
  ],
  [
    "AI & data",
    "PyTorch",
    "NumPy",
    "GeoPandas",
    "GDAL",
    "SHAP",
    "QGIS",
    "SynxFlow",
  ],
  ["DevOps", "Docker", "Linux", "Git", "GitHub", "Google Cloud"],
];
const marks: Record<string, string> = {
  "C++": "cplusplus",
  "Next.js": "nextjs",
  "Tailwind CSS": "tailwindcss",
  HTML: "html5",
  CSS: "css3",
  "Spring Boot": "spring",
  "Google Cloud": "googlecloud",
};
const symbols: Record<string, string> = {
  SQL: "M5 7a11 4 0 1 0 22 0a11 4 0 1 0-22 0v17a11 4 0 0 0 22 0V7M5 15a11 4 0 0 0 22 0",
  "Deck.gl": "M2 10l14-7 14 7-14 7zM2 16l14 7 14-7M2 22l14 7 14-7",
  MapLibre: "M3 8l8-4 10 4 8-4v20l-8 4-10-4-8 4zM11 4v20M21 8v20",
  "REST APIs": "M10 8l-8 8 8 8M22 8l8 8-8 8M19 4l-6 24",
  PostGIS:
    "M16 29Q5 17 5 12a11 11 0 0 1 22 0Q27 17 16 29ZM12 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0",
  GeoPandas:
    "M3 16a13 13 0 1 0 26 0a13 13 0 1 0-26 0h26M16 3c-8 4-8 22 0 26 8-4 8-22 0-26Z",
  GDAL: "M2 25L12 6l7 12 5-7 6 14ZM8 14l5 2 3-3",
  SHAP: "M16 3v26M4 7h9M19 13h10M7 19h6M19 25h6",
  QGIS: "M27 16a11 11 0 1 1-22 0a11 11 0 1 1 22 0ZM16 16l13 13",
  SynxFlow: "M2 9q7-8 14 0t14 0M2 17q7-8 14 0t14 0M2 25q7-8 14 0t14 0",
};
export function Architecture() {
  const [current, choose] = useState(0);
  return (
    <section id="architecture" className={s.tech}>
      <div className={s.frame}>
        <h2>
          Tech <em>stack</em>
        </h2>
        <div
          className={s.filters}
          role="group"
          aria-label="Filter technologies"
        >
          {["All", ...groups.map((g) => g[0])].map((name, i) => (
            <button
              key={name}
              aria-pressed={current === i}
              onClick={() => choose(i)}
            >
              {name}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          {groups.map(([title, ...tools], i) =>
            current && current !== i + 1 ? null : (
              <div className={s.group} key={title}>
                <h3>{title}</h3>
                <ul>
                  {tools.map((name) => (
                    <li
                      key={name}
                      onPointerDown={(e) => {
                        if (
                          e.pointerType !== "mouse" &&
                          !matchMedia("(prefers-reduced-motion: reduce)")
                            .matches
                        )
                          e.currentTarget.firstElementChild?.animate(
                            [
                              { transform: "rotate(-15deg)" },
                              { transform: "rotate(14deg)" },
                              { transform: "none" },
                            ],
                            340,
                          );
                      }}
                    >
                      {symbols[name] ? (
                        <b aria-hidden="true">
                          <svg
                            viewBox="0 0 32 32"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d={symbols[name]} />
                          </svg>
                        </b>
                      ) : (
                        <Image
                          width={36}
                          height={36}
                          alt=""
                          src={
                            "/tech/" +
                            (marks[name] || name.toLowerCase()) +
                            "-original.svg"
                          }
                        />
                      )}
                      {name}
                    </li>
                  ))}
                </ul>
              </div>
            ),
          )}
        </div>
      </div>
    </section>
  );
}
export function Horizon() {
  return (
    <section className={s.horizon} aria-label="A quote I live by">
      <blockquote>
        “It’s always the <em>curious ones</em> that end up changing the world.”
      </blockquote>
    </section>
  );
}

export function PageMotion() {
  const edge = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = edge.current!,
      work = document.getElementById("work")!;
    let timeout = 0;
    function scroll() {
      const enabled =
        work.getBoundingClientRect().top < innerHeight * 0.93 &&
        scrollY + innerHeight < document.documentElement.scrollHeight - 8;
      el.toggleAttribute("data-on", enabled);
      clearTimeout(timeout);
      timeout = window.setTimeout(() => el.removeAttribute("data-on"), 330);
    }
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  return (
    <>
      <ContactControl />
      <div ref={edge} className={s.edge} aria-hidden="true" />
    </>
  );
}
