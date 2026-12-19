import { profile } from "./atlas";
export const studies = {
  eclipse: {
    name: "ECLIPSE",
    field: "Scientific intelligence",
    path: "/work/eclipse",
    intro:
      "An exoplanet classifier that looks at starlight two ways, searching for dips in brightness and checking how they repeat.",
    tech: "PyTorch · FastAPI · Docker",
    repo: profile.github + "/ECLIPSE",
    video: "https://drive.google.com/file/d/1pWst_6BC2yf5XArSWyahpF_lCsDxpFoV/view",
    live: "https://huggingface.co/spaces/MitulRIshi/eclipse-exoplanet-discovery",
    question: "What made the light dip?",
    problem:
      "A planet passing in front of a star can block a little of its light. An eclipsing binary can do something similar. I designed a classifier that keeps the original sequence alongside a view of the repeating pattern.",
    steps: [
      [
        "Time stream",
        "A Transformer reads patches of flux in time order. This preserves events that don’t repeat regularly.",
      ],
      [
        "Phase stream",
        "After a period search, a CNN compares the full cycle with a close view of the dip. This branch also takes stellar and centroid information.",
      ],
      [
        "Cross-attention",
        "The time representation supplies the query. Phase features supply keys and values. A residual projection keeps the phase information in the fused representation.",
      ],
      [
        "Classification",
        "The output separates transit candidates, eclipsing binaries, blends and other signals. The local branch also exposes attention weights for inspection.",
      ],
    ],
    result: "Reading a classification",
    evidence:
      "The evaluation code tracks F1 for each class and averages them equally. A rare class then counts as much as a common one. The repository includes example reports, but some demo paths return simulated predictions. A model label alone cannot confirm a planet.",
    source: "/tree/main/src/models",
    next: "paymatrix",
  },
  paymatrix: {
    name: "PayMatrix",
    field: "Systems reliability",
    path: "/work/paymatrix",
    intro:
      "A payment simulator that puts merchant integrations through duplicate requests, dropped responses and out-of-order webhooks.",
    tech: "Java 25 · Spring Boot · PostgreSQL",
    repo: profile.github + "/PayMatrix",
    live: "",
    question: "Did the first payment go through?",
    problem:
      "A client can time out before a transaction starts or just after it commits. Both failures look the same from the checkout. I built a test harness that records what the provider actually did so a merchant can check its recovery logic.",
    steps: [
      [
        "Fingerprint",
        "Hash the operation, amount in minor units, currency and merchant reference with SHA-256. A retry must match the original intent.",
      ],
      [
        "Commit once",
        "PostgreSQL enforces one row per run and idempotency key. ON CONFLICT lets the losing request inspect the winner and replay or reject the request.",
      ],
      [
        "Claim delivery",
        "Workers claim eligible callbacks with FOR UPDATE SKIP LOCKED. A 30-second default lease lets another worker recover an abandoned claim.",
      ],
      [
        "Verify and retry",
        "Sign the timestamp and raw callback bytes with HMAC-SHA256. The receiver can verify them before parsing. In the retry scenario, a failed attempt schedules one retry after 100 ms.",
      ],
    ],
    result: "Testing the race",
    evidence:
      "The harness defines ten scenarios. In the concurrent test, two requests meet at a gate on the same service instance and race in separate transactions. The evaluator checks the persisted events and payment state. A stale callback must never move a terminal payment back to processing. These are simulated payments, and the test doesn’t establish a production failure rate.",
    source: "/blob/main/docs/scenarios.md",
    next: "aurora",
  },
  aurora: {
    name: "AURORA",
    field: "Geospatial understanding",
    path: "/work/aurora",
    intro:
      "An urban flood-risk prototype that turns city boundaries into an interactive map for comparing neighborhoods.",
    tech: "Next.js · Deck.gl · FastAPI · GeoPandas",
    repo: profile.github + "/AURORA-Urban-Flood-AI",
    video: "https://drive.google.com/file/d/17qhXGl9zLxeNpiU956kub-yM0TA7f0_p/view",
    live: "https://aurora-frontend-8jka.onrender.com/",
    question: "What does a shaded ward mean?",
    problem:
      "A single number can hide how much of a map comes from measurements and how much comes from assumptions. For Team Xcalibur’s India Innovates prototype, I worked on the geospatial processing and the dashboard that makes each zone inspectable.",
    steps: [
      [
        "City boundary",
        "FastAPI accepts spatial files. GeoPandas reads the shapes and checks their coordinate reference system.",
      ],
      [
        "Grid overlay",
        "Project the city into Web Mercator, generate square cells at a nominal 100 m spacing and retain intersections. Convert the result back to longitude and latitude.",
      ],
      [
        "Zone scoring",
        "A separate ward calculation combines relative elevation, shape compactness and area. Elevation can be estimated. Shape is only a proxy for drainage.",
      ],
      [
        "Dashboard",
        "The Next.js interface uses Deck.gl and MapLibre to display layers. Selecting a zone puts local indicators beside the map.",
      ],
    ],
    result: "A prototype for comparison",
    evidence:
      "Our team reached the India Innovates 2026 grand finale. The dashboard demonstrates geographic exploration. The prediction endpoint simulates inference and feature importance, so the scores cannot establish flood probability. A useful next test would hold out entire cities and compare against recorded flood extents.",
    source: "/blob/main/backend/routers/grid.py",
    next: "suhora",
  },
  suhora: {
    name: "Suhora Technologies",
    field: "GeoAI internship",
    path: "/experience/suhora",
    intro:
      "I worked with the GeoAI team on flood intelligence, from collecting geospatial inputs to making simulation output easier to inspect.",
    tech: "Noida, India · June – July 2026",
    repo: "",
    live: "",
    question: "What has to happen before a flood simulation?",
    problem:
      "A new basin means another set of files to locate, prepare and check. I delivered two assigned modules and independently added two more to the team’s workflow. One handled data acquisition. The other turned simulation output into a two-dimensional flood view.",
    steps: [
      [
        "Acquire",
        "I made the acquisition module configurable by basin so that collecting a new set of inputs didn’t require changes to the code.",
      ],
      [
        "Prepare",
        "I automated preparation of multiple satellite inputs and added checks before processing. This replaced repetitive manual steps in QGIS.",
      ],
      [
        "Simulate",
        "I worked with SynxFlow for two-dimensional flow simulation and checked the physics with regression tests. In a separate forecasting workflow, I traced training instability to invalid numerical values.",
      ],
      [
        "Inspect",
        "I built a two-dimensional visualization so engineers could inspect the spatial extent of simulated flooding, then documented the workflow for handoff.",
      ],
    ],
    result: "What I handed over",
    evidence:
      "The team received a repeatable way to collect basin data and a visual way to inspect the model output alongside the assigned modules. The illustrations here describe the process in general terms. Company imagery, detailed benchmark logs and client data remain private.",
    source: "",
    next: "eclipse",
  },
} as const;
export type Key = keyof typeof studies;
export type Study = (typeof studies)[Key];
