import Link from "next/link";
import { Arrow, Logo } from "../Marks";
import { profile } from "@/content/atlas";
export function SiteFooter() {
  return (
    <footer id="contact">
      <div className="wrap">
        <div className="footIntro">
          <h2>
            Let’s make something <em>good together.</em>
          </h2>
          <div>
            <a className="mail" href={"mailto:" + profile.email}>
              {profile.email} <Arrow />
            </a>
          </div>
        </div>
        <div className="end">
          <Link href="/" className="brand">
            <Logo />
            Mitul Rishi
          </Link>
          <div className="profiles">
            {Object.entries({
              GitHub: profile.github,
              LinkedIn: profile.linkedin,
              CodeChef: profile.codechef,
              LeetCode: profile.leetcode,
            }).map(([label, href]) => (
              <a key={label} href={href}>
                {label} <Arrow />
              </a>
            ))}
            <div className="credit">Build with Intentions • @M.R</div>
          </div>
          <a className="top" href="#top">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
