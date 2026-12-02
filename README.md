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

**Latest run:** 2026-12-02 — 16 tests passed, 0 failed.

The automated tests cover standard 9- and 18-hole rounds; required fields; negative, decimal, and exponent-form counts; related count limits; entered fairway denominators; normalized putts; combined recent statistics; zero fairway opportunities; missing server key behavior; provider errors; text-block analysis; and empty/truncated provider responses.

### Local browser verification

On 2026-12-02, the app was checked locally with mocked analysis responses: empty and invalid-input states, saved-round calculations and persistence, loading and duplicate-request prevention, AI success, error/retry, and truncated long responses at desktop and mobile widths. All six numeric fields also blocked negative signs and decimal separators during typing. The test round was removed afterward. These checks are not a human user test or live Vercel verification.

### Proposal states: live verification

The following checklist is for the Vercel URL above. The source changes in this working copy have not yet been deployed, so these live checks must be completed against the updated deployment. Unit tests are not a substitute for these UI checks.

| Proposal state | Live result |
| --- | --- |
| Empty | Pending: confirm no sample rounds appear, entry is available, and analysis is disabled. |
| In use | Pending: save a valid round and check its displayed statistics and denominators. |
| Invalid input | Pending: try missing, negative, decimal, and relationally invalid values; confirm errors, preserved input, and no save or AI request. |
| Loading | Pending: start analysis, try a duplicate request, and confirm the saved rounds remain visible. |
| AI success | Pending: verify the summary, no more than two evidence-based priorities, actionable suggestions, and single-round caveat. |
| Error | Pending: simulate a provider/network failure; verify saved rounds remain and retry is available. |
| Long answer | Pending: verify long text wraps on mobile and desktop, and truncation is labeled with a retry path. |
| Persistence | Pending: save a round, refresh the same browser, and verify it remains with its statistics. |
| No key | Automated API check passes; pending live UI confirmation of a safe configuration message without a secret. |
| Signed out | Not applicable: this MVP has no sign-in or signed-out state. |

## User test

**Status: pending.** Alice or another human tester still needs to try the updated live app while observed and without help. Record the date, tester, device/browser, attempted task, where they hesitated or got stuck, and their feedback. Do not fill in a result until the session actually happens.

**Follow-up change from the user test:** pending the real observation and any resulting fix. Add the specific commit link and explain how its change addresses the observed sticking point after that commit exists.

## Required question

During Vercel testing, the provider returned no analysis text. Instead of presenting an empty response as success, [commit `4d1530d`](https://github.com/azaz2005mzhu3/golf-stats-tracker/commit/4d1530d3f213447df9fa5ab6d888dc1cb03a36db) added support for text-block responses, limited reasoning/output, and a clear error when the provider reaches its response limit without producing an answer. The API tests cover both text-block output and the empty response-limit case. This improves the failure path; it does not replace evaluation of all eight proposal AI examples against the deployed model, which remains pending.

## What I learned

I learned to keep validation and statistics in the app rather than delegating them to AI, to keep saved records accessible through loading and failure states, and to treat a blank model response as an error rather than inventing a recommendation.
