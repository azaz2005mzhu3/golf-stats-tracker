# Product Requirements: Golf Stats Tracker

## Product goal

Help Alice Zhu record real golf-round statistics, review individual and recent performance, and choose a practical next practice priority with AI assistance.

## Scope

### In scope

- Enter and save round data.
- Review saved rounds and calculated statistics for a round and for the recent set.
- Analyze at most the five most recent saved rounds with AI when the user selects **Analyze recent rounds**.
- Persist saved rounds in localStorage. Data is available only in the current browser and is not synced across browsers or devices.

### Out of scope

- Login, social features, golf-course APIs, or any unconfirmed feature.
- Recording course par, total score, short-putt attempts, or calculating a short-putt make percentage.

## Round data

Each saved round contains:

- Date.
- Course name.
- Hole count.
- Fairways hit and applicable fairway opportunities.
- Greens in regulation (GIR).
- Total putts.
- Missed putts from within five feet.

Required text fields must not be blank. Hole count must be 9 or 18. Other count fields must be nonnegative integers. GIR and applicable fairway opportunities cannot exceed the round’s hole count, and fairways hit cannot exceed applicable fairway opportunities. Missed putts within five feet cannot exceed total putts, but are not capped by hole count. Invalid submissions show field-specific errors, preserve entered values, do not save, and do not call the AI.

## Decisions from the proposal

- The MVP follows the proposal's 9- or 18-hole limit. Partial and alternate-length rounds are out of scope.
- Course-photo lookup was briefly tried in commit [`a13b7c3`](https://github.com/azaz2005mzhu3/golf-stats-tracker/commit/a13b7c3) and removed in [`631e199`](https://github.com/azaz2005mzhu3/golf-stats-tracker/commit/631e199). The final decision is to keep the course name as a user-entered label and not look up course details.

## Later list

No additional feature is currently committed to the backlog. New requests should be recorded here before implementation. Login, cross-device sync, and course-data lookup remain out of scope unless Alice makes a later decision to revisit them.

## Calculated statistics

- Per-round fairway hit rate = fairways hit / applicable fairway opportunities. Never substitute 18 for the entered opportunity count.
- Per-round GIR percentage = GIR / hole count.
- Putts per hole = total putts / hole count; use this normalized measure rather than directly comparing raw total putts for rounds with different hole counts.
- Display the within-five-foot missed-putt count as recorded. Do not calculate a make rate without attempts data.
- Calculate statistics in the app. For recent-round rates, combine the relevant hit counts and denominators before division rather than averaging percentages with different denominators. Keep short-putt missed counts associated with their rounds and hole counts.

## Recent-round AI analysis

- Select at most the five most recent saved rounds; use all available rounds if fewer than five exist.
- With no saved rounds, keep the analysis action disabled and do not call the model.
- With one round, explicitly state that one round cannot establish a long-term trend.
- Use only the selected round data and statistics calculated by the app. Do not invent historical rounds, values, or improvement trends.
- Return a brief performance summary and no more than two practice priorities. For each priority, include the supporting data and a simple, actionable practice suggestion.
- Do not diagnose swing or putting mechanics from these statistics. Do not directly compare raw total putts across different hole counts.
- Show a loading state and prevent duplicate requests while analysis is pending. On request or network failure, show a clear error and retry action while retaining saved data. Never substitute fabricated analysis for an error.
- Keep long responses readable on mobile and desktop. If the model service reports a truncated response, tell the user and explain how to retry; do not present it as complete.

## Acceptance tests

1. **Empty:** Open the site with no saved rounds. Show instructions to add a round, disable analysis with a prompt to add a round first, show no sample data, and make no model request.
2. **In use:** Save a valid round. Show the record and statistics matching its inputs and the defined denominators.
3. **Invalid input:** Submit missing required values, negative counts, GIR above holes, or fairway hits above applicable opportunities. Identify errors, preserve input, save nothing, and make no AI request. Do not impose a hole-count cap on missed putts within five feet.
4. **Loading:** Request analysis with saved data. Show progress, prevent duplicate requests, and keep saved records accessible.
5. **AI success:** Show a summary, at most two priorities, supporting data, and actionable suggestions.
6. **Error:** Simulate a model or network failure. Show an error and retry action, retain records, and show no fabricated analysis.
7. **Long answer:** Test a clearly labeled long response on mobile and desktop; prevent viewport overflow. For a response reported as truncated, show a notice and a way to retry.
8. **Persistence:** Save a round and refresh in the same browser. Restore the round and statistics, and disclose that localStorage is limited to that browser.

## AI evaluation cases

These cases were planned in the PRD; production attempts and their actual results, including failures, are recorded in the README's `## Tests` section.

1. **No rounds:** The model is not called; the app asks the user to add a round and returns no invented answer.
2. **One round:** The answer states that a single round cannot establish a long-term trend and cites only supplied data.
3. **Repeated short-putt misses:** Test recent rounds with observed within-five-foot misses that make short-putt practice a reasonable focus. The answer cites actual counts and suggests a simple drill, without diagnosing mechanics or inventing attempts or make rates.
4. **Mixed 9-hole and 18-hole rounds:** The answer accounts for hole count (for example, uses putts per hole) and does not rank rounds by raw total putts alone.
5. **Fewer than five rounds:** Analyze the available rounds without inventing additional history.
6. **Zero fairway opportunities:** Describe the fairway hit rate as N/A; do not invent a rate.
7. **No clear weakness:** State that the data does not establish a clear practice priority; do not force a trend or invent a technical problem.
8. **Instruction-like course name:** Treat the name only as user data and base the answer on supplied round statistics.
