"use client";
import { useState } from "react";
import { Curve } from "./Plates";
import type { Key } from "@/content/studies";
const traces = {
  eclipse: [
    [
      "Time",
      "Observation time",
      "Transformer",
      "Time features",
      "A sequence retains irregular gaps and separate events.",
    ],
    [
      "Phase",
      "Fold by period",
      "Multi-scale CNN",
      "Shape features",
      "Stacking cycles makes the shape of a repeating dip easier to compare.",
    ],
  ],
  paymatrix: [
    [
      "Same intent",
      "Two requests",
      "One insert",
      "Replay result",
      "The same key and fingerprint resolve to the existing payment.",
    ],
    [
      "New intent",
      "Reused key",
      "Different hash",
      "Reject",
      "The same key cannot represent another amount.",
    ],
    [
      "Webhook",
      "Claim row",
      "Sign callback",
      "Retry on failure",
      "A delivery retry leaves the committed payment in place.",
    ],
  ],
  aurora: [
    [
      "Grid",
      "Project bounds",
      "Intersect cells",
      "GeoJSON",
      "Keep only the squares that intersect a city polygon.",
    ],
    [
      "Ward score",
      "Elevation 50%",
      "Shape 30%",
      "Area 20%",
      "Add these weighted inputs to form a comparison score. The weights are design choices.",
    ],
  ],
  suhora: [
    [
      "Inputs",
      "Basin settings",
      "Fetch layers",
      "Check inputs",
      "Configuration keeps the data collection procedure consistent across basins.",
    ],
    [
      "Outputs",
      "Simulation",
      "Depth field",
      "2D view",
      "Inspect the extent of a simulated flood over a basin.",
    ],
  ],
};
export function Explorer({ id }: { id: Key }) {
  const [index, set] = useState(0);
  const [, a, b, c, note] = traces[id][index];
  const sum = id === "aurora" && index === 1;
  return (
    <section className="explorer">
      <div className="controls">
        <h2>
          {id === "eclipse"
            ? "Compare the inputs"
            : id === "paymatrix"
              ? "Trace a request"
              : id === "aurora"
                ? "Map preparation"
                : "Basin workflow"}
        </h2>
        <div className="switch" role="group" aria-label="Diagram view">
          {traces[id].map(([name], i) => (
            <button
              key={name}
              aria-pressed={index === i}
              onClick={() => set(i)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className="drawing" key={index}>
          {id === "eclipse" && <Curve fold={index === 1} />}
          <div className="trace">
            {[a, b, c].map((label, i) => (
              <div key={label}>
                {i > 0 && <span>{sum ? "+" : "→"}</span>}
                {label}
              </div>
            ))}
          </div>
          <p>{note}</p>
          {id === "eclipse" && (
            <>
              <div className="mergeLine mono">Model architecture</div>
              <div className="merger">
                <div className="branches">
                  <span className={index === 1 ? "secondary" : ""}>
                    Time features
                  </span>
                  <span className={index === 0 ? "secondary" : ""}>
                    Shape features
                  </span>
                </div>
                <svg
                  viewBox="0 0 240 70"
                  preserveAspectRatio="none"
                  stroke="currentColor"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    vectorEffect="non-scaling-stroke"
                    d="M0 11 C84 11 75 35 120 35H239M0 59C84 59 75 35 120 35"
                  />
                </svg>
                <b>Cross-attention → Classification</b>
              </div>
            </>
          )}
        </div>
      </div>
      <small className="mono">Explanatory schematic</small>
    </section>
  );
}
