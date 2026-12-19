"use client";
import Image from "next/image";
import { useState } from "react";
import { MapPlate } from "./Plates";

export function Transit() {
  const [position, move] = useState(50);
  const separation = Math.abs(position - 50);
  const depth = 1 - Math.min(1, Math.max(0, (separation - 25) / 9));
  return (
    <figure className="photometry">
      <div className="starField">
        <div className="star" />
        <div className="occult" style={{ left: position + "%" }} />
      </div>
      <div className="measure">
        <figcaption className="mono">Stellar flux · Illustration</figcaption>
        <div className="readout">
          <svg
            viewBox="0 0 500 70"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
          >
            <path
              stroke="#ffffff50"
              strokeDasharray="3 5"
              d="M0 12H500M0 58H500"
            />
            <path
              stroke="#ffbb80"
              strokeWidth="2"
              d="M0 12H80L125 58H375L420 12H500"
            />
          </svg>
          <i
            style={{
              left: position + "%",
              top: ((12 + depth * 46) / 70) * 100 + "%",
            }}
          />
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={position}
          aria-label="Move planet across the star"
          aria-valuetext={
            depth === 0
              ? "Clear of the star"
              : depth === 1
                ? "In transit"
                : "Partial transit"
          }
          onChange={(e) => move(+e.target.value)}
        />
        <div>
          <span>Drag to trace the transit</span>
          <b>
            {depth === 0
              ? "Clear"
              : depth === 1
                ? "In transit"
                : "Partial transit"}
          </b>
        </div>
      </div>
    </figure>
  );
}

export function Race() {
  const [fail, inject] = useState(false);
  return (
    <figure className="circuit" data-fault={fail}>
      <figcaption className="mono">Payment simulation · Same key</figcaption>
      <svg viewBox="0 0 600 280" aria-hidden="true" fill="none">
        <g stroke="currentColor" opacity=".22">
          <path d="M45 40V246M300 40V246M555 40V246" strokeDasharray="4 6" />
        </g>
        {Array.from({ length: 27 }, (_, i) => {
          const offset = i - 13;
          return (
            <g key={i} strokeWidth="1.15">
              <path
                d={`M45 ${82 + offset * 2} C165 ${82 + offset * 2} 163 ${140 + offset} 300 ${140 + offset} S433 ${140 + offset * 3} 555 ${140 + offset * 3}`}
                stroke="#de5228"
              />
              <path
                d={`M45 ${202 + offset * 2} C177 ${202 + offset * 2} 172 ${140 + offset} 300 ${140 + offset}`}
                stroke="#284139"
              />
            </g>
          );
        })}
        <g fill="#141c19">
          {[
            [45, 82],
            [45, 202],
            [300, 140],
            [555, 140],
          ].map(([x, y]) => (
            <circle
              key={x + y}
              cx={x}
              cy={y}
              r="10"
              stroke="#f5f2e9"
              strokeWidth="4"
            />
          ))}
        </g>
        <g fill="currentColor" fontSize="20">
          <text x="10" y="32">
            Request
          </text>
          <text x="10" y="264">
            {fail ? "Retry" : "Duplicate"}
          </text>
          <text x="300" y="100" textAnchor="middle">
            One key
          </text>
          <text x="590" y="213" textAnchor="end">
            Committed
          </text>
        </g>
        <g className="packet" key={String(fail)}>
          <path
            stroke="#fc8139"
            strokeWidth="6"
            d="M45 82 C165 82 163 140 300 140 H555"
          />
          {fail && (
            <path
              stroke="#192c24"
              strokeWidth="6"
              d="M45 202 C177 202 172 140 300 140"
            />
          )}
        </g>
      </svg>
      <div className="response" aria-live="polite">
        {fail
          ? "The response times out after commit. A retry with the same intent replays the original result."
          : "Two matching requests race. The database accepts one insert and the other request reads it back."}
      </div>
      <button type="button" aria-pressed={fail} onClick={() => inject(!fail)}>
        <i />
        {fail ? "Reset simulation" : "Inject timeout"}
      </button>
    </figure>
  );
}
export function City() {
  const [dashboard, show] = useState(false);
  return (
    <div className="city">
      <div className="layers" data-dashboard={dashboard}>
        <MapPlate />
        <figure className="capture">
          <Image
            src="/dashboard.webp"
            alt={
              dashboard
                ? "Team Xcalibur’s AURORA prototype with a selected urban zone"
                : ""
            }
            width={1800}
            height={625}
          />
          <figcaption>Team demo · Illustrative indicators</figcaption>
        </figure>
      </div>
      <div className="switch" role="group" aria-label="AURORA view">
        {["Ward map", "Dashboard"].map((name, i) => (
          <button
            key={name}
            aria-pressed={dashboard === !!i}
            onClick={() => show(!!i)}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
