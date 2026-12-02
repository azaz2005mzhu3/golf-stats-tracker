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
2. Enter the fairways hit, applicable fairway opportunities, greens in regulation, total putts, and missed putts within five feet. Use whole numbers; decimals and negative values are invalid.
3. Save the round to see its statistics and the updated recent-round summary. Edit or delete a saved round from its card.
4. Select **Analyze recent rounds** to request a practice recommendation based on up to five recent rounds.
5. Refresh the same browser to confirm saved rounds are restored. To move data to another browser or device, this MVP has no sync feature.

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

Run the automated suite with:

```text
npm test
```

**Latest run:** 2026-12-02 — 17 tests passed, 0 failed.

The automated tests cover standard 9- and 18-hole rounds; required fields; negative, decimal, and exponent-form counts; related count limits; entered fairway denominators; normalized putts; combined recent statistics; zero fairway opportunities; missing server key behavior; provider errors; text-block analysis; and empty/truncated provider responses.

### Local browser verification

On 2026-12-02, the app was checked locally with mocked analysis responses: empty and invalid-input states, saved-round calculations and persistence, loading and duplicate-request prevention, AI success, error/retry, and truncated long responses at desktop and mobile widths. The truncated-answer retry button was also verified to send a second request. All six numeric fields blocked negative signs and decimal separators during typing. The test round was removed afterward. These checks are not a human user test or live Vercel verification.

### Proposal states: live verification

The following checks ran against the Vercel production deployment after commit [`bcaf40a`](https://github.com/azaz2005mzhu3/golf-stats-tracker/commit/bcaf40a11e89d2a7aa4082f74364e3c6070cec14) on 2026-12-02. Browser UI states were exercised with intercepted test API responses; no OpenRouter request or real model output was part of these checks. The eight proposal AI examples still need evaluation against the deployed model.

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

**Status: pending.** Alice or another human tester still needs to try the updated live app while observed and without help. Record the date, tester, device/browser, attempted task, where they hesitated or got stuck, and their feedback. Do not fill in a result until the session actually happens.

**Follow-up change from the user test:** pending the real observation and any resulting fix. Add the specific commit link and explain how its change addresses the observed sticking point after that commit exists.

## Required question

During Vercel testing, the provider returned no analysis text. Instead of presenting an empty response as success, [commit `4d1530d`](https://github.com/azaz2005mzhu3/golf-stats-tracker/commit/4d1530d3f213447df9fa5ab6d888dc1cb03a36db) added support for text-block responses, limited reasoning/output, and a clear error when the provider reaches its response limit without producing an answer. The API tests cover both text-block output and the empty response-limit case. This improves the failure path; it does not replace evaluation of all eight proposal AI examples against the deployed model, which remains pending.

## What I learned

I learned to keep validation and statistics in the app rather than delegating them to AI, to keep saved records accessible through loading and failure states, and to treat a blank model response as an error rather than inventing a recommendation.
