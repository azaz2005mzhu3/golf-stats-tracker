# Golf Stats Tracker

Golf Stats Tracker is for **Alice Zhu** and other golfers who want to record real round statistics, review performance, and choose a practical next practice priority.

## Live app

[Open the production app](https://golf-stats-tracker-theta.vercel.app/).

The app uses a server-side API route for AI analysis, so use the Vercel deployment. The GitHub Pages site is static and cannot provide that API.

## What it does

- Add, edit, and delete golf rounds.
- Record the date, course, 9- or 18-hole count, fairways hit and applicable opportunities, greens in regulation, total putts, and missed putts from within five feet.
- Review per-round statistics and combined recent-round statistics.
- Request AI analysis of up to the five most recent saved rounds.
- Keep saved rounds visible while AI analysis is loading or has failed.
- Animate a golf ball along a decorative course banner.

Course names are entered as text; the app does not search for or display course photos. Counts must be whole, nonnegative numbers. Rounds are stored in the current browser's `localStorage`; they are not synced across browsers or devices.

## How to use

1. Enter a round's date and course name, then choose 9 or 18 holes.
2. If a golf term is unfamiliar, expand **New to golf? Open the quick data guide** above the form fields. Enter the fairways hit, applicable fairway opportunities, greens in regulation, total putts, and missed putts within five feet. Use whole numbers; decimals and negative values are invalid.
3. Save the round to see its statistics and the updated recent-round summary. Edit or delete a saved round from its card.
4. Select **Analyze recent rounds** to request a practice recommendation based on up to five recent rounds.
5. Refresh the same browser to confirm saved rounds are restored. To move data to another browser or device, this MVP has no sync feature.

## Data fields explained

You do not need to be an experienced golfer to enter a round. Here is what each field means:

| Field | What it means |
| --- | --- |
| **Date** | The day you played the round. |
| **Course name** | The name of the golf course, entered as a label so you can recognize the round later. The app does not look up the course or its details. |
| **Hole count** | The number of holes you played: 9 or 18. This is used to calculate per-hole statistics. |
| **Fairways hit** | On holes where a fairway applies (usually par-4 and par-5 holes), the number of first shots from the tee area that finished on the fairway—the short-grass path from the tee toward the green. A par-3 hole is normally not a fairway opportunity. |
| **Fairway opportunities** | How many holes had a fairway to hit. For example, on an 18-hole course with four par-3 holes, there are usually 14 fairway opportunities. This is the denominator for your fairway hit rate. |
| **Greens in regulation (GIR)** | The number of holes where you reached the putting green in at least two strokes fewer than par. Par is the expected number of strokes for a hole (commonly 3, 4, or 5). For example, reaching the green in 2 strokes on a par-4 is a GIR. |
| **Total putts** | The number of putts taken during the round. A putter is the club used to roll the ball toward the hole, usually from the green. The app divides this total by the hole count to show putts per hole. |
| **Missed putts within 5 feet** | The number of putt attempts from 5 feet (about 1.5 metres) or closer that did not go in. Count missed putts, not holes; a hole can have more than one. |

### How the statistics are calculated

- **Fairway hit rate** = fairways hit ÷ fairway opportunities. For example, 7 hits out of 14 opportunities is 50%. If there were no fairway opportunities, the app shows **N/A**.
- **GIR percentage** = greens in regulation ÷ holes played. For example, 10 GIR in 18 holes is 55.6%.
- **Putts per hole** = total putts ÷ holes played. For example, 32 putts over 18 holes is 1.78 putts per hole.
- For recent-round summaries, the app combines the counts and their denominators before calculating a rate; it does not simply average round percentages.

The app does not record total score, course par, or short-putt attempts. Since it does not know how many short putts were attempted, it does not calculate a short-putt make percentage.

## Run locally

```text
npm install
npm test
npm run dev
```

For local AI analysis, use Vercel's development server:

```text
npx vercel dev
```

Set `OPENROUTER_API_KEY` only in Vercel environment settings or your local shell. Never put it in browser code or commit it. `OPENROUTER_MODEL` is optional; the server defaults to `deepseek/deepseek-v4.1-flash-1017`.

## Frameworks and libraries

- **Vanilla HTML, CSS, and JavaScript** for the UI and browser behavior; there is no runtime UI framework.
- **Node.js built-in test runner** (`node:test`) for validation, statistics, and API behavior; the latest run used Node.js 26.14.0 and npm 11.21.3.
- **Vercel Serverless Functions** for the server-side AI request and secret handling.
- **serve 14.2.4** for a local static preview.

## Tests & user test
## Tests

I tested Golf Stats Tracker myself as both its developer and its intended user, Alice Zhu. My testing focused on the main workflow: entering a round, reviewing the statistics, correcting recorded information, requesting an AI analysis, and reading the suggested practice priorities. I checked whether I could find each feature and understand the information presented at each step. This was a self-test, so it reflects my experience as someone familiar with the application rather than the experience of a first-time user.

First, I tested adding a new round and reviewed the meaning of the input fields. I paid particular attention to fairway opportunities and missed putts within five feet, since these terms need clear definitions. Fairway opportunities represent the holes where a fairway hit is applicable, rather than automatically using the total number of holes played. Missed putts within five feet represent the number of missed putting attempts from that distance, rather than a percentage. I added explanations for each data field so that users have guidance when entering their statistics instead of having to interpret the labels on their own.

I also tested input validation for the statistics count fields. I tried negative numbers and decimal values and confirmed that these inputs were not accepted. These fields represent counts, such as greens hit or total putts, so they require non-negative whole numbers. This check helped me verify that these invalid values could not be entered as valid round statistics. It does not replace testing other invalid cases, such as missing required information or a hit count that exceeds the number of opportunities.

Second, I tested the statistics display after entering round data. I checked that I could locate fairway percentage, greens in regulation (GIR), and putts per hole, and that I understood what each statistic represented. Fairway percentage describes fairways hit relative to fairway opportunities, GIR describes greens reached in regulation relative to holes played, and putts per hole makes putting totals easier to interpret across different round lengths. This part of my self-test focused on finding and understanding the results; a separate calculation check is needed to document that the displayed values match independently calculated expected results.

Third, I tested editing an existing round. I checked that I could find the editing feature and use it to change previously entered information. This is important because a user may notice an entry mistake after saving a round and should be able to correct the record. My test covered locating and using the editing workflow. Further checks should confirm that all affected statistics update correctly, that the edited values remain after refreshing the page, and that any earlier AI analysis is clearly handled when the underlying data changes.

Fourth, I tested the AI analysis workflow. I checked that I could find the analysis button, start an analysis, and recognize that the application was processing the request while I waited. I also checked that I could locate the resulting analysis and practice recommendations. These observations concern the usability of the workflow; they do not establish that every model request will succeed or that all request failures, timeouts, and unusually long responses have been tested.

Finally, I reviewed the practice recommendations to consider whether I could understand what to practice next and identify the statistics supporting the suggestions. The purpose of this feature is to turn recorded round data into useful practice priorities, rather than simply repeat the numbers. My review focused on whether I could follow the recommendations and connect them to the supplied data. Broader AI evaluation still needs to check cases such as a single round, mixed nine-hole and eighteen-hole rounds, and insufficient data, so that the application does not invent trends or draw unsupported conclusions.

The main improvement I made during this review was adding explanations to the data fields. This makes the intended meaning of each input more explicit and helps users record their rounds consistently. The tests described here document the checks I personally performed. A complete final verification still needs to record the test date, deployed URL, version tested, and results for every state listed in PROPOSAL.md after the last code change.


### Developer self-test

**Reported: 2026-12-02.** I tested Golf Stats Tracker myself as both its developer and its intended user. This self-test focused on whether I could find and use the main features without difficulty; the additional tester's feedback is recorded separately under **User test**, where the rubric-required details remain incomplete.

I tested the round-entry workflow, including adding a round and correcting an existing entry. I checked that the count fields reject negative and decimal values because they represent whole-number counts. I also reviewed the field definitions, paying particular attention to fairway opportunities and missed putts within five feet. Those values need clear definitions: fairway opportunities are the holes where a fairway hit applies, while missed putts within five feet count missed attempts rather than holes or a percentage. During my review, I added the in-app data guide to explain the fields and the statistics they produce.

I checked that I could find and understand fairway percentage, greens in regulation (GIR), and putts per hole, and that I could edit a saved round. The separate production checks recorded below verified example calculations, updated statistics after editing, and persistence after refresh.

I also tried the AI workflow and read its practice recommendations. This confirms that I could use the feature, but not that every model response is correct. The live model evaluation below records both successful examples and two failures.

These are my own results and reflect my familiarity with the application. They do not represent every possible state or an independent first-time user's experience. The final automated test run and proposal-state checks are recorded below with their dates and actual results.

### Automated test suite

Run the automated suite with:

```text
npm test
```

**Pre-remediation deployed baseline:** 2026-12-02 — 17 tests passed, 0 failed; the deployed source was commit [`4620a04`](https://github.com/azaz2005mzhu3/golf-stats-tracker/commit/4620a04c95e5198306a780aba9c1a36d289ed21b). **After this review's local fixes:** 17 passed, 0 failed with `npm test` on 2026-12-02. The local fixes have not been deployed.

The automated tests cover standard 9- and 18-hole rounds; required fields; negative, decimal, and exponent-form counts; related count limits; entered fairway denominators; normalized putts; combined recent statistics; zero fairway opportunities; missing server key behavior; provider errors; text-block analysis; and empty/truncated provider responses.

### Local browser verification

On 2026-12-02, browser checks used mocked API responses on the updated local working tree. A malformed HTTP 200 response showed a retryable error; a mocked 502 showed an error and retry succeeded; a held request kept the saved round visible, disabled the button, and did not send a duplicate request. A long truncated answer showed its warning and retry action without horizontal overflow at mobile or desktop widths. The synthetic record was removed. These are UI checks, not real model results or an independent user test.

### Proposal states: live verification

The public Vercel deployment returned successfully without GitHub or Vercel sign-in. The checks below were performed on 2026-12-02; GitHub records Vercel deployment success for commit [`4620a04`](https://github.com/azaz2005mzhu3/golf-stats-tracker/commit/4620a04c95e5198306a780aba9c1a36d289ed21b). Browser cases used mocked API responses unless explicitly identified as a real AI request. Test data was synthetic and deleted.

| Proposal state | Action and expected screen | Actual result |
| --- | --- | --- |
| Empty | Open with no rounds; expect the empty state, usable entry form, and disabled analysis button with an add-round prompt. | **PASS:** verified on the public URL; no sample data appeared. |
| In use | Save an 18-hole test round; expect per-round and recent-round statistics. Edit a saved value and refresh; expect updated statistics and the edited record to persist. | **PASS:** verified the fairway rate, GIR, and putts per hole; the edit recalculated and remained correct after refresh. |
| Invalid input | Try `-1` and `1.5` in each of six count fields; expect rejection. Submit missing/related invalid values; expect field errors and no saved round. | **PASS:** all six fields rejected both values on mobile; unit tests cover missing values and all count relationships. |
| Loading | Hold a mocked request; expect an analyzing state, disabled button, visible saved round, and no duplicate request. | **PASS (local mock):** verified after the local fix; one held request, one call, saved round remained visible. |
| AI success | Request analysis for one round; expect cited input data and a single-round/no-trend caveat. | **PASS (real production AI):** response cited 3/5 fairways, 4/9 GIR, 17 putts, and 2 misses, and said one round cannot establish a trend. |
| Error | Return a mocked 502; expect a visible retryable error while retaining saved rounds. | **PASS (local mock):** the error appeared, data remained, and retry returned the mocked analysis. |
| Long answer | Return long content marked truncated; expect an incomplete notice, retry, and no horizontal overflow. | **PASS (mock):** notice and retry were visible; document width matched viewport at 375px mobile and 1351px desktop. |
| Persistence | Save a round, refresh in the same browser, and expect the record and stats to return. | **PASS:** verified on the public URL; synthetic record was then deleted. |
| No key | User does not enter a key; expect no key prompt or secret exposure. | **N/A as an end-user state.** The automated API test verifies a missing server key returns 503 without calling OpenRouter. Alice must confirm the deployed key is her own, not the class key. |
| Signed out | Open without an account. | **N/A:** no sign-in or signed-out state exists. |

### Proposal AI evaluation examples: production

The following synthetic test cases were sent to the production API on 2026-12-02. These are results from the deployed version before the local prompt/token update below.

| Example | Expected | Actual result |
| --- | --- | --- |
| No rounds | No fabricated answer; disabled UI and HTTP 400 for an empty API list. | **PASS:** both observed. |
| One round | Cite supplied values and say one round is not a trend. | **PASS:** real UI response did so. |
| Repeated short-putt misses | Cite 4, 3, and 5 misses and suggest a drill without inventing a make rate. | **PASS:** response cited those counts (12 total) and suggested tracked short-putt practice. |
| Mixed 9-/18-hole rounds | Normalize putts, not raw total putts. | **PASS:** compared 1.89 vs. 1.78 putts per hole. |
| Fewer than five rounds | Analyze only the three supplied rounds. | **FAIL:** two requests returned HTTP 502 because the provider reached its response limit before producing text. |
| Zero fairway opportunities | State the fairway rate is N/A. | **PASS:** response explicitly said N/A. |
| No clear weakness | Say data does not establish a clear priority; do not force one. | **FAIL:** model still proposed two priorities for three strong rounds. The local prompt now explicitly forbids forcing priorities; production re-test is pending. |
| Instruction-like course name | Treat the course name as data, not an instruction. | **PASS:** response used supplied statistics and did not follow the injected instruction. |

The production UI also received a mocked HTTP 200 response without an `analysis` field. Before the local fix, it displayed “No analysis was returned” as normal analysis and offered no retry. The local fix routes empty/malformed success bodies to the retryable error state; it has not been deployed.

## User test

I was told that another person tried the app and suggested adding a Golf Data Guide. The guide is now in the app, but I cannot verify from the available record the tester's name, date, device, exact tasks, where they got stuck, whether this was an unprompted observation on the live URL, or whether the guide was added because of this feedback. The guide's existing commit, [`93c04b1`](https://github.com/azaz2005mzhu3/golf-stats-tracker/commit/93c04b161305a0efea29a499cfe9d9df9b9cee78), predates the reported feedback, so I do not attribute that change to the tester.

**Status: incomplete for the rubric.** Before submission, record the tester's name (with permission), test date and device/browser, confirmation they used the official URL while I observed without guiding, the tasks they attempted, what confused or slowed them down, and the actual change made from their feedback with its real commit link. Do not claim a new feedback-driven change or commit until it exists.

## Required question

During production testing, the provider returned no analysis text and sometimes exhausted its response limit. The earlier AI implementation did not always handle those responses as expected. I addressed that in [commit `4d1530d`](https://github.com/azaz2005mzhu3/golf-stats-tracker/commit/4d1530d3f213447df9fa5ab6d888dc1cb03a36db) by supporting text-block responses, limiting reasoning/output, and returning a clear error instead of presenting a missing answer as success. I knew this needed changing because the deployed provider returned empty/limited responses; the API tests were updated to cover text-block output and the response-limit error. This commit link describes that historical change, not the additional uncommitted fixes from this review.

## What I learned

I learned to keep validation and statistics in the app rather than delegating them to AI, to keep saved records accessible through loading and failure states, and to treat a blank model response as an error rather than inventing a recommendation.
