# Forum sources for the case bank (SYLLABUS §9) and capstone (§10)

Research log, compiled 2026-12-13. Every quote and figure below was copied from a document
opened on that date (PDFs downloaded and read with `pdftotext`, web pages read as text).
"Page" means the PDF page number (1 = first page of the file); a printed page number is
given too where it differs. Quotes are verbatim; `[...]` marks an omission. Figures are copied
exactly, including any apparent casting differences (flagged as "Observation", never corrected).

Items marked **UNVERIFIED** were not confirmed on the page and must not be used in a case.

Sites that refused automated reading on 2026-12-13 (so nothing from them is logged here):
ADX disclosure CDN (apigateway.adx.ae, Cloudflare block), rulebook.centralbank.ae and
www.centralbank.ae HTML pages (403), uaelegislation.gov.ae (Cloudflare block),
cbuae.thomsonreuters.com (not resolvable), admiralgroup.co.uk and globenewswire.com (403),
the IFRS Foundation full-text standard (login). PDFs under `centralbank.ae/media/...` did open.

Source documents used (short names used in the items):

| Short name | Document | URL |
|---|---|---|
| DIC FY2025 | Dubai Insurance Company PJSC and its subsidiaries, Consolidated Financial Statements 31 December 2025 (Audited) | https://static.mubasher.info/File.Mix_Announcement_File/A61510C9-D473-483D-B02C-669D51D70714.pdf |
| AAAIC FY2024 | Al Ain Ahlia Insurance Company P.S.C., Consolidated financial statements, year ended 31 December 2024 | https://alaininsurance.com/live/wp-content/uploads/2025/03/AAAIC-Financial-Statements-YE-2024-English.pdf |
| ADIC FY2024 | Al Dhafra Insurance Company P.S.C., Reports and financial statements, year ended 31 December 2024 | https://aldhafrainsurance.ae/wp-content/uploads/2025/02/FS_31Dec2024_English.pdf |
| Orient FY2024 | Orient Insurance PJSC and its subsidiaries, Consolidated Financial Statements 31 December 2024 | https://feeds.dfm.ae/documents//2025/Mar/05/b596230b-2e4a-4d39-842f-e25edc7ac596/Orient%20consolidated%20FS%20YE%202024_Signed_Final_E.pdf |
| OIC (Sukoon) FY2023 | Oman Insurance Company P.S.C. (now Sukoon Insurance), Integrated Report 2023 incl. consolidated financial statements, year ended 31 December 2023 | https://feeds.dfm.ae/documents/2024/Feb/19/17491078-3157-48e9-95e0-caa6d3c7f3cd/SUKOON_Integrated%20Report_E_19_02_2024.pdf |
| IH 2024 | Insurance House P.J.S.C., Integrated Report 2024 | https://www.insurancehouse.ae/wp-content/uploads/2025/03/IH-INTEGRATED-REPORT-2024-English-Final.pdf |
| Mack 1993 | T. Mack, "Distribution-free calculation of the standard error of chain ladder reserve estimates", ASTIN Bulletin 23(2), pp. 213–225 (CAS library copy) | https://www.casact.org/library/astin/vol23no2/213.pdf |
| Mack 1994 | T. Mack, "Measuring the Variability of Chain Ladder Reserve Estimates", CAS Forum Spring 1994 (scanned) | https://www.casact.org/sites/default/files/database/forum_94spforum_94spf101.pdf |
| ChainLadder vignette | Carrato, Concina, Gesmann et al., "Claims reserving with R: ChainLadder-0.2.21 Package Vignette", dated 2026-02-18 | https://cran.r-project.org/web/packages/ChainLadder/vignettes/ChainLadder.html |
| CAS LRD | CAS, "Loss Reserving Data Pulled from NAIC Schedule P with Additional Accident Years" | https://www.casact.org/publications-research/research/research-resources/loss-reserving-data-pulled-naic-schedule-p |
| Meyers 2019 | G. Meyers, *Stochastic Loss Reserving Using Bayesian MCMC Models*, 2nd edition, CAS Monograph No. 8 | https://www.casact.org/sites/default/files/2021-02/08-Meyers.pdf |
| IA FR 2014 | UAE Insurance Authority, Board of Directors' Decision Number (25) of 2014 Pertinent to Financial Regulations for Insurance Companies (114 pp.) | https://centralbank.ae/media/oe5kkapw/financial-regulations-for-insurance-companies.pdf |
| PRA 2019 | PRA (J. Orr), letter to Chief Actuaries "Feedback from recent PRA reserving reviews", 5 November 2019 | https://www.bankofengland.co.uk/-/media/boe/files/prudential-regulation/letter/2019/letter-from-james-orr-feedback-from-recent-pra-reserving-reviews.pdf |
| PRA 2022 | PRA (N. Shah), "Insights from PRA thematic review of general insurance reserving and capital modelling", 20 October 2022 | https://www.bankofengland.co.uk/-/media/boe/files/prudential-regulation/letter/2022/october/insights-from-thematic-review |
| ASOP 43 | Actuarial Standards Board, ASOP No. 43 "Property/Casualty Unpaid Claim Estimates" (adopted June 2007, updated for deviation language effective May 1, 2011; Doc. No. 159), CAS-hosted copy | https://casact.org/sites/default/files/2021-03/6U_ASOP_43.pdf |
| CBUAE motor brochure | CBUAE, "Fundamental Concepts of Motor Vehicle Insurance in the UAE — Know your insurance rights" (PDF created 2 June 2023) | https://centralbank.ae/media/dcvdxwun/insurance-brochure_a4_digital_e.pdf |
| Liva motor wording | Liva Insurance, Motor Insurance Policy Wording (PDF created 21 May 2024), hosted by Emirates NBD | https://Emiratesnbd.com/-/media/enbd/files/insurance/rsa_motor_insurance_comprehensive_policy.pdf |
| The National 2019 | S. Al Amir, "New law guarantees equal death compensation payments for families of men and women", The National, 10 October 2019 | https://www.thenationalnews.com/uae/courts/new-law-guarantees-equal-death-compensation-payments-for-families-of-men-and-women-1.921280 |
| The National 2022 | "Blood money in the UAE: what is it and who pays it?", The National, 25 March 2022 | https://www.thenationalnews.com/uae/courts/2022/03/25/blood-money-in-the-uae-what-is-it-and-who-pays-it |

All items: **date read 2026-12-13**.

---

## Type 1 — Claims development tables (IFRS 17 para 130) from UAE-listed insurers

Layout note: UAE insurers print the table with **accident years across** (columns) and
**"years later" down** (rows), the transpose of the course's triangle. Each cell is the
cumulative undiscounted estimate of incurred claims (paid + case + IBNR) for that accident
year at that year-end. A learner can transpose it and read the run-off down each column.

### F01 — Dubai Insurance (DIC), Motor and General, gross, at 31 December 2025 — best table found
- **Case type:** claims development table (8 accident-year columns, 8 development rows).
- **Learner question:** Transpose to a triangle; for each accident year compute the change from the first to the latest estimate (favourable or adverse?), and the implied undiscounted reserve (estimate minus payments). Which years show payments above the estimate, and what could explain it?
- **Source:** DIC FY2025, note 12 "Insurance and reinsurance contract assets and liabilities", table "Gross insurance contract liabilities at 31 December 2025 — Motor and General". **Page 53** (printed p. 47). Currency AED'000.
- **Figures (copied exactly):**

| AED'000 | 2018 and prior | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Total |
|---|---|---|---|---|---|---|---|---|---|
| At the end of each reporting year | 426,927 | 143,018 | 271,651 | 198,418 | 167,126 | 237,925 | 759,525 | 814,015 | 3,018,695 |
| One year later | 428,118 | 149,910 | 326,264 | 212,445 | 214,920 | 299,090 | 688,582 | - | 2,319,329 |
| Two years later | 429,537 | 148,738 | 338,322 | 215,488 | 212,856 | 300,146 | - | - | 1,645,087 |
| Three years later | 424,290 | 145,925 | 351,634 | 226,791 | 214,645 | - | - | - | 1,363,285 |
| Four years later | 424,402 | 145,783 | 332,373 | 179,001 | - | - | - | - | 1,081,559 |
| Five years later | 418,923 | 140,295 | 309,783 | - | - | - | - | - | 869,001 |
| Six years later | 420,000 | 139,768 | - | - | - | - | - | - | 559,968 |
| Seven years later | 387,057 | - | - | - | - | - | - | - | 387,057 |
| Estimate of cumulative claims | 387,057 | 139,768 | 309,783 | 179,001 | 214,645 | 300,146 | 688,582 | 814,015 | 3,033,086 |
| Cumulative payments to date | 385,208 | 141,213 | 308,896 | 178,850 | 212,050 | 301,084 | 704,269 | 697,389 | 2,929,200 |
| Unallocated loss adjustment expense reserve | - | - | - | - | - | - | - | - | 2,255 |
| Claims payable | - | - | - | - | - | - | - | - | (49,992) |
| Total gross undiscounted liabilities for incurred claims | 1,849 | (1,686) | 886 | 150 | 2,595 | (938) | (15,687) | 116,716 | 56,149 |
| Effect of discounting | | | | | | | | | (1,481) |
| Total discounted gross reserves included in the consolidated statement of financial position | | | | | | | | | 54,668 |
| Risk Adjustments | | | | | | | | | 12,824 |

- **Observations for the case writer (my arithmetic, not the report's):** the eight AY values in "Estimate of cumulative claims" sum to 3,032,997, not the printed 3,033,086; payments sum to 2,928,959, not 2,929,200; the first row sums to 3,018,605, not 3,018,695. AY 2020 rose from 271,651 to 351,634 then fell to 309,783; AY 2024 fell from 759,525 to 688,582 (favourable) and its payments (704,269) exceed the estimate. Good "read critically" material.
- Context quote, same report, Board of Directors' report, **page 2**: "The impact and consequences of the heavy rainfall that occurred in February and April 2024 are still negatively affecting the results of the Motor Insurance line."

### F02 — Al Ain Ahlia Insurance (AAAIC), gross, at 31 December 2024
- **Case type:** claims development table.
- **Learner question:** Compute the one-year development of each accident year between "At the end of each reporting year" and "One year later"; which accident year released most? Then reconcile: undiscounted LIC → discounted → plus risk adjustment.
- **Source:** AAAIC FY2024, note 10 "Insurance contract liabilities and reinsurance contract assets", table "Gross Insurance contract liabilities at 31 December 2024". **Page 51** (printed p. 48). AED'000.
- **Figures:**

| AED'000 | 2018 and prior | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | Total |
|---|---|---|---|---|---|---|---|---|
| At the end of each reporting year | - | 412,674 | 309,469 | 439,340 | 368,643 | 541,437 | 1,427,144 | 3,498,707 |
| One year later | - | 357,605 | 301,904 | 392,927 | 250,449 | 408,512 | - | 1,711,397 |
| Two years later | - | 382,248 | 246,934 | 316,029 | 262,339 | - | - | 1,207,550 |
| Three years later | - | 385,760 | 245,869 | 312,277 | - | - | - | 943,906 |
| Four years later | - | 363,828 | 256,833 | - | - | - | - | 620,661 |
| Five years later | - | 364,015 | - | - | - | - | - | 364,015 |
| Six years later | - | - | - | - | - | - | - | - |
| Seven years later | - | - | - | - | - | - | - | - |
| Estimate of cumulative claims | 36,314 | 364,015 | 256,833 | 312,277 | 262,339 | 408,512 | 1,427,144 | 3,067,434 |
| Cumulative payments to date | - | (305,462) | (230,727) | (295,399) | (209,165) | (335,830) | (535,792) | (1,912,375) |
| Unallocated loss adjustment expense reserve | 217 | 224 | 247 | 166 | 446 | 702 | 11,874 | 13,876 |
| Total gross undiscounted liabilities for incurred claims | 36,531 | 58,777 | 26,353 | 17,044 | 53,620 | 73,384 | 903,226 | 1,168,935 |
| Effect of discounting | - | - | - | - | - | - | - | (69,210) |
| Claims payable | - | - | - | - | - | - | - | 123,625 |
| Total discounted gross reserves included in the statement of financial position | 36,531 | 58,777 | 26,353 | 17,044 | 53,620 | 73,384 | 903,226 | 1,223,350 |
| Risk Adjustments | - | - | - | - | - | - | - | 63,410 |
| Gross Insurance contract liabilities at 31 December 2024 | 36,531 | 58,777 | 26,353 | 17,044 | 53,620 | 73,384 | 903,226 | 1,286,760 |

- Quote under the net table, **page 52**: "During the year ended 31 December 2024, UAE witnessed unprecedented heavy rainfall causing significant damages to properties and vehicles. These events largely contributed to the increase in the reported and paid claims of the group majorly in motor and engineering portfolios."

### F03 — Al Ain Ahlia Insurance (AAAIC), net of reinsurance, at 31 December 2024
- **Case type:** claims development table (gross vs net comparison).
- **Learner question:** Compare gross (F02) and net development for AY 2022 and AY 2024: what share of the 2024 accident year did reinsurance carry, and how does that change the reserve risk?
- **Source:** AAAIC FY2024, note 10, "Net Insurance contract liabilities at 31 December 2024". **Page 52** (printed p. 49). AED'000.
- **Figures:**

| AED'000 | 2018 and prior | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | Total |
|---|---|---|---|---|---|---|---|---|
| At the end of each reporting year | - | 190,696 | 138,079 | 132,944 | 120,259 | 170,495 | 463,276 | 1,215,749 |
| One year later | - | 181,915 | 125,640 | 122,667 | 108,638 | 173,929 | - | 712,789 |
| Two years later | - | 176,081 | 123,835 | 117,082 | 109,080 | - | - | 526,078 |
| Three years later | - | 174,357 | 119,387 | 115,355 | - | - | - | 409,099 |
| Four years later | - | 175,414 | 117,433 | - | - | - | - | 292,847 |
| Five years later | - | 174,699 | - | - | - | - | - | 174,699 |
| Estimate of cumulative claims | 3,623 | 174,699 | 117,433 | 115,355 | 109,080 | 173,929 | 463,276 | 1,157,395 |
| Cumulative payments to date | - | (172,740) | (114,377) | (112,887) | (102,723) | (167,768) | (349,486) | (1,019,981) |
| Unallocated loss adjustment expense reserve | 217 | 224 | 247 | 166 | 446 | 702 | 11,874 | 13,876 |
| Total net undiscounted liabilities for incurred claims | 3,840 | 2,183 | 3,303 | 2,634 | 6,803 | 6,863 | 125,664 | 151,290 |
| Effect of discounting | | | | | | | | (4,566) |
| Effect of non-performance risk of reinsurers | | | | | | | | 1,679 |
| Claim payable – net | | | | | | | | 22,193 |
| Total discounted net reserves included in the statement of financial position | 3,840 | 2,183 | 3,303 | 2,634 | 6,803 | 6,863 | 125,664 | 170,596 |
| Risk adjustments | | | | | | | | 7,323 |
| Net risk adjustments | 3,840 | 2,183 | 3,303 | 2,634 | 6,803 | 6,863 | 125,664 | 177,919 |

(Rows "Six years later" and "Seven years later" are all "-" in the report. The last row label "Net risk adjustments" is printed as shown, although it appears to be the total net liability.)

### F04 — Al Dhafra Insurance (ADIC), gross, at 31 December 2024 (amounts in full AED)
- **Case type:** claims development table.
- **Learner question:** AY 2021 rose from 164,948,489 ("Two Year Later") to 181,887,118 ("Three Year Later"). Compute every year's one-step development and decide whether the portfolio shows a consistent direction of development.
- **Source:** ADIC FY2024, note 14 "Insurance and reinsurance contracts", "Gross insurance contract liabilities at 31 December 2024". **Page 44** (printed p. 42). Amounts in AED (page 19: "The financial statements are presented in Arab Emirates Dirhams (AED)"; units are dirhams, not thousands).
- **Figures:**

| AED | 2019 and earlier | 2020 | 2021 | 2022 | 2023 | 2024 | Total |
|---|---|---|---|---|---|---|---|
| As of the accident year | 1,649,811,185 | 188,395,449 | 196,501,331 | 254,258,750 | 423,538,525 | 544,123,093 | 3,256,628,333 |
| One Year Later | 1,584,005,685 | 179,502,568 | 182,925,612 | 237,627,366 | 411,535,774 | - | 2,595,597,005 |
| Two Year Later | 1,631,992,172 | 172,352,656 | 164,948,489 | 236,006,380 | - | - | 2,205,299,697 |
| Three Year Later | 1,589,521,055 | 164,585,748 | 181,887,118 | - | - | - | 1,935,993,921 |
| Four Year Later | 1,571,315,399 | 144,438,437 | - | - | - | - | 1,715,753,836 |
| Five Year Later | 1,536,483,036 | - | - | - | - | - | 1,536,483,036 |
| Estimate of cumulative claims | 1,536,483,036 | 144,438,437 | 181,887,118 | 236,006,380 | 411,535,774 | 544,123,093 | 3,054,473,838 |
| Cumulative Payment to Date | 1,518,900,440 | 129,571,071 | 158,408,824 | 185,429,514 | 242,334,355 | 151,005,841 | 2,385,650,045 |
| Unallocated loss adjustment expense reserve | - | - | - | - | - | - | 6,754,655 |
| Claim payable – net | - | - | - | - | - | - | 124,924,041 |
| Liability recognised in the Statement of Financial Position | 17,582,596 | 14,867,366 | 23,478,294 | 50,576,866 | 169,201,419 | 393,117,252 | 668,823,793 |
| Total gross undiscounted liabilities for incurred claims | | | | | | | 800,502,489 |
| Attributable expenses | | | | | | | (37,487,560) |
| Mathematical reserves | | | | | | | 4,100,940 |
| Effect of discounting | | | | | | | (46,290,284) |
| Total discounted net reserves included in the statement of financial position | | | | | | | 720,825,585 |
| Net risk adjustments | | | | | | | 43,872,949 |

(Row labels "Total discounted net reserves" and "Net risk adjustments" appear in the gross table as printed.)

### F05 — Al Dhafra Insurance (ADIC), net, at 31 December 2024 (AED)
- **Case type:** claims development table (net).
- **Learner question:** The "2019 and earlier" column moves 951,696,007 → 932,564,595 → 978,557,147 → … → 912,987,492. Is a cohort that aggregates many old years suitable for factor selection? What would you ask the company?
- **Source:** ADIC FY2024, note 14, "Net Insurance contract liabilities at 31 December 2024". **Page 45** (printed p. 43). AED.
- **Figures:**

| AED | 2019 and earlier | 2020 | 2021 | 2022 | 2023 | 2024 | Total |
|---|---|---|---|---|---|---|---|
| As of the accident year | 951,696,007 | 39,422,956 | 40,937,736 | 51,646,049 | 53,991,031 | 48,529,584 | 1,186,223,363 |
| One Year Later | 932,564,595 | 36,889,551 | 37,462,878 | 50,497,308 | 47,493,233 | - | 1,104,907,565 |
| Two Year Later | 978,557,147 | 35,704,323 | 31,431,817 | 51,661,155 | - | - | 1,097,354,442 |
| Three Year Later | 973,336,184 | 34,286,907 | 38,612,413 | - | - | - | 1,046,235,504 |
| Four Year Later | 968,139,516 | 24,719,479 | - | - | - | - | 992,858,995 |
| Five Year Later | 912,987,492 | - | - | - | - | - | 912,987,492 |
| Estimate of cumulative claims | 912,987,492 | 24,719,479 | 38,612,413 | 51,661,155 | 47,493,233 | 48,529,584 | 1,124,003,356 |
| Cumulative Payment to Date | 900,221,377 | 23,812,994 | 36,356,834 | 46,426,987 | 45,506,482 | 22,335,100 | 1,074,659,774 |
| Unallocated loss adjustment expense reserve | | | | | | | 6,754,655 |
| Claim payable | | | | | | | 124,924,041 |
| Liability recognised in the Statement of Financial Position | 12,766,115 | 906,485 | 2,255,579 | 5,234,168 | 1,986,751 | 26,194,484 | 49,343,582 |
| Total gross undiscounted liabilities for incurred claims | | | | | | | 181,022,279 |
| Attributable expenses | | | | | | | (37,487,560) |
| Mathematical reserves | | | | | | | 185,121 |
| Effect of discounting | | | | | | | (4,850,864) |
| Total discounted net reserves included in the statement of financial position | | | | | | | 138,868,976 |
| Net risk adjustments | | | | | | | 2,491,456 |

### F06 — Orient Insurance, gross and net, at 31 December 2024 (short table)
- **Case type:** claims development table (only four columns: "Before 2021", 2021–2024) — good for a first, easy case and for discussing the IFRS 17 transition relief.
- **Learner question:** Compute the gross one-year development of AY 2022 and AY 2023; then compare "Effect of discounting" with the undiscounted net liability and say what you would ask management.
- **Source:** Orient FY2024, note 6.3 "Claims development process". Gross: **page 54** (printed p. 50); net: **page 55**. AED'000.
- **Gross figures:**

| AED'000 | Before 2021 | 2022 | 2023 | 2024 | Total |
|---|---|---|---|---|---|
| At the end of each reporting year | 5,892,134 | 3,175,785 | 3,922,461 | 6,801,819 | 6,801,819 |
| One year later | 5,529,455 | 3,053,482 | 3,654,522 | - | 3,654,522 |
| Two years later | 5,444,501 | 3,066,547 | - | - | 3,066,547 |
| Three years later | 5,360,136 | | - | - | 5,360,136 |
| Gross estimates of the undiscounted amount of the claims | 5,360,136 | 3,066,547 | 3,654,522 | 6,801,819 | 18,883,024 |
| Cumulative payments to date | (4,977,369) | (2,602,146) | (3,220,682) | (3,318,860) | (14,119,057) |
| Gross undiscounted liabilities for incurred claims | 382,767 | 464,401 | 433,840 | 3,482,959 | 4,763,967 |
| Effect of discounting | | | | | (275,000) |
| Effect of risk adjustment for non-financial risk | | | | | 223,161 |
| Others* | | | | | 418,552 |
| Total gross liabilities for incurred claims | | | | | 5,130,680 |

Column headers are printed as "Before 2021 | 2022 | 2023 | 2024" over the words "Accident year … 2021"; the first column is labelled "Before 2021" on one line and "2021" on the next, so it is ambiguous whether it is "before 2021" or "2021 and before". "* Others includes Gross Unallocated loss adjustment expenses reserve and Insurance claims payable."

- **Net figures:**

| AED'000 | Before 2021 | 2022 | 2023 | 2024 | Total |
|---|---|---|---|---|---|
| At the end of each reporting year | 1,559,302 | 726,422 | 893,882 | 1,125,620 | 1,125,620 |
| One year later | 1,321,735 | 690,685 | 826,478 | - | 826,478 |
| Two years later | 1,305,094 | 683,452 | - | - | 683,452 |
| Three years later | 1,289,746 | - | - | - | 1,289,746 |
| Net estimates of the undiscounted amount of the claims | 1,289,746 | 683,452 | 826,478 | 1,125,620 | 3,925,296 |
| Cumulative payments to date | (1,274,206) | (629,469) | (749,076) | (769,194) | (3,421,945) |
| Net undiscounted liabilities for incurred claims | 15,540 | 53,983 | 77,402 | 356,425 | 503,351 |
| Effect of discounting | | | | | (514,350) |
| Effect of risk adjustment for non financial risk | | | | | 416,753 |
| Others* | | | | | 494,372 |
| Total net liabilities for incurred claims | | | | | 900,126 |

- **Observation:** the net "Effect of discounting" (514,350) is larger than the net undiscounted liability (503,351), and the net risk adjustment (416,753) is larger than the gross one (223,161). Copied as printed; a good "this does not look right — what would you ask?" prompt, not a claim that the report is wrong.
- Context quote, Board report, **page 2**: "The year 2024 experienced unprecedented events, such as the heavy rains and subsequent flooding in April 2024, leading to a surge in motor insurance and property claims."

### F07 — Oman Insurance Company (now Sukoon), gross and net, at 31 December 2023, with the IFRS 17 transition relief
- **Case type:** claims development table + transition relief (IFRS 17 C28).
- **Learner question:** Why does this table only go back to 2021? Using the gross rows, compute the development of AY 2021 over 2021→2022→2023.
- **Source:** OIC (Sukoon) FY2023, note 27.4 "Claims development process", **page 92** (printed p. 82; net table on page 93). AED'000.
- **Quote (page 92):** "The Group has not disclosed previously unpublished information about claims development that occurred earlier than five years before the end of the annual reporting period in which it first applies IFRS 17."
- **Gross figures** (rows are reporting years; columns are accident years, as printed: "Before 2021 | 2021 | 2022 | 2023 | Total"):

| AED'000 | Before 2021 | 2021 | 2022 | 2023 | Total |
|---|---|---|---|---|---|
| 2021 | | 2,291,477 | - | - | 2,291,477 |
| 2022 | | 2,253,864 | 2,519,440 | - | 4,773,304 |
| 2023 | | 2,248,383 | 2,567,448 | 3,194,501 | 8,010,332 |
| Gross estimates of the undiscounted amount of the claims | | 2,248,383 | 2,567,448 | 3,194,501 | 8,010,332 |
| Cumulative payments to date | | 1,949,723 | 2,030,961 | 1,745,069 | 5,725,753 |
| Gross undiscounted liabilities for incurred claims | 856,490 | 298,660 | 536,487 | 1,449,432 | 3,141,069 |
| Effect of discounting | | | | | (205,627) |
| Effect of risk adjustment for non-financial risk | | | | | 234,587 |
| Others* | | | | | 231,906 |
| Total gross liabilities for incurred claims | | | | | 3,401,935 |

- **Net figures (page 93):** rows 2021: 1,159,214; 2022: 1,112,863 | 1,168,232; 2023: 1,097,770 | 1,175,023 | 1,371,599. Net undiscounted LIC: Before 2021 117,080; 2021 102,178; 2022 145,658; 2023 399,776; Total 764,692. Effect of discounting (40,071); risk adjustment 46,831; Others* (7,792); Total net LIC 763,660.

---

## Type 2 — Reserve releases / prior-year development (with amounts)

Under IFRS 17 the prior-year development appears as the line "Changes to liabilities for
incurred claims" (changes relating to past service) in the insurance service expense note.
Sign conventions differ between reports — itself a teaching point.

### F08 — Al Ain Ahlia: large favourable release in 2024
- **Learner question:** Opening LIC (estimates of PV of future cash flows) was 688,992 and the change for past service was (435,168). What share of the opening best estimate was released? Is that plausible for motor, and what would make you sceptical?
- **Source:** AAAIC FY2024, note 10 roll-forward "Contracts measured under the PAA", **page 47**. AED'000. Lines copied:
  - 2024: "Net Insurance contract liabilities as at 1 January" — LIC estimates of PV of future cash flows 688,992; risk adjustment 34,007.
  - 2024: "Changes to liabilities for incurred claims — (435,168) | (48,891) | (484,059)" (PV of future cash flows | risk adjustment | total).
  - 2023: "Changes to liabilities for incurred claims — (245,664) | (21,850) | (267,514)".

### F09 — Dubai Insurance: favourable development in General and Motor, two years
- **Learner question:** Compare the 2025 and 2024 releases with the F01 table: which accident years produced the 2025 release?
- **Source:** DIC FY2025, note 3 "Insurance service expenses", **page 35**. AED'000. Copied: For the year ended 31 December 2025, "Changes to liabilities for incurred claims (8,127) (179,937) (188,064)" (Life and Medical | General and Motor | Total). For 2024: "(16,536) (134,466) (151,002)".

### F10 — Orient Insurance: changes in LIC (General) 2024 and 2023
- **Learner question:** In this table expenses are negative and the LIC change is positive. Is the change favourable or adverse? Explain the sign.
- **Source:** Orient FY2024, note 24 "Insurance service expenses", **page 80** (printed p. 76). AED'000. Copied: 2024 "Changes in the liability for incurred claims 378,452 164,997 543,449" (General | Life | Total), alongside "Incurred claims and other directly attributable expense (6,951,544) (193,448) (7,144,992)". 2023: "Changes in the liability for incurred claims 694,917 148,553 843,470".

### F11 — Al Dhafra: adverse change in LIC (both years)
- **Learner question:** In note 25 both years show a positive expense for changes in LIC. Is this a strengthening? Compare with the gross development table (F04).
- **Source:** ADIC FY2024, note 25 "Insurance service expenses" (**page 50**) and the PAA roll-forward (**page 40**), amounts in AED. Copied from note 25: "Changes to liabilities for incurred claims 106,974,018 189,641,062" (2024 | 2023). Roll-forward 2024 (**page 40**): "Changes to liabilities for incurred claims - - 112,037,594 (5,063,576) 106,974,018".
- Caution for the case writer: in the 2023 roll-forward the same line is printed "(177,136,598) (12,504,465) (189,641,063)" with insurance service expenses shown negative in that table; the sign convention flips between the two years' tables. Use as a "read the sign convention" exercise.

### F12 — Al Dhafra: method change agreed with the appointed actuary moves the loss component
- **Learner question:** A change of approach cut the gross loss component by about AED 44 million. Is this a change in estimate or a change in method, and how should it be disclosed?
- **Source:** ADIC FY2024, notes to the financial statements (loss component policy). Quote: "However, in 2024, after reviewing the approach with the appointed actuary, management chose to exclude large losses from determining the period-end insurance contract liability". And: "This change reduced the gross loss component from AED 80.58 million (as at 31 December 2023) to AED 36.44 million". **Page 33.**

### F13 — The April 2024 UAE floods in four reports (calendar-year shock)
- **Learner question:** A single calendar-year event hits one accident year. How would it distort chain-ladder factors if left in the data?
- **Quotes:**
  - ADIC FY2024, **page 66**: "During the first quarter of 2024, UAE witnessed unprecedented heavy rainfall causing widespread disruption across the country which led to a significant increase in insurance claims."
  - Orient FY2024, **page 2**: see F06.
  - AAAIC FY2024, **page 52**: see F02.
  - DIC FY2025, **page 2**: see F01.

---

## Type 3 — Risk adjustment confidence levels (IFRS 17 para 119)

### F14 — Dubai Insurance: 80th percentile
- **Learner question:** If the best estimate is X and the reserve distribution is lognormal with CV c, what risk adjustment does an 80th percentile imply? Compare with the disclosed RA in F01 (12,824 on 54,668).
- **Source:** DIC FY2025, accounting policies, **page 34**. Quote: "The Group has estimated the risk adjustment using a confidence level (probability of sufficiency) approach at the 80th percentile."

### F15 — Al Ain Ahlia: 75th percentile, method described
- **Learner question:** Reproduce the described method on a toy portfolio: standard deviation = standard error × reserve; lognormal; VaR at 75%.
- **Source:** AAAIC FY2024, **page 41**. Quotes: "The standard errors and correlation matrix by risk classes are taken from CBUAE E-Forms." and "The Value at Risk (VaR) at the 75th percentile is calculated based on the lognormal distribution assumption, representing the expected loss at a 75% confidence level."

### F16 — Al Dhafra: 70th percentile
- **Source:** ADIC FY2024, **page 32**. Quote: "The Company has estimated the risk adjustment using a confidence level (probability of sufficiency) approach at the 70th percentile."

### F17 — Insurance House: a range, 60–75 percentile by line
- **Learner question:** Why might a company use different confidence levels by line, and what does a single disclosed range tell a reader?
- **Source:** IH 2024, notes to the financial statements, **page 37**. Quote: "The Company has estimated the risk adjustment using a confidence level (probability of sufficiency) approach for different lines in the range of 60-75 percentile."

### F18 — Oman Insurance (Sukoon): 65th–75th, after diversification
- **Learner question:** What does "adjusted for diversification" do to the percentile at group level versus line level?
- **Source:** OIC (Sukoon) FY2023, **page 53** (also repeated p. 56). Quote: "The Group has estimated the risk adjustment using a confidence level (probability of sufficiency) approach in the range of 65th to 75th percentile, adjusted for diversification."

---

## Type 4 — Classic published triangles and their published answers

### F19 — Taylor–Ashe triangle and Mack's (1993) published reserves and standard errors
- **Case type:** classic triangle; compare a learner's chain ladder and Mack s.e. with the paper.
- **Learner question:** Reproduce the chain-ladder reserve (paper: 18,681 thousand overall) and the overall standard error (paper: 13%). Which accident year has the highest percentage error, and why (paper's explanation)?
- **Source:** Mack 1993, section 4 "Examples", TABLE 1 "Run-off triangle (accumulated figures)", **page 9** (journal p. 221); TABLE 2 "Estimated reserves R_i in 1000 S" (page 9); TABLE 3 "Standard error in % of R_i" (**page 10**, journal p. 222). Quote: "In the first example we use the TAYLOR/ASHE (1983) data, which were also used by VERRALL (1990, 1991)."
- **Triangle (cumulative, units as printed — no currency stated):**

| i | C_i1 | C_i2 | C_i3 | C_i4 | C_i5 | C_i6 | C_i7 | C_i8 | C_i9 | C_i10 |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 357848 | 1124788 | 1735330 | 2218270 | 2745596 | 3319994 | 3466336 | 3606286 | 3833515 | 3901463 |
| 2 | 352118 | 1236139 | 2170033 | 3353322 | 3799067 | 4120063 | 4647867 | 4914039 | 5339085 | |
| 3 | 290507 | 1292306 | 2218525 | 3235179 | 3985995 | 4132918 | 4628910 | 4909315 | | |
| 4 | 310608 | 1418858 | 2195047 | 3757447 | 4029929 | 4381982 | 4588268 | | | |
| 5 | 443160 | 1136350 | 2128333 | 2897821 | 3402672 | 3873311 | | | | |
| 6 | 396132 | 1333217 | 2180715 | 2985752 | 3691712 | | | | | |
| 7 | 440832 | 1288463 | 2419861 | 3483130 | | | | | | |
| 8 | 359480 | 1421128 | 2864498 | | | | | | | |
| 9 | 376686 | 1363294 | | | | | | | | |
| 10 | 344014 | | | | | | | | | |

  (The same data, incremental, are in the CAS chainladder-python repository file `genins.csv`, first rows "2001,2001,357848.0 / 2002,2002,352118.0 / 2003,2003,290507.0", https://raw.githubusercontent.com/casact/chainladder-python/master/chainladder/utils/data/genins.csv — opened 2026-12-13.)
- **Published factors (page 9):** the PDF text layer reads "3.49, 1.75, 1.46, 1.174, 1.104, 1.086, i.054, i.077, 1.018". The "i" is a text-layer glitch, most likely "1" (1.054, 1.077) — confirm against the page image before printing the factors in a case.
- **Published chain-ladder reserves R_i (thousands), TABLE 2, "Chain ladder" column:** i=2: 95; i=3: 470; i=4: 710; i=5: 985; i=6: 1419; i=7: 2178; i=8: 3920; i=9: 4279; i=10: 4626; overall 18681.
- **Published standard error in % of R_i, TABLE 3, "Chain ladder" column:** i=2: 80%; i=3: 26%; i=4: 19%; i=5: 27%; i=6: 29%; i=7: 26%; i=8: 22%; i=9: 23%; i=10: 29%; overall 13%.
- Quote (pages 9–10; the reserve symbol is garbled in the text layer and is written here as R_2): "The reason for the comparatively high chain ladder standard error of 80 % for accident year 2 is the fact that the reserve [R_2] itself is very low in comparison to the other reserves".
- **UNVERIFIED (do not use):** the absolute overall standard error in currency units (often quoted elsewhere); the paper's tables give only the percentage.

### F20 — RAA triangle and Mack's published results (also reproduced by the R ChainLadder package)
- **Case type:** classic triangle with a fully published answer, ideal for Episodes 4 and 10.
- **Learner question:** Reproduce the volume-weighted factors, the IBNR (52,135) and the Mack s.e. (26,909); explain why AY 1990's CV is about 150%.
- **Sources:** (a) Mack 1994, section 6, triangle from the RAA "Historical Loss Development Study", 1991 Edition, p. 96; results table **page 30** (printed p. 130); triangle introduced on page 25 and printed on page 26 (printed pp. 125–126). The scan's OCR is poor, so copy the triangle from (b). (b) ChainLadder vignette, section on the RAA triangle and `MackChainLadder`.
- **Quote (Mack 1994, page 26):** "The above figures are cumulative incurred case losses in $ 1000."
- **Triangle (from the vignette, cumulative, $000):**

| origin | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| 1981 | 5012 | 8269 | 10907 | 11805 | 13539 | 16181 | 18009 | 18608 | 18662 | 18834 |
| 1982 | 106 | 4285 | 5396 | 10666 | 13782 | 15599 | 15496 | 16169 | 16704 | |
| 1983 | 3410 | 8992 | 13873 | 16141 | 18735 | 22214 | 22863 | 23466 | | |
| 1984 | 5655 | 11555 | 15766 | 21266 | 23425 | 26083 | 27067 | | | |
| 1985 | 1092 | 9565 | 15836 | 22169 | 25955 | 26180 | | | | |
| 1986 | 1513 | 6445 | 11702 | 12935 | 15852 | | | | | |
| 1987 | 557 | 4020 | 10946 | 12314 | | | | | | |
| 1988 | 1351 | 6947 | 13112 | | | | | | | |
| 1989 | 3133 | 5395 | | | | | | | | |
| 1990 | 2063 | | | | | | | | | |

- **Published factors (vignette `mack$f`):** 2.999 1.624 1.271 1.172 1.113 1.042 1.033 1.017 1.009 1.000 (Mack 1994 p. 26 prints the same f_k1 row: 2.999 1.624 1.271 1.172 1.113 1.042 1.033 1.017 1.009).
- **Published results (vignette `MackChainLadder(RAA, est.sigma="Mack")`; identical to Mack 1994 p. 30):**

| origin | Latest | Ultimate | IBNR | Mack.S.E | CV(IBNR) |
|---|---|---|---|---|---|
| 1981 | 18,834 | 18,834 | 0 | 0 | NaN |
| 1982 | 16,704 | 16,858 | 154 | 206 | 1.339 |
| 1983 | 23,466 | 24,083 | 617 | 623 | 1.010 |
| 1984 | 27,067 | 28,703 | 1,636 | 747 | 0.457 |
| 1985 | 26,180 | 28,927 | 2,747 | 1,469 | 0.535 |
| 1986 | 15,852 | 19,501 | 3,649 | 2,002 | 0.549 |
| 1987 | 12,314 | 17,749 | 5,435 | 2,209 | 0.406 |
| 1988 | 13,112 | 24,019 | 10,907 | 5,358 | 0.491 |
| 1989 | 5,395 | 16,045 | 10,650 | 6,333 | 0.595 |
| 1990 | 2,063 | 18,402 | 16,339 | 24,566 | 1.503 |

  Totals: "Latest: 160,987.00 / Ultimate: 213,122.23 / IBNR: 52,135.23 / Mack.S.E 26,909.01 / CV(IBNR): 0.52". Mack 1994 p. 30 row: "Overall 52135 26909 52 %".

### F21 — RAA bootstrap (one published run) for Episode 11
- **Learner question:** Your bootstrap will not match exactly (random). Compare your mean IBNR, s.e. and 75%/95% quantiles with this run and with Mack's 26,909.
- **Source:** ChainLadder vignette, `BootChainLadder(RAA, R=999, process.distr="gamma")` output. Totals copied: "Mean IBNR: 53,381 / IBNR.S.E 19,144 / Total IBNR 75%: 63,907 / Total IBNR 95%: 88,138". Note: a single simulated run; the numbers change with each run.

### F22 — CAS Loss Reserving Database (Meyers & Shi; extended by S&P for the CAS) — capstone data
- **Case type:** real Schedule P triangles with the "lower triangle" outcomes for back-testing (capstone step 8).
- **Source:** CAS LRD page. Quotes: "The earlier data sets updated on September 1, 2011 were compiled by Glenn G. Meyers, PhD, FCAS; and Peng Shi, PhD, ASA." / "Both upper and lower triangles are included so that one could use the data to develop a model and then test its performance retrospectively." / Lines include "(1) private passenger auto liability/medical; (2) commercial auto/truck liability/medical".
- **Files (links on the page):** current "PP Auto Data Set (.csv) (Updated: December 2025)" = https://www.casact.org/sites/default/files/2026-03/ppauto_pos98-07%20%281%29.csv (13,251 lines; header `GRCODE,GRNAME,AccidentYear,DevelopmentYear,DevelopmentLag,IncurredLosses,CumPaidLoss,BulkLoss,EarnedPremDIR,EarnedPremCeded,EarnedPremNet,Single,PostedReserves2007`); earlier 2011 set = https://www.casact.org/sites/default/files/2021-04/ppauto_pos.csv; commercial auto = https://www.casact.org/sites/default/files/2026-03/comauto_pos_98-07.csv.
- **Observation:** the page says the current data cover "claims of accident year 1998 – 2007 with 10 years development lag", while Step III still says "available in both Schedule P of year 1997 and subsequent years" (apparently carried over from the 1988–1997 data set). Also the PP Auto link carries "(1)" in its file name. Check the file contents before writing the capstone.

### F23 — Meyers (CAS Monograph 8): an illustrative auto triangle, its Mack result vs the actual outcome, and the "light tails" finding
- **Case type:** back-tested published triangle (commercial auto, insurer group #353), plus a published finding on Mack's model.
- **Learner question:** Mack's predicted total is 38,914 with SD 1,057; the outcome was 40,061 (86.03rd percentile). Is one outcome at the 86th percentile evidence against the model? What does Meyers conclude from 200 triangles?
- **Source:** Meyers 2019. Tables 2.1–2.3 on **page 15** (printed p. 5); Table 3.1 on **page 18** (printed p. 7); conclusions **pages 20–21** (printed pp. 9–10).
- **Quote (page 14, printed p. 4):** "The data from one of these insurers, insurer group #353 for Commercial Auto, are in Tables 2.1, 2.2, and 2.3."
- **Table 2.3 "Incurred Illustrative Loss Triangle Net of Reinsurance" (full square; upper triangle known at 1997, lower from later statements; units as printed):**

| AY \ Lag | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | Source |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1988 | 1722 | 3830 | 3603 | 3835 | 3873 | 3895 | 3918 | 3918 | 3917 | 3917 | 1997 |
| 1989 | 1581 | 2192 | 2528 | 2533 | 2528 | 2530 | 2534 | 2541 | 2538 | 2532 | 1998 |
| 1990 | 1834 | 3009 | 3488 | 4000 | 4105 | 4087 | 4112 | 4170 | 4271 | 4279 | 1999 |
| 1991 | 2305 | 3473 | 3713 | 4018 | 4295 | 4334 | 4343 | 4340 | 4342 | 4341 | 2000 |
| 1992 | 1832 | 2625 | 3086 | 3493 | 3521 | 3563 | 3542 | 3541 | 3541 | 3587 | 2001 |
| 1993 | 2289 | 3160 | 3154 | 3204 | 3190 | 3206 | 3351 | 3289 | 3267 | 3268 | 2002 |
| 1994 | 2881 | 4254 | 4841 | 5176 | 5551 | 5689 | 5683 | 5688 | 5684 | 5684 | 2003 |
| 1995 | 2489 | 2956 | 3382 | 3755 | 4148 | 4123 | 4126 | 4127 | 4128 | 4128 | 2004 |
| 1996 | 2541 | 3307 | 3789 | 3973 | 4031 | 4157 | 4143 | 4142 | 4144 | 4144 | 2005 |
| 1997 | 2203 | 2934 | 3608 | 3977 | 4040 | 4121 | 4147 | 4155 | 4183 | 4181 | 2006 |

- **Table 2.1 premium:** AY1–10: 5812 4908 5454 5165 5214 5230 4992 5466 5226 4962.
- **Table 2.2 (paid), row 1995 as printed:** "1240 2080 2607 3080 3678 2004 4117 4125 4128 4128 1997". Observation: the "2004" in lag 6 and the source year "1997" look like misprints (cumulative paid cannot fall from 3678 to 2004 and rise to 4117; the incurred table gives source 2004 for 1995). A ready-made data-validation exercise (Episode 2) — present it as "what is wrong here?", not as a fact.
- **Table 3.1 "Mack Model Output for the Incurred Illustrative Loss Triangle":** w=1..10 Estimate 3917, 2538, 4167, 4367, 3597, 3236, 5358, 3765, 4013, 3955; SD 0, 0, 3, 37, 34, 40, 146, 225, 412, 878; Outcome 3917, 2532, 4279, 4341, 3587, 3268, 5684, 4128, 4144, 4181; Total: Estimate 38914, SD 1057, CV 0.027, Outcome 40061, Percentile 86.03.
- **Quotes:** (page 20) "When we combine the outcome percentiles of all four lines, the p-p plot lies outside the KS band and we conclude that the distribution predicted by the Mack model is too light in the tails for these data." (page 21) "the Mack model has a reputation for predicting light tails in the distribution of all possible outcomes."

---

## Type 5 — Regulators' and actuarial bodies' guidance on reserving

### F24 — UAE: the six technical provisions and the appointed actuary (IA Board Decision 25 of 2014)
- **Learner question:** Map each provision in Article (1) to an IFRS 17 component (LRC/LIC, RA). Which UAE provision has no direct IFRS 17 counterpart?
- **Source:** IA FR 2014, Section 3, Article (1) "Types of Technical Provisions", **page 42 of 114**; Article (4), **page 44 of 114**.
- **Quotes:** Article (1) lists "1. Unearned Premium Reserves 2. Unexpired Risk Reserves 3. Outstanding Loss Reserves 4. Incurred But Not Reported Reserves 5. Allocated Loss Adjustment Expense and Unallocated Loss Adjustment Expense Reserves 6. Mathematical Reserves". Article (4): "The Board of Directors shall appoint an Actuary who is registered by the Authority." / "The Actuary shall review and approve the Company’s Technical Provisions, both gross and net of reinsurance."

### F25 — UAE: the regulator's own "actual versus expected" test
- **Learner question:** Perform this test on F02 (AAAIC): compare last year's reserve for 2023 and prior with this year's payments plus remaining reserve for the same years.
- **Source:** IA FR 2014, Addendum (1), "Test of credibility", **page 50 of 114** (printed). Quote: "An essential check on the credibility of the estimation exercise is to see how the claims developed during the preceding twelve months as compared to the projection and estimation made last year."

### F26 — UAE: negative IBNR and by-year estimation
- **Learner question:** An accident year shows negative IBNR (see F01 AY 2024, payments above estimate). What does the regulation require?
- **Source:** IA FR 2014, Addendum (1), **pages 48 and 50 of 114**. Quotes: "Calculation of the provision for IBNR should be done separately for each year of occurrence or year of underwriting" / "It is generally inappropriate to accept any negative values for the IBNR provision in total." / "the negative IBNR shall not be an Admissible Asset."

### F27 — PRA (UK) 2019: optimism bias, weakening case reserves, inflation gaps
- **Learner question:** Which of the four PRA findings could you detect from a paid/incurred triangle, and how?
- **Source:** PRA 2019, **page 1**: "Some firms have focussed heavily on favourable development potential in claims development, extending to optimism in the selection of Initial Expected Loss Ratios." **Page 2:** "Some claims teams’ views of annual claims inflation were 5-10% higher than allowed for within the loss ratio assumptions used in reserving, pricing and business planning".

### F28 — PRA 2019, motor: "which percentile?" (one-year vs ultimate)
- **Learner question:** A report says "reserves are held at the 75th percentile". What two different statements could that mean? (Ties to F14–F18 and Episode 10.)
- **Source:** PRA 2019, section F "Motor reserving findings", **page 6**. Quote: "Firms are expressing their reserve margin as a percentile within reports but some are failing to say whether this relates to the coming year only or the ultimate settlement of claims."

### F29 — PRA 2022: claims inflation in motor
- **Learner question:** Split motor claims inflation into drivers (the letter lists wage, car parts, court settlements, medical) and say which triangles would show each.
- **Source:** PRA 2022, **page 3**. Quotes: "Claims inflation is already evident within the settled claim data for firms writing motor and property insurance." / "Good practice includes considering the different types and drivers of inflation relevant for the business (eg wage, car parts, court settlements, medical, etc.) separately as appropriate." Page 1: "We expect high claims inflation to affect every general insurance firm".

### F30 — ASOP No. 43: say what your number is
- **Learner question:** Label each of these as an "intended measure": a chain-ladder point estimate, IFRS 17 LIC at the 75th percentile, a Solvency II best estimate.
- **Source:** ASOP 43, section 2.1 (**page 7**) and 3.4 (**page 8**). Quotes: "Actuarial Central Estimate—An estimate that represents an expected value over the range of reasonably possible outcomes." / "Examples of various types of measures for the unpaid claim estimate include, but are not limited to, high estimate, low estimate, median, mean, mode, actuarial central estimate, mean plus risk margin, actuarial central estimate plus risk margin, or specified percentile."
- Note: this is the 2007 text (updated 2011) as hosted by the CAS. Whether the ASB has since revised ASOP 43 was **not checked** — confirm the current version on actuarialstandardsboard.org before release.

---

## Type 6 — UAE motor context

### F31 — Third-party liability: property damage limit and diya
- **Learner question:** Bodily injury and death are covered at court-awarded or diya amounts, property damage is capped. Which part of a motor TPL reserve is long-tailed and why?
- **Source:** CBUAE motor brochure, "Third Party Liability Insurance Coverage", **page 3**. Quotes: "Compensation for property damages for one accident is limited to AED (2) million." / "Includes spouses, children, and parents within the limits of Diya compensation per Sharia law."

### F32 — Agency repair (severity driver)
- **Learner question:** Agency repair raises average severity for new cars. How would a growing share of agency-repair policies show up in a severity triangle?
- **Source:** CBUAE motor brochure, "Agency Repair", **page 3**. Quote: "The Insurance Company shall repair the damaged vehicle at any of the agency’s repair shops if the vehicle is one year old or less and the Insured has a Comprehensive Insurance policy per his or her contract".
- **UNVERIFIED:** the exact rule in the current unified motor policy text on the CBUAE rulebook (the rulebook refused automated reading; search-engine extracts suggest different wording about agency repair after the first years). Use the brochure wording only, cited as the brochure.

### F33 — Blood money (diya) of AED 200,000
- **Learner question:** A fatal motor accident: diya is fixed, other compensation is not. What does that mean for case reserving of fatal TPL claims?
- **Source:** The National 2019 (10 October 2019). Quote: "A directive issued by UAE President Sheikh Khalifa ordered that so-called blood money - a financial sum to be paid to families of victims by those responsible for their deaths - be set at Dh200,000, regardless of gender, in criminal courts across the Emirates." Supporting: The National 2022, quote: "In the UAE, the amount for blood money is set at Dh200,000, but the actual compensation amount is dependent on a lawyer’s ability to show and clarify to the judge the extent of the injuries caused".
- **UNVERIFIED:** the current statutory instrument that fixes the amount (sources cite different laws: a 2019 decree-law, Federal Law No. 9 of 2003, Federal Decree-Law No. 31 of 2021). The official legislation portal refused automated reading. State the amount with the newspaper citation only.

### F34 — 13-month motor policies (earning pattern)
- **Learner question:** How do you earn the premium of a 13-month policy, and what does it do to the "accident year vs policy year" split?
- **Source:** Liva motor wording, FAQ, **page 6** (printed p. 5). Quote: "A 13-month insurance period is required by the Traffic Authorities in UAE to cover for the one month registration grace period provided at the end of the 12-month registration period." The CBUAE motor brochure (page 3) also calculates total-loss compensation "on a pro rata basis for the 13-month insurance term".

### F35 — Regulated premium bands (for an expected-loss-ratio case)
- **Learner question:** For a fleet of 4-cylinder private saloons, the premium lies between AED 750 and AED 1,300 per 13 months. With an assumed loss ratio, what expected ultimate claims per vehicle feed a BF prior?
- **Source:** CBUAE motor brochure, "Schedule No. (5) Premium rate schedule", **page 6** (Minimum / Maximum, Insurance Period 13 months, AED). Copied rows: "Salon- Private 4 cylinders 750 1,300 / 6 cylinders 850 1,400 / 8 cylinders 950 1,600 / >8 cylinders 1,300 2,100"; "Motorcycle Up to 200 cc 550 1,150 / Above 200 cc 600 1,150". Quote: "The Insurance Company shall not impose or collect any additional value beyond that stipulated above except if such a decision is authorised by the CBUAE."
- Caution: the brochure does not label which cover (third-party only or comprehensive) Schedule 5 applies to; do not state it.

---

## Suggested 20-case ladder (easy → hard)

1. F31/F33 — what a motor TPL claim contains (no maths).
2. F06 — read Orient's short table; one-year development.
3. F07 — why the table is short (C28 relief).
4. F14–F18 — compare five confidence levels.
5. F10 — the sign of "changes in LIC".
6. F09 — releases by year for DIC.
7. F02 — run-off of AAAIC's 2023 reserve (F25 test).
8. F01 — transpose DIC's table into a triangle; check the casting.
9. F04/F05 — gross vs net at Al Dhafra.
10. F13 — the 2024 floods as a calendar-year effect.
11. F08 — is a 63% release plausible?
12. F20 — RAA chain ladder vs the published answer.
13. F19 — Taylor–Ashe and Mack's table.
14. F28 — "75th percentile" of what?
15. F15 — rebuild AAAIC's lognormal RA.
16. F21 — bootstrap vs Mack on RAA.
17. F23 — Meyers' triangle: find the data error, then back-test.
18. F12 — method change vs estimate change.
19. F27/F29 — inflation gaps and optimism bias.
20. F22 — capstone data choice from the CAS database.
