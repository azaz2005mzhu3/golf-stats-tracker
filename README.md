# Golf Stats Tracker

Golf Stats Tracker is for **Alice Zhu** and other golfers who want to record real round statistics, review performance, and choose a practical next practice priority.

## Live app

[Open the production app](https://golf-stats-tracker-azaz2005mzhu3.vercel.app/).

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

## Tests

### Developer self-test

**Reported 2026-12-02:** I tested Golf Stats Tracker myself as both the developer and its intended user. I checked that the statistics count fields reject negative numbers and decimal values, since these fields represent whole-number counts. I also checked that I could find and use the main features: adding a round, viewing fairway percentage, GIR, and putts per hole, editing an existing round, requesting an AI analysis, and reading the practice recommendations. During my review, I added explanations for each data field so that users can understand what each statistic means and what they should enter. These explanations are especially useful for fairway opportunities and missed putts within five feet, which need clear definitions for the recorded statistics to be meaningful.

These results reflect my own testing. They confirm the specific checks described above, rather than every possible application state. The remaining proposal-state checks and a complete automated run on the final deployed source are documented below with their actual results and dates.

### Automated test suite

Run the automated suite with:

```text
npm test
```

**Latest run:** 2026-12-02 — 17 tests passed, 0 failed.

The automated tests cover standard 9- and 18-hole rounds; required fields; negative, decimal, and exponent-form counts; related count limits; entered fairway denominators; normalized putts; combined recent statistics; zero fairway opportunities; missing server key behavior; provider errors; text-block analysis; and empty/truncated provider responses.

### Local browser verification

On 2026-12-02, the app was checked locally with mocked analysis responses: empty and invalid-input states, saved-round calculations and persistence, loading and duplicate-request prevention, AI success, error/retry, and truncated long responses at desktop and mobile widths. The truncated-answer retry button was also verified to send a second request. All six numeric fields blocked negative signs and decimal separators during typing. The test round was removed afterward. These checks are not a human user test or live Vercel verification.

### Proposal states: live verification

The following checks ran against the Vercel production deployment after commit [`93c04b1`](https://github.com/azaz2005mzhu3/golf-stats-tracker/commit/93c04b161305a0efea29a499cfe9d9df9b9cee78) on 2026-12-02. Browser UI states were exercised with intercepted test API responses; no OpenRouter request or real model output was part of these checks. The eight proposal AI examples still need evaluation against the deployed model.

| Proposal state | Live result |
| --- | --- |
| Empty | Pass: no sample rounds, entry is available, and analysis is disabled. |
| In use | Pass: saved an 18-hole test round and checked its displayed fairway/GIR denominators and putts-per-hole calculation. |
| Invalid input | Pass: negative signs and decimal separators were blocked on all six numeric fields; a 12-hole value and missing date showed field errors; an invalid edit preserved the saved round; invalid submissions sent no analysis request. Other count relationships are also covered by automated tests. |
| Loading | Pass: a held test request showed loading, kept the round visible, disabled analysis, and prevented a duplicate request. |
| AI success | Pass for UI rendering with mocked one- and two-priority responses, including the single-round caveat. Actual model-output quality remains pending. |
| Error | Pass with a mocked provider failure: saved round remained visible and retry was available. |
| Long answer | Pass with a mocked truncated response: it was labeled incomplete, the explicit retry button sent another request, and content caused no horizontal overflow at desktop or mobile test widths. |
| Persistence | Pass: the test round and statistics remained after refresh in the same browser. |
| No key | Pass with a mocked safe configuration error; the automated API test also verifies a missing server key returns 503 without calling OpenRouter. No secret was displayed. |
| Signed out | Not applicable: this MVP has no sign-in or signed-out state. |

## User test

**Status: pending; no independent user session has taken place yet.** I built this application for myself, so my own experience is documented separately under **Tests** and is not being presented as an independent user test.

Before the final submission, I will invite someone who has not worked on the project to try the [live website](https://golf-stats-tracker-azaz2005mzhu3.vercel.app/). I will ask them to use it as they normally would, while I observe quietly and do not explain the controls, define golf terms, or suggest what to click. This should show whether the form and the in-app data guide are understandable without help.

During the session, I will note the date, device and browser, the tasks the tester attempts, which tasks they complete, where they pause or seem uncertain, and any comments they make. In particular, I will observe whether they can enter a round, understand the fairway opportunities and missed-putt fields, interpret the displayed statistics, edit a saved round, and make sense of the AI practice recommendations. I will record what actually happens rather than filling in expected or invented results.

Afterward, I will review the observations and make at least one focused improvement based on a real point of confusion or difficulty. I will rerun the full test suite with `npm test` after that code change, record the actual result, and link the resulting commit below with a short explanation of how it addresses the tester's feedback.

**Observed results:** pending the independent session.

**Follow-up change and commit:** pending the observation and resulting fix.

## Required question

During Vercel testing, the provider returned no analysis text. Instead of presenting an empty response as success, [commit `4d1530d`](https://github.com/azaz2005mzhu3/golf-stats-tracker/commit/4d1530d3f213447df9fa5ab6d888dc1cb03a36db) added support for text-block responses, limited reasoning/output, and a clear error when the provider reaches its response limit without producing an answer. The API tests cover both text-block output and the empty response-limit case. This improves the failure path; it does not replace evaluation of all eight proposal AI examples against the deployed model, which remains pending.

## What I learned

I learned to keep validation and statistics in the app rather than delegating them to AI, to keep saved records accessible through loading and failure states, and to treat a blank model response as an error rather than inventing a recommendation.
