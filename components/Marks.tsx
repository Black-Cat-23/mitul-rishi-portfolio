export function Arrow({ down = false }: { down?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d={down ? "M10 2v16m-7-7 7 7 7-7" : "M4 16 16 4M5 4h11v11"} />
    </svg>
  );
}
export function Logo() {
  return (
    <svg
      aria-hidden="true"
      width="40"
      height="40"
      viewBox="0 0 44 44"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
    >
      <g transform="rotate(-35 22 22)">
        {[6, 10, 14, 18].map((r) => (
          <ellipse key={r} cx="22" cy="22" rx={r} ry="18" />
        ))}
        <path d="M0 22h44" />
      </g>
      <circle
        cx="37"
        cy="11"
        r="4.4"
        fill="var(--orange)"
        stroke="var(--paper)"
      />
    </svg>
  );
}
export function Github() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M12 .6a11.6 11.6 0 0 0-3.67 22.6c.58.1.79-.25.79-.56v-2.16c-3.23.7-3.91-1.37-3.91-1.37-.52-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.17.08 1.78 1.19 1.78 1.19 1.04 1.78 2.72 1.27 3.39.97.11-.75.41-1.26.74-1.56-2.58-.29-5.29-1.29-5.29-5.74 0-1.27.46-2.31 1.2-3.12-.12-.3-.52-1.48.12-3.08 0 0 .98-.31 3.19 1.19 1.85-.51 3.88-.51 5.8 0 2.21-1.5 3.18-1.19 3.18-1.19.64 1.6.24 2.78.12 3.08.75.81 1.2 1.85 1.2 3.12 0 4.46-2.72 5.44-5.3 5.73.42.36.79 1.06.79 2.15v3.2c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .6Z" />
    </svg>
  );
}
