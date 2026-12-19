import { Findings } from "./Findings";
import { ProjectLinks } from "./ProjectLinks";
import Link from "next/link";
import Image from "next/image";
import { studies, Key } from "@/content/studies";
import { siteURL } from "@/content/atlas";
import { Arrow } from "./Marks";
import { Explorer } from "./Explorer";
import { EclipsePlate, MapPlate, PaymentPlate, BasinPlate } from "./Plates";

export function studyMeta(key: Key) {
  const s = studies[key];
  return {
    title: s.name + " — " + s.field,
    description: s.intro,
    alternates: siteURL ? { canonical: s.path } : undefined,
  };
}
export function StudyPage({ id }: { id: Key }) {
  const s = studies[id],
    next = studies[s.next];
  return (
    <article className={"wrap study " + id}>
      <Link className="back" href={id === "suhora" ? "/#experience" : "/#work"}>
        ← {id === "suhora" ? "Experience" : "Selected work"}
      </Link>
      <div
        className={
          "spread opening " +
          {
            eclipse: "sky",
            aurora: "geo",
            paymatrix: "payment",
            suhora: "intern",
          }[id]
        }
      >
        <div className="intro">
          <span className="tag mono">{s.field}</span>
          <h1>{s.name}</h1>
          <p>{s.intro}</p>
          <div className="tools">{s.tech}</div>
          <ProjectLinks study={s} />
        </div>
        {id === "eclipse" ? (
          <EclipsePlate />
        ) : id === "aurora" ? (
          <MapPlate />
        ) : id === "suhora" ? (
          <BasinPlate />
        ) : (
          <PaymentPlate />
        )}
      </div>
      <section className="split">
        <h2>{s.question}</h2>
        <p>{s.problem}</p>
      </section>
      {id === "aurora" && (
        <figure className="dashboard">
          <a
            href="/dashboard.webp"
            aria-label="Open the full-size AURORA dashboard capture"
          >
            <Image
              src="/dashboard.webp"
              width={1800}
              height={625}
              alt="AURORA zone view with a selected polygon, 3D buildings and priority panels"
            />
          </a>
          <figcaption>
            Team Xcalibur demo · Zone selection in the prototype. The indicators
            are illustrative. <a href="/dashboard.webp">Enlarge ↗</a>
          </figcaption>
        </figure>
      )}
      <Explorer id={id} />
      <Findings id={id} />
      <section className="architecture">
        <h2>{id === "suhora" ? "My contribution" : "Under the hood"}</h2>
        <ol>
          {s.steps.map(([name, body], i) => (
            <li key={name}>
              <span className="mono">
                {id === "eclipse"
                  ? ["A", "B", "A + B", "OUT"][i]
                  : "0" + (i + 1)}
              </span>
              <h3>{name}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="split">
        <h2>{s.result}</h2>
        <div>
          <p>{s.evidence}</p>
          {s.source && (
            <a className="read" href={s.repo + s.source}>
              Inspect {id === "paymatrix" ? "the scenarios" : "the code"}{" "}
              <Arrow />
            </a>
          )}
        </div>
      </section>
      <Link className="next" href={next.path}>
        <span className="mono">Up next</span>
        {next.name}
        <Arrow />
      </Link>
    </article>
  );
}
