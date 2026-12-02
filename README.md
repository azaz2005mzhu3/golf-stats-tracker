# Golf Stats Tracker

Golf Stats Tracker is for **Alice Zhu**, who wants to record real golf-round statistics after each round, review her performance, and choose a practical next practice priority.

## Live link

The live Vercel deployment will be added here after it is published. The app uses a server-side API route, so it must be deployed on Vercel rather than run as a secret-free static GitHub Pages page.

## What it does

- Add, edit, and delete golf rounds.
- Search Wikimedia Commons for a possible course photo while entering a course name; show the source and available attribution without blocking round entry if no image is found.
- Record date, course, hole count, fairways hit and applicable opportunities, GIR, putts, and missed putts from within five feet.
- Review per-round statistics and combined recent-round statistics.
- Request AI analysis of at most the five most recent rounds.
- Keep saved rounds visible during loading and analysis errors.

Rounds are saved only in the current browser's localStorage and are not synced across browsers or devices.

## Run locally

```text
npm install
npm run dev
```

For local AI analysis, run through Vercel:

```text
npx vercel dev
```

Set `OPENROUTER_API_KEY` only in Vercel environment settings or your local shell. Do not place it in browser code or commit it.
Set `OPENROUTER_MODEL` optionally; the server defaults to `deepseek/deepseek-v4.1-flash-1017`.

## Frameworks and libraries

- **Vanilla HTML, CSS, and JavaScript**: application UI and browser behavior, with no runtime framework dependency.
- **Node.js test runner**: built-in `node:test` unit tests for validation and statistics.
- **Vercel Serverless Functions**: server-side AI request transport and secret handling.
- **serve** pinned at `14.2.4`: local static-file preview.

## Tests

Tests cover valid and invalid round validation, arbitrary positive hole counts, the without-attempt short-putt rule, entered-denominator fairway rates, normalized putts, combined recent statistics, and zero fairway opportunities.

Run:

```text
npm test
```

Unit test result on 2026-12-01: 6 tests passed.

## User test

Pending: the named person must try the live link while watched without help, identify a sticking point, and trigger a follow-up commit.

## Required question

Pending final verification: identify a specific commit where AI output was rejected or verified, explain what changed and why, and point to that commit.

## What I learned

I learned to keep the app's validation and calculations separate from AI output, keep records visible during loading and failure, and make the model receive only supplied data and app-calculated statistics.
