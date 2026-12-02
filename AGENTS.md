# Agent instructions

## Project scope

- Read `PROPOSAL.md`, `PRD.md`, and `DESIGN.md` before changing the product.
- Implement only the Golf Stats Tracker requirements documented there. Do not add login, social features, golf-course APIs, or other unconfirmed features.
- Preserve the current application code and data structures; inspect them before proposing changes.
- Do not add a course-image search or other unconfirmed features.

## Round data and statistics

- A round records its date, course name, hole count, fairways hit, applicable fairway opportunities, GIR count, total putts, and missed putts from within five feet.
- Validate the hole count as 9 or 18 and the other counts as nonnegative integers. Enforce GIR <= hole count, applicable fairway opportunities <= hole count, fairways hit <= applicable fairway opportunities, and short-putt misses <= total putts. Do not cap missed putts within five feet by hole count.
- Calculate statistics in the app. Use applicable fairway opportunities as the fairway-rate denominator and the round’s hole count as the GIR denominator. Compare putts across different hole counts using putts per hole, not raw total putts.
- Do not derive a short-putt make rate without attempt data.

## AI behavior

- Analyze no more than the five most recent saved rounds; use all available rounds if fewer than five exist. Do not call the model when there are no rounds.
- Use only supplied round data and app-calculated statistics. One round is not enough to claim a long-term trend.
- Responses must include a brief summary, no more than two evidence-based practice priorities, and simple actionable suggestions.
- Never invent rounds, values, or trends; diagnose swing or putting mechanics; or compare raw total putts across different hole counts.
- Do not expose AI provider secrets in browser code. The AI provider and request transport must be selected before implementing the AI integration.

## UX and tests

- Keep round records available during analysis loading and errors. Prevent duplicate in-flight analysis requests and show clear error and retry behavior.
- Do not seed fake round data or display fabricated AI output.
- Keep long responses readable on mobile and desktop. Clearly identify truncated responses and provide a retry path.
- Add focused tests for changed behavior, including the relevant state and AI evaluation cases in the planning documents. Do not report planned tests as passing without running them.
- Run the narrowest relevant tests and checks after implementation; report commands and outcomes accurately.

## Persistence

- Use localStorage for the planned MVP persistence. Disclose that data is limited to the current browser and is not synced across devices or browsers.
