"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Arrow, Github } from "../Marks";
import { profile } from "@/content/atlas";
import { createScene } from "./renderer";
import { cursorWake } from "./cursorWake";
const scenes = [
  ["Orbit", "Copper light rakes across a ringed planet."],
  ["Earth", "Sea-green relief on an imagined world."],
  ["Systems", "Multiple streams converge into a signal."],
];
export function SignalField() {
  const [mode, select] = useState(0),
    [paused, pause] = useState(false);
  const ref = useRef<HTMLElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const current = useRef(0);
  useEffect(() => {
    if (!paused) return cursorWake();
  }, [paused]);
  useEffect(() => {
    if (
      current.current !== mode &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const canvasElement = canvas.current;
      canvasElement?.getAnimations().forEach((a) => a.cancel());
      if (canvasElement?.style.opacity === "1")
        canvasElement.animate(
          [
            { clipPath: "circle(0% at 75% 50%)" },
            { clipPath: "circle(110% at 75% 50%)" },
          ],
          { duration: 720, easing: "cubic-bezier(.2,.75,.18,1)" },
        );
    }
    current.current = mode;
  }, [mode]);
  useEffect(() => {
    const root = ref.current!,
      surface = canvas.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const abort = new AbortController(),
      opts = { signal: abort.signal };
    let renderer: ReturnType<typeof createScene>,
      visible = false,
      frame = 0,
      clock = 0,
      last = 0,
      level = 0,
      slow = 0;
    let x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      scroll = 0,
      width = 1,
      height = 1;
    function resize() {
      width = root.clientWidth;
      height = root.clientHeight;
      renderer?.resize(width, height, [2300000, 1350000, 830000][level]);
      updateScroll();
    }
    function updateScroll() {
      scroll = Math.min(
        1,
        Math.max(0, -root.getBoundingClientRect().top / height),
      );
      if (visible && !motion.matches && !paused)
        root.style.setProperty("--travel", String(scroll));
    }
    function reset() {
      surface.style.opacity = "0";
      renderer?.dispose();
      renderer = undefined;
    }
    function draw(now: number) {
      frame = 0;
      if (!visible || document.hidden || motion.matches || paused) return;
      const dt = last ? Math.min(100, now - last) : 16;
      last = now;
      clock += dt * 0.001;
      const catchup = 1 - Math.exp(-dt / 150);
      x += (tx - x) * catchup;
      y += (ty - y) * catchup;
      if (renderer) {
        if (dt > 35) slow++;
        else slow = Math.max(0, slow - 1);
        if (slow > 20) {
          slow = 0;
          if (level < 2) {
            level++;
            resize();
          } else reset();
        }
        if (renderer) {
          renderer.draw(clock, x, y, scroll, current.current);
          surface.style.opacity = "1";
        }
      } else {
        root.style.setProperty("--drift", String(x));
        root.style.setProperty("--rise", String(y));
      }
      if (renderer || Math.abs(x - tx) + Math.abs(ty - y) > 0.002)
        frame = requestAnimationFrame(draw);
    }
    function start() {
      if (!frame && visible && !document.hidden && !motion.matches && !paused)
        frame = requestAnimationFrame(draw);
    }
    function running() {
      if (!visible || document.hidden || motion.matches || paused) {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
        if (motion.matches || paused) {
          surface.style.opacity = "0";
          root.style.setProperty("--travel", "0");
        }
      } else start();
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) updateScroll();
      root.dataset.visible = String(visible);
      running();
    });
    io.observe(root);
    const ro = new ResizeObserver(resize);
    ro.observe(root);
    document.addEventListener("visibilitychange", running, opts);
    motion.addEventListener("change", running, opts);
    window.addEventListener("scroll", updateScroll, { ...opts, passive: true });
    root.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        tx = (e.clientX / width) * 2 - 1;
        ty = 1 - ((e.clientY - root.getBoundingClientRect().top) / height) * 2;
        start();
      },
      opts,
    );
    const anchor = root.querySelector<HTMLAnchorElement>(".descend")!;
    anchor.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse" || motion.matches || paused) return;
        const box = anchor.getBoundingClientRect();
        anchor.style.setProperty(
          "--mx",
          Math.min(6, (e.clientX - box.left - 24) * 0.17) + "px",
        );
        anchor.style.setProperty(
          "--my",
          (e.clientY - box.top - 24) * 0.17 + "px",
        );
      },
      opts,
    );
    anchor.addEventListener(
      "pointerleave",
      () => {
        anchor.style.removeProperty("--mx");
        anchor.style.removeProperty("--my");
      },
      opts,
    );
    root.addEventListener(
      "pointerleave",
      () => {
        tx = ty = 0;
        start();
      },
      opts,
    );
    surface.addEventListener("webglcontextlost", reset, opts);
    if (
      !motion.matches &&
      !paused &&
      matchMedia("(min-width: 950px) and (pointer: fine)").matches
    ) {
      fetch("/observatory.frag", opts)
        .then((r) => r.text())
        .then((code) => {
          if (abort.signal.aborted || motion.matches) return;
          renderer = createScene(surface, code);
          resize();
          start();
        })
        .catch(() => {
          if (!abort.signal.aborted) reset();
        });
    }
    return () => {
      abort.abort();
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      reset();
    };
  }, [paused]);
  return (
    <section
      className="arrival"
      ref={ref}
      data-paused={paused}
      aria-labelledby="name"
    >
      <div
        className="universe"
        role="img"
        aria-label={"Signal Atlas illustration. " + scenes[mode][1]}
      >
        <picture key={mode}>
          <source
            media="(min-aspect-ratio: 3/5) and (max-aspect-ratio: 107/100)"
            srcSet={"/sky" + mode + "-tablet.webp"}
          />
          <source
            media="(max-aspect-ratio: 107/100)"
            srcSet={"/sky" + mode + "-phone.webp"}
          />
          <Image
            loading="eager"
            fetchPriority="high"
            width={2160}
            height={1350}
            src={"/sky" + mode + ".webp"}
            alt=""
          />
        </picture>
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <div className="horizon wrap">
        <div className="signature">
          <h1 id="name">
            <span>Mitul</span> <em>Rishi</em>
          </h1>
          <p>
            Computer Science student at IIIT Kota exploring
            <br className="desktopBreak" /> AI/ML, reliable systems and space
            science.
          </p>
          <div className="social">
            <a href={profile.github}>
              <Github /> GitHub <Arrow />
            </a>
            <a href={profile.linkedin}>
              <b aria-hidden="true">in</b> LinkedIn <Arrow />
            </a>
          </div>
        </div>
        <div className="sill">
          <a className="descend mono" href="#work">
            <span>
              <Arrow down />
            </span>
            Explore work
          </a>
          <div className="dial">
            <button
              className="stop"
              aria-label={paused ? "Resume motion" : "Pause motion"}
              onClick={() => pause(!paused)}
            >
              <svg
                viewBox="0 0 18 18"
                width="18"
                height="18"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  d={paused ? "M5 2L16 9L5 16Z" : "M5 3h2v12H5zm6 0h2v12h-2z"}
                />
              </svg>
            </button>
            <div className="counter mono" aria-live="polite">
              <span>0{mode + 1}</span>
              <i /> {scenes[mode][0]}
            </div>
            {[-1, 1].map((dir) => (
              <button
                className="step"
                key={dir}
                aria-label={dir < 0 ? "Previous scene" : "Next scene"}
                onClick={() => select((v) => (v + dir + 3) % 3)}
              >
                <svg
                  width="21"
                  height="21"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  fill="none"
                  aria-hidden="true"
                  style={{ transform: dir < 0 ? "rotate(180deg)" : "" }}
                >
                  <path d="M3 12h18m-7-7 7 7-7 7" />
                </svg>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
