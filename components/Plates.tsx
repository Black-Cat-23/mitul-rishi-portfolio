import Image from "next/image";

export function Curve({ fold = false }: { fold?: boolean }) {
  return (
    <Image
      className="curve"
      width={680}
      height={180}
      src={fold ? "/phase.svg" : "/flux.svg"}
      alt={
        fold
          ? "Illustrative phase-folded light curve"
          : "Illustrative light curve with periodic dips"
      }
    />
  );
}
export function EclipsePlate() {
  return (
    <div className="spacePlate">
      <picture>
        <source media="(max-width: 920px)" srcSet="/transit-small.webp" />
        <Image
          src="/transit.webp"
          alt="Illustration of a dark planetary disc crossing a bright stellar limb"
          width={1800}
          height={1200}
        />
      </picture>
      <Curve />
      <span className="mono">Illustration / Stellar flux</span>
    </div>
  );
}
export function PaymentPlate() {
  return (
    <figure className="statePlate">
      <figcaption className="mono">Payment lifecycle · Schematic</figcaption>
      <div className="flow">
        <div className="node">
          <b>01</b>Created
        </div>
        <span>→</span>
        <div className="node">
          <b>02</b>Processing
        </div>
        <svg
          viewBox="0 0 90 180"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden="true"
        >
          <path d="M0 90H20Q45 90 45 65V25Q45 12 60 12H86m-8-7 8 7-8 7 M20 90Q45 90 45 115V155Q45 168 60 168H86m-8-7 8 7-8 7" />
        </svg>
        <div className="exits">
          <div className="node">
            <b>✓</b>Succeeded
          </div>
          <div className="node">
            <b>×</b>Failed
          </div>
        </div>
      </div>
      <div className="stateNote">
        A timeout can hide a commit. It doesn’t undo it.
      </div>
    </figure>
  );
}
export function MapPlate() {
  return (
    <figure className="mapPlate">
      <picture>
        <source media="(max-width: 920px)" srcSet="/delhi-small.webp" />
        <Image
          src="/delhi.webp"
          alt="Delhi ward polygons with dense subdivisions around the center"
          width={1100}
          height={990}
        />
      </picture>
      <span className="mono">
        Delhi / India
        <br />
        Ward boundaries
      </span>
      <span className="north">↑ N</span>
      <figcaption>290 features · Tones distinguish boundaries only</figcaption>
    </figure>
  );
}
export function BasinPlate() {
  return (
    <figure className="basin">
      <svg viewBox="0 0 600 430" aria-hidden="true" fill="none">
        <defs>
          <pattern
            id="cells"
            width="16"
            height="16"
            patternUnits="userSpaceOnUse"
          >
            <path d="M16 0H0V16" stroke="#cfe7da" opacity=".5" />
          </pattern>
        </defs>
        {["#48786c", "#8dab94", "#dedec0"].map((color, i) => (
          <g
            key={color}
            transform={`translate(300 ${313 - 95 * i}) scale(1 .46) rotate(45)`}
          >
            <rect
              x="-170"
              y="-170"
              width="340"
              height="340"
              fill={color}
              stroke="white"
            />
            {Array.from({ length: 24 }, (_, j) => (
              <path
                key={j}
                d={`M-170 ${j * 9 - 104}Q-120 ${j * 12 - 198} -50 ${j * 10 - 143} T80 ${j * 7 - 126}T170 ${j * 7 - 132}`}
                stroke="#163d34"
                opacity=".5"
              />
            ))}
            {i === 2 && (
              <image
                href="/basin.webp"
                x="-170"
                y="-170"
                width="340"
                height="340"
              />
            )}
            <rect
              x="-170"
              y="-170"
              width="340"
              height="340"
              fill="url(#cells)"
            />
            {i !== 2 && (
              <path
                d="M-50-170C-130-42 57-120 10-12S130 48 80 170"
                stroke="#c2ece6"
                strokeWidth={25 - i * 8}
              />
            )}
          </g>
        ))}
        <path
          d="M60 123v190M540 123v190M300 233v190"
          stroke="white"
          strokeDasharray="4 6"
        />
      </svg>
      <figcaption className="mono">Schematic · Satellite layers</figcaption>
    </figure>
  );
}
