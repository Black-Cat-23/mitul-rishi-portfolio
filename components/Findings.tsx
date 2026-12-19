export function Findings({ id }: { id: string }) {
  if (id === "eclipse")
    return (
      <aside className="findings">
        <div className="mono">ECLIPSE · Résumé-reported results</div>
        <p>
          Across <strong>5,000+</strong> NASA ExoFOP targets, I reported{" "}
          <strong>97.8%</strong> validation accuracy and <strong>0.984</strong>{" "}
          macro-F1. Reported inference time was under <strong>50 ms</strong>.
        </p>
        <small>
          These are project figures from my résumé. The public repository lacks
          a saved evaluation run and timing protocol. Independent test
          performance remains unverified.
        </small>
      </aside>
    );
  if (id === "suhora")
    return (
      <aside className="findings">
        <div className="mono">Engineering scale · Résumé estimates</div>
        <p>
          On a <strong>95.3 million</strong> cell detection grid, preparation
          went from 5–6 hours of manual QGIS work to about 15 minutes. That’s
          roughly <strong>20–24×</strong> faster.
        </p>
        <small>
          Separate workloads had different scales. I connected eight global data
          APIs for acquisition. With SynxFlow, I worked on simulations exceeding
          four million cells and reported about 50× the CPU baseline throughput.
          The forecasting work covered more than 16,600 global basins.
        </small>
      </aside>
    );
  return null;
}
