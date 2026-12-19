import {
  Observer,
  Trajectory,
  Achievements,
  Architecture,
  Horizon,
  PageMotion,
} from "@/components/story/Story";
import Link from "next/link";
import { Arrow } from "@/components/Marks";
import { ProjectLinks } from "@/components/ProjectLinks";
import { SignalField } from "@/components/hero/SignalField";
import { BasinPlate } from "@/components/Plates";
import { Race, City, Transit } from "@/components/Showcase";
import { siteURL } from "@/content/atlas";
import { studies, Study } from "@/content/studies";
export const metadata = {
  alternates: siteURL ? { canonical: "/" } : undefined,
};
function Intro({ study: s }: { study: Study }) {
  return (
    <div className="intro">
      <span className="tag mono">{s.field}</span>
      <h3>{s.name}</h3>
      <p>{s.intro}</p>
      <div className="tools">{s.tech}</div>
      <Link
        className="read"
        href={s.path}
        aria-label={
          s.repo
            ? "Read case study for " + s.name
            : "Explore internship at Suhora"
        }
      >
        {s.repo ? "Read case study" : "Explore internship"} <Arrow />
      </Link>
      <ProjectLinks study={s} />
      {s === studies.suhora && (
        <a
          className="read recommendation"
          href="https://drive.google.com/file/d/1H8N4H3SQsyGQk-ux0krpGq0MPHfT175R/view"
          target="_blank"
          rel="noopener noreferrer"
        >
          Letter of recommendation <Arrow />
        </a>
      )}
    </div>
  );
}
export default function Home() {
  return (
    <>
      <SignalField />
      <Observer />
      <Trajectory />
      <Achievements />
      <section id="experience">
        <div className="wrap exhibit">
          <BasinPlate />
          <div>
            <h2 className="mono">Experience</h2>
            <Intro study={studies.suhora} />
          </div>
        </div>
      </section>
      <Architecture />
      <section id="work" className="collection">
        <div className="folio wrap">
          <h2>
            Selected <em>work</em>
          </h2>
          <span className="mono">Three projects</span>
        </div>
        <article className="observing">
          <div className="wrap exhibit">
            <Intro study={studies.eclipse} />
            <Transit />
          </div>
        </article>
        <article className="routing">
          <div className="wrap exhibit">
            <Race />
            <Intro study={studies.paymatrix} />
          </div>
        </article>
        <article className="mapping">
          <div className="wrap exhibit">
            <Intro study={studies.aurora} />
            <City />
          </div>
        </article>
      </section>
      <Horizon />
      <PageMotion />
    </>
  );
}
