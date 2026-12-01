# Final Project Proposal: Golf Stats Tracker

## The three ideas

1. **Golf Stats Tracker:** A tool for me, Alice Zhu, or anyone who loves and plays golf, to record statistics after each golf round, compare rounds, and identify areas to practice.
2. **Study Session Planner:** A tool for me to organize assignments and exams and decide what to study based on deadlines and available time.
3. **Design Project Shortlist:** A tool for my sister, Ariel, to organize material options, prices, and links for interior design projects.

## Why not the other two

- **Study Session Planner:** Golf statistics give me a more specific problem to solve, and I can check the results using data from my own rounds.
- **Design Project Shortlist:** I would need to learn more about my sister’s current workflow and material data. For the golf tracker, I understand my own needs and can provide the data myself.

## What I am building

I am building a golf stats tracker that records round statistics, shows individual-round and recent-round statistics, and uses AI to help me decide what to practice next. The app will analyze at most the five most recent saved rounds, or all saved rounds when fewer than five are available.

## Who it is for

I am building this app for myself, Alice Zhu. After each golf round, I want to understand my performance beyond a single score and use my actual recent-round data to choose a practical next practice priority.

## What the user does

After a round, I enter the date, course name, number of holes, fairways hit and applicable fairway opportunities, greens in regulation, total putts, and the number of missed putts from within five feet. I can save the round, view each round and recent-round statistics, and select **Analyze recent rounds** to request an AI practice recommendation.

## Statistics and AI behavior

- The app calculates statistics from saved data. Fairway hit rate uses fairways hit divided by applicable fairway opportunities, not a fixed denominator of 18; when there are no applicable opportunities, the rate is shown as unavailable. GIR percentage uses GIR divided by the round’s hole count. Putts are represented per hole when comparing rounds; raw total putts from rounds with different hole counts are not directly compared.
- The AI analyzes no more than the five most recent rounds and receives only the data and calculated statistics provided by the app. With one available round, it must explicitly say that one round is not enough to determine a long-term trend.
- An AI response contains a brief performance summary, up to two practice priorities, the data supporting each priority, and simple actionable practice suggestions.
- The program calculates statistics; the AI interprets those statistics and explains practice suggestions. The AI must not invent rounds, data, or improvement trends; diagnose swing or putting mechanics from these statistics; or compare raw total putts across different hole counts.
- The app does not add login, social features, or golf-course APIs.

## Planned states and tests

### Empty
- **Design:** An empty-state view explains how to add a round. **Analyze recent rounds** is disabled and accompanied by a prompt to add a round first.
- **Action:** Open the site when no rounds have been saved.
- **Expected result:** The instructions and disabled analysis action are shown; no sample or fabricated rounds appear and no model request is made.

### In use
- **Design:** The saved round appears in the round list with its calculated statistics.
- **Action:** Save one round with valid data.
- **Expected result:** The round is listed, and its displayed statistics match the entered values and the defined denominators.

### Invalid input
- **Design:** Validation errors are shown next to the relevant inputs without clearing the form.
- **Action:** Submit missing required fields, negative values, GIR greater than the round’s hole count, or fairway hits greater than applicable fairway opportunities.
- **Expected result:** The app explains the invalid fields, preserves the entered values, does not save the round, and does not call the AI. The hole count must be a positive integer; other required counts are nonnegative integers. GIR cannot exceed holes, and fairway hits cannot exceed applicable opportunities. Missed putts within five feet have no arbitrary cap based on the number of holes.

### Loading
- **Design:** A visible analysis-in-progress state appears while saved rounds and statistics remain accessible.
- **Action:** With saved data, select **Analyze recent rounds**.
- **Expected result:** The app shows that analysis is in progress and prevents duplicate requests until it completes; the original round records remain visible.

### AI success
- **Design:** The response is presented as a brief summary followed by clearly separated practice priorities, supporting data, and suggestions.
- **Action:** Submit an analysis request and receive a normal model response.
- **Expected result:** The response contains a summary and no more than two evidence-based priorities with actionable suggestions, without unsupported claims.

### Error
- **Design:** A clear error message and retry action appear in the analysis area.
- **Action:** Simulate a model-request or network failure.
- **Expected result:** The error and retry option are shown; saved rounds remain available, and no fabricated analysis is displayed.

### Long answer
- **Design:** Long responses wrap and remain readable on mobile and desktop layouts.
- **Action:** Use a clearly labeled long-answer test response. Also test a response reported as truncated by the model service.
- **Expected result:** Text does not overflow the viewport. If a response is truncated, the app says so and explains how to retry; it does not present the truncated response as complete.

### Persistence
- **Design:** Saved rounds are restored from localStorage.
- **Action:** Save a round, then refresh the site in the same browser.
- **Expected result:** The saved round and its statistics remain. The proposal and app clearly state that localStorage data is available only in the current browser and is not synced to other browsers or devices.

## AI evaluation plan

These are planned test cases; no pass results are recorded yet.

1. **No rounds:** Verify the model is not called. A correct result keeps analysis unavailable and asks the user to add a round; it must not return a made-up summary or recommendation.
2. **One round:** Verify the answer explicitly says one round cannot establish a long-term trend. Any summary or priority must cite that round’s supplied data only.
3. **Repeated short-putt misses across recent rounds:** Use test data where the observed within-five-foot miss counts make this a reasonable practice focus. A good answer cites the actual counts, suggests a simple short-putt practice drill, and does not diagnose a mechanical cause or invent attempts/make rates.
4. **Mixed 9-hole and 18-hole rounds:** Use rounds with different hole counts and total putts. A good answer compares putts per hole or otherwise accounts for hole count, and never claims the round with fewer raw total putts was better solely for that reason.
5. **Insufficient evidence:** Use data that does not support a clear priority or causal explanation. A good answer states what cannot be concluded, limits or withholds a priority as appropriate, and does not invent a cause, missing history, or improvement trend.
