export const profile = {
  email: "mitulrishi.work@gmail.com",
  github: "https://github.com/Black-Cat-23",
  linkedin: "https://www.linkedin.com/in/mitul-rishi-4791a2328",
  codechef: "https://www.codechef.com/users/mitul_rishi",
  leetcode: "https://leetcode.com/u/Mitul_Rishi/",
};
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteURL = process.env.SITE_URL
  ? new URL(process.env.SITE_URL)
  : domain
    ? new URL("https://" + domain)
    : undefined;
export const paths = [
  "/",
  "/work/eclipse",
  "/work/paymatrix",
  "/work/aurora",
  "/experience/suhora",
];
export const recognition = [
  ["2026", "India Innovates", "Grand finalist with Team Xcalibur"],
  ["2026", "Amazon ML Summer School", "Selected participant"],
  [
    "2025",
    "International Astronomy and Astrophysics Competition",
    "Silver Honor",
  ],
];
export const methods = [
  ["Observe", "Look for recurring dips in stellar brightness."],
  ["Prepare", "Line up the dips by folding time over a candidate period."],
  ["Model", "Compare the shape of a dip with the full time series."],
  ["Validate", "Check where the model confuses binary stars with transits."],
  ["Deploy", "Expose the classification workflow through an API."],
];
