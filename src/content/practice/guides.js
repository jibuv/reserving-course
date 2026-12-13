/**
 * guides.js — The Lab's four hands-on guides for the learner's own computer. Every command
 * and code block was run on 2026-12-13 with the versions in notebooks/requirements.txt
 * (pandas 3.1.2, numpy 2.5.5, chainladder 0.10.1); the "expect" blocks show what was printed.
 */

const labAsOf = "2026-12";

/** Guide 1: set up Python and run the first notebook. */
export const labGuideSetup = {
  id: "setup", title: "Set up Python and Jupyter", asOf: labAsOf,
  blurb: "Install Python, JupyterLab and the reserving libraries, then run your first notebook.",
  blocks: [
    { kind: "h", text: "What you need" },
    { kind: "p", text: "A Windows, Mac or Linux computer, about 1 GB of free disk space, and the course's notebooks folder (download it from the course repository). Nothing here needs administrator rights except installing Python itself." },
    { kind: "h", text: "Install Python" },
    { kind: "steps", items: [
      "Go to python.org, open Downloads and install Python 3.11 or later.",
      "On Windows, tick \"Add python.exe to PATH\" on the first screen of the installer.",
      "Open a terminal (Windows: PowerShell; Mac: Terminal) and check the version.",
    ] },
    { kind: "code", text: "python --version" },
    { kind: "expect", text: "Python 3.11.x or later (on some Macs the command is python3)." },
    { kind: "h", text: "Make a private environment and install the libraries" },
    { kind: "p", text: "In the terminal, move into the notebooks folder, then create and switch on a virtual environment so the course's libraries do not disturb anything else on your computer." },
    { kind: "code", text: "cd path/to/notebooks\npython -m venv .venv\n.venv\\Scripts\\activate          # Windows\nsource .venv/bin/activate       # Mac or Linux\npip install -r requirements.txt" },
    { kind: "expect", text: "Several minutes of downloads, ending with \"Successfully installed … chainladder-0.10.1 … pandas-3.1.2 …\". Your prompt now starts with (.venv)." },
    { kind: "h", text: "Run the first notebook" },
    { kind: "code", text: "jupyter lab" },
    { kind: "steps", items: [
      "A browser tab opens on JupyterLab. Double-click ep04_chain_ladder.ipynb.",
      "Run the cells from top to bottom with Shift + Enter.",
      "The cell that compares totals prints \"Total paid chain-ladder reserve: 159.9 | on screen: 159.9\".",
    ] },
    { kind: "note", text: "Next time, just open a terminal in the folder, switch the environment on again (the activate line) and run jupyter lab. If a newer library version changes an output, install the pinned versions with pip install -r requirements.txt." },
  ],
};

/** Guide 2: load the CAS database and build triangles. */
export const labGuideCas = {
  id: "cas", title: "Load real motor triangles", asOf: labAsOf,
  blurb: "Open the CAS Loss Reserving Database, pick a company and a motor line, and build its triangles.",
  blocks: [
    { kind: "h", text: "The data" },
    { kind: "p", text: "The CAS Loss Reserving Database (Meyers and Shi) holds real Schedule P triangles of US insurers (private passenger auto here means auto liability and medical payments) for accident years 1988–1997, with ten years of development each, including the later years that were held back. Amounts are US dollars, thousands. The course's notebooks folder includes the private passenger auto (ppauto_pos.csv) and commercial auto (comauto_pos.csv) files; the source is in data/README.md." },
    { kind: "h", text: "Pick a company" },
    { kind: "code", text: "import pandas as pd\ndata = pd.read_csv(\"data/ppauto_pos.csv\")\ndata.groupby([\"GRCODE\", \"GRNAME\"]).size().head(10)" },
    { kind: "expect", text: "A list of company codes and names, each with 100 rows (10 accident years × 10 development years)." },
    { kind: "h", text: "Build the paid triangle as known at the end of 1997" },
    { kind: "p", text: "Keep only the cells whose calendar year, accident year + development lag − 1, is 1997 or earlier. That is what an actuary could see on 31 December 1997." },
    { kind: "code", text: "one = data[(data.GRCODE == 620) & (data.AccidentYear + data.DevelopmentLag - 1 <= 1997)]\npaid = one.pivot(index=\"AccidentYear\", columns=\"DevelopmentLag\", values=\"CumPaidLoss_B\")\npaid" },
    { kind: "expect", text: "A 10 × 10 table with the lower right blank. For company 620 the first row runs 15318, 27740, 35411 … 44431." },
    { kind: "h", text: "The same as a chainladder Triangle" },
    { kind: "code", text: "import chainladder as cl\none = one.copy()\none[\"origin\"] = one.AccidentYear.astype(str)\none[\"valuation\"] = (one.AccidentYear + one.DevelopmentLag - 1).astype(str) + \"-12-31\"\ntri = cl.Triangle(one, origin=\"origin\", development=\"valuation\",\n                  columns=[\"CumPaidLoss_B\", \"IncurLoss_B\", \"EarnedPremNet_B\"], cumulative=True)\ntri[\"CumPaidLoss_B\"]" },
    { kind: "note", text: "Check the data before you use it: no negative cumulative values, counts that never fall, and premium for every year. Episode 14's checklist covers this." },
  ],
};

/** Guide 3: every method with the package, checked against your own code. */
export const labGuideMethods = {
  id: "methods", title: "Run every method", asOf: labAsOf,
  blurb: "Chain ladder, tail, BF, Benktander, Cape Cod and Mack with chainladder, then reproduce them yourself.",
  blocks: [
    { kind: "p", text: "Start from guide 2's tri. Each call below was run on company 620; the figures in the expect blocks are in US dollars, thousands." },
    { kind: "code", text: "paid = tri[\"CumPaidLoss_B\"]\npremium = tri[\"EarnedPremNet_B\"].latest_diagonal\ndev = cl.Development().fit(paid)          # volume-weighted factors\nprint(dev.ldf_)\nprint(cl.Chainladder().fit(paid).ibnr_.sum())" },
    { kind: "expect", text: "Factors starting 1.8324, 1.2485, 1.1227; chain-ladder reserve about 70,571." },
    { kind: "code", text: "tail = cl.TailCurve(curve=\"exponential\").fit(dev.transform(paid))\nprint(tail.tail_)" },
    { kind: "expect", text: "A tail factor of about 1.0005: this private passenger auto liability book is almost fully paid within ten years." },
    { kind: "code", text: "bf = cl.BornhuetterFerguson(apriori=0.85).fit(paid, sample_weight=premium)\nbk = cl.Benktander(apriori=0.85, n_iters=2).fit(paid, sample_weight=premium)\ncc = cl.CapeCod().fit(paid, sample_weight=premium)\nprint(bf.ibnr_.sum(), bk.ibnr_.sum(), cc.ibnr_.sum(), cc.apriori_)" },
    { kind: "expect", text: "BF about 70,717; Benktander about 70,714; Cape Cod about 71,523 with an estimated loss ratio of 0.8597." },
    { kind: "code", text: "mack = cl.MackChainladder().fit(paid)\nprint(mack.summary_)\nprint(mack.total_mack_std_err_)" },
    { kind: "expect", text: "A table per accident year (latest, IBNR, ultimate, Mack standard error) and a total standard error of about 4,155." },
    { kind: "note", text: "Then reproduce each with your own functions from the notebooks. The course's rule: never use a package figure you could not reproduce. Your volume-weighted factors and chain-ladder reserve should match to the last digit; BF and Cape Cod match once you use the same prior loss ratio and premium." },
  ],
};

/** Guide 4: the bootstrap. */
export const labGuideBootstrap = {
  id: "bootstrap", title: "Bootstrap the reserve", asOf: labAsOf,
  blurb: "Simulate a thousand futures, then read the mean, the spread and the percentiles.",
  blocks: [
    { kind: "p", text: "The over-dispersed Poisson bootstrap from episode 11, on guide 2's paid triangle. random_state fixes the random numbers, so you get the same results every time you run it." },
    { kind: "code", text: "boot = cl.BootstrapODPSample(n_sims=1000, random_state=42).fit_transform(paid)\nsims = cl.Chainladder().fit(boot).ibnr_.sum(\"origin\")\nvalues = sims.values.ravel()\nprint(values.mean(), values.std())" },
    { kind: "expect", text: "A mean of about 70,972 and a standard deviation of about 4,318 (close to Mack's 4,155, as it should be)." },
    { kind: "code", text: "import pandas as pd\nprint(pd.Series(values).quantile([0.5, 0.75, 0.995]))" },
    { kind: "expect", text: "About 70,861 at the 50th percentile, 73,853 at the 75th and 81,983 at the 99.5th." },
    { kind: "code", text: "import matplotlib.pyplot as plt\nplt.hist(values, bins=40)\nplt.axvline(pd.Series(values).quantile(0.75), color=\"orange\")\nplt.title(\"Simulated reserves, company 620\")\nplt.show()" },
    { kind: "note", text: "Run it with n_sims=100 and again with 10,000: the percentiles move less as the number of simulations grows. A 99.5th percentile needs thousands of simulations to be steady." },
  ],
};

/** The guides, in order. */
export const labGuides = [labGuideSetup, labGuideCas, labGuideMethods, labGuideBootstrap];
