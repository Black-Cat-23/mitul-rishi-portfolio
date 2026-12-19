"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { profile } from "@/content/atlas";
import { Arrow } from "../Marks";
import s from "./story.module.css";

export function Certificate() {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <a
        href="/story/iaac.webp"
        className={s.award}
        aria-haspopup="dialog"
        onClick={(event) => {
          if (
            event.ctrlKey ||
            event.metaKey ||
            event.altKey ||
            event.shiftKey ||
            !ref.current?.showModal
          )
            return;
          event.preventDefault();
          ref.current.showModal();
        }}
      >
        View certificate <Arrow />
      </a>
      <dialog
        ref={ref}
        aria-label="IAAC Silver Honour certificate"
        className={s.proof}
        onClick={(e) => {
          if (e.target === ref.current) ref.current?.close();
        }}
      >
        <form method="dialog">
          <a href="/story/iaac.webp" target="_blank" rel="noopener">
            Open full size <Arrow />
          </a>
          <button>
            Close <span aria-hidden="true">×</span>
          </button>
        </form>
        <Image
          src="/story/iaac.webp"
          unoptimized
          width={1160}
          height={1640}
          alt="Mitul Rishi, Silver Honour, International Astronomy and Astrophysics Competition, 22 September 2025. Final round score 16 points, top 8%."
        />
      </dialog>
    </>
  );
}

// The existing footer is shared by case studies. Enhance its email only while home is mounted.
export function ContactControl() {
  const [target, setTarget] = useState<Element | null>(null);
  const [message, feedback] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    const mail = document.querySelector<HTMLAnchorElement>("#contact .mail");
    if (!mail) return;
    setTarget(mail.parentElement);
    const icon = mail.querySelector("svg");
    const fineMotion = matchMedia(
      "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    function move(event: PointerEvent) {
      if (!icon || event.pointerType !== "mouse" || !fineMotion.matches) return;
      const b = icon.parentElement!.getBoundingClientRect();
      icon.style.transform = `translate(${((event.clientX - b.right + b.width / 2) * 10) / b.width}px,${((event.clientY - b.top - b.height / 2) * 8) / b.height}px)`;
    }
    function reset() {
      icon?.style.removeProperty("transform");
    }
    fineMotion.addEventListener("change", reset);
    mail.addEventListener("pointermove", move);
    mail.addEventListener("pointerleave", reset);
    return () => {
      clearTimeout(timer.current);
      fineMotion.removeEventListener("change", reset);
      mail.removeEventListener("pointermove", move);
      mail.removeEventListener("pointerleave", reset);
      reset();
    };
  }, []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      feedback("Email copied");
    } catch {
      const mail = target?.querySelector(".mail");
      if (mail) {
        const range = document.createRange();
        range.selectNodeContents(mail);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      feedback("Selected. Use Copy.");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => feedback(""), 2800);
  }
  return target
    ? createPortal(
        <div className={s.copy}>
          <button onClick={copy}>
            <svg
              aria-hidden="true"
              width="17"
              height="17"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <rect x="7" y="7" width="10" height="11" rx="2" />
              <path d="M4 13H3V2h10v2" />
            </svg>
            Copy email
          </button>
          <span>
            <span role="status">{message}</span>
            {!message && "Kota, Rajasthan, India"}
          </span>
        </div>,
        target,
      )
    : null;
}
