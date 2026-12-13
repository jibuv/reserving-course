"""spine.py: the concept spine, the single list of every term the course teaches and
the episode that first introduces it. tools/checks/term_order.py scans each episode's
files and fails if a term appears before the episode that introduces it, so no page
uses a word the learner has not met yet.

Each entry: (term, episode, searchable, glossary)
  searchable: True to check this term's spelling in files (False for words too common to scan)
  glossary:   True if the term must have a glossary entry
Matching ignores case unless the term has capitals after its first letter (e.g. "GPU").
Source: SYLLABUS.md section 14 (plus abbreviations), glossary flags from section 11.
Words too common to scan (index, duration, paid ...) are searchable=False; they are still
listed so the glossary and the spine table know their episode.
"""

SPINE = [
    # 1
    ('reserve', 1, False, True),
    ('claim lifecycle', 1, True, False),
    ('reporting delay', 1, True, False),
    ('settlement delay', 1, True, False),
    ('case reserve', 1, True, True),
    ('IBNR', 1, True, True),
    ('IBNER', 1, True, True),
    ('pure IBNR', 1, True, True),
    ('paid', 1, False, True),
    ('incurred', 1, False, True),
    ('ultimate', 1, False, True),
    ('short-tail', 1, True, False),
    ('long-tail', 1, True, False),
    ('valuation date', 1, True, True),
    # 2
    ('origin period', 2, True, False),
    ('accident year', 2, True, True),
    ('underwriting year', 2, True, True),
    ('report year', 2, True, False),
    ('development age', 2, True, True),
    ('development period', 2, True, False),
    ('incremental', 2, False, True),
    ('cumulative', 2, False, True),
    ('diagonal', 2, False, True),
    ('calendar year', 2, True, True),
    # 3
    ('link ratio', 3, True, True),
    ('age-to-age ratio', 3, True, False),
    ('development curve', 3, True, False),
    ('calendar-year effect', 3, True, False),
    ('heatmap', 3, True, False),
    ('paid-to-incurred ratio', 3, True, False),
    # 4
    ('chain ladder', 4, True, True),
    ('age-to-age factor', 4, True, True),
    ('volume-weighted average', 4, True, False),
    ('simple average', 4, True, False),
    ('cumulative development factor', 4, True, False),
    ('CDF', 4, True, True),
    ('percentage developed', 4, True, False),
    ('lower triangle', 4, True, False),
    ('projection', 4, False, False),
    # 5
    ('selected factor', 5, True, True),
    ('outlier', 5, True, False),
    ('tail factor', 5, True, True),
    ('curve fitting', 5, True, False),
    ('exponential decay', 5, True, False),
    ('inverse power curve', 5, True, False),
    ('least squares', 5, True, False),
    ('logarithm', 5, True, False),
    # 6
    ('expected loss ratio', 6, True, False),
    ('ELR', 6, True, True),
    ('a priori', 6, True, False),
    ('ELR method', 6, True, False),
    ('Bornhuetter-Ferguson', 6, True, True),
    ('percentage unpaid', 6, True, False),
    ('percentage unreported', 6, True, False),
    ('credibility', 6, True, True),
    ('Benktander', 6, True, True),
    # 7
    ('Cape Cod', 7, True, True),
    ('Stanard-Bühlmann', 7, True, False),
    ('used-up premium', 7, True, True),
    ('on-level premium', 7, True, False),
    ('decay factor', 7, True, False),
    # 8
    ('case reserve adequacy', 8, True, True),
    ('case reserve strengthening', 8, True, False),
    ('settlement rate', 8, True, False),
    ('Berquist-Sherman', 8, True, True),
    ('Munich chain ladder', 8, True, False),
    # 9
    ('claim count', 9, True, False),
    ('frequency', 9, False, True),
    ('severity', 9, True, True),
    ('average cost per claim', 9, True, False),
    ('frequency-severity method', 9, True, False),
    ('claims inflation', 9, True, True),
    ('superimposed inflation', 9, True, True),
    ('index', 9, False, False),
    ('deflate', 9, True, False),
    # 10
    ('variance', 10, False, False),
    ('standard deviation', 10, True, False),
    ('standard error', 10, True, True),
    ('coefficient of variation', 10, True, True),
    ('Mack model', 10, True, True),
    ('process error', 10, True, True),
    ('parameter error', 10, True, True),
    ('mean squared error', 10, True, False),
    ('residual', 10, False, False),
    # 11
    ('simulation', 11, False, False),
    ('bootstrap', 11, True, True),
    ('over-dispersed Poisson', 11, True, False),
    ('ODP', 11, True, True),
    ('GLM', 11, True, True),
    ('generalised linear model', 11, True, False),
    ('log link', 11, True, False),
    ('Pearson residual', 11, True, False),
    ('dispersion parameter', 11, True, False),
    ('percentile', 11, True, True),
    ('distribution of reserves', 11, True, False),
    # 12
    ('cash-flow pattern', 12, True, False),
    ('discounting', 12, True, True),
    ('present value', 12, True, True),
    ('yield curve', 12, True, False),
    ('duration', 12, False, True),
    ('ALAE', 12, True, True),
    ('ULAE', 12, True, True),
    ('best estimate', 12, True, True),
    ('risk margin', 12, True, True),
    ('cost of capital', 12, True, False),
    ('risk adjustment', 12, True, True),
    ('technical provisions', 12, True, True),
    ('claims development table', 12, True, False),
    # 13
    ('actual versus expected', 13, True, False),
    ('A vs E', 13, True, True),
    ('roll-forward', 13, True, False),
    ('run-off', 13, True, True),
    ('favourable development', 13, True, False),
    ('adverse development', 13, True, False),
    ('back-testing', 13, True, True),
    # 14
    ('business mix', 14, True, False),
    ('large loss', 14, True, False),
    ('catastrophe loss', 14, True, False),
    ('negative incremental', 14, True, False),
    ('reopened claim', 14, True, False),
    ('salvage', 14, True, False),
    ('subrogation', 14, True, False),
    ('sensitivity test', 14, True, True),
    ('reserve range', 14, True, True),
    ('reserve review', 14, True, False),
]


def introduced_in():
    return {term: ep for term, ep, _, _ in SPINE}
