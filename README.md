# Sumrush

[Start practicing](https://knn-07.github.io/sumrush/) · [Explore the firm guide](https://knn-07.github.io/sumrush/#guide)

Sumrush is a mental math trainer for quant interviews. Choose a drill, start the clock and review worked solutions after the round. All questions are generated locally.

## Offline practice

Open [Sumrush](https://knn-07.github.io/sumrush/) online once and let it finish loading. You can then reopen it offline in the same browser or install it using **Install app** or **Add to Home Screen**. All six drills, stats, session history, reviews and the firm guide work offline. External links in the guide need a connection.

## Practice modes

| Drill | What to practice |
| --- | --- |
| Sprint | Type the answer to advance instantly. Choose the operations, number ranges and a duration from 30 seconds to 10 minutes. |
| 80 in 8 | Answer 80 multiple-choice arithmetic questions in 8 minutes, including fractions, decimals and signed numbers. |
| 75 in 10 | Work through 75 mixed calculations in 10 minutes, including percentages and large products. |
| Sequences | Find the next term using differences, ratios, alternating steps or previous terms. |
| Estimation | Pick the closest of four numbers. |
| Probability | Calculate odds and expected net gains for coins, cards, dice and bets. |

Press **Enter** on the practice page to begin. In multiple-choice rounds, use **1–4** or select an answer. **Space** skips a question and **Esc** pauses or resumes. On touchscreens, use the on-screen buttons.

## Where the drills come from

- [Zetamac](https://arithmetic.zetamac.com/) inspired Sprint’s two-minute default and inverse operations. [Maven Securities](https://www.mavensecurities.com/emerging-talent/) recommends timed practice on Zetamac.
- [Flow Traders](https://www.flowtraders.com/careers/job-description/8094581) specifies 75 questions in 10 minutes for a New York graduate trader role. Its [graduate guide](https://www.flowtraders.com/careers/graduates) also mentions sequences.
- An [Optiver candidate](https://www.interviewquery.com/guides/optiver-quantitative-analyst/experiences/10058) described an 80-question speed round. Assessments vary by role, office and recruiting cycle.
- [Da Vinci](https://davincitrading.com/faq/) mentions approximation. [Jane Street](https://www.janestreet.com/probability-markets/) covers probability and expected value.

The [firm guide](./guide.js) links to additional firm publications and reported experiences. These are independent exercises with original questions and scoring. No employer endorses them or sets a passing score for them.

## Scoring and privacy

A correct answer earns one point. Skips and incorrect selections earn zero. Sprint accepts corrections while you type. Accuracy counts skips as misses and excludes questions you never reached. Personal bests compare completed rounds using the same drill, duration and Sprint settings. Early finishes and retries cannot set records.

**Stats → Average score** shows the mean number of correct answers per completed round over the last 7 calendar days (including today) and the last 10 attempts. Change either number to adjust the window. Both averages use the available saved rounds across all drills and exclude early finishes and retries. Select **Current setup only** to match your practice settings.

**Score trend** shows up to 70 completed rounds, grouped by counting back from the newest. The rightmost point averages the latest 10 scores, the next point to its left averages the previous 10, and so on. A group with fewer than 10 rounds is marked **Partial**. Select a point to see its scores, newest first. The graph follows **Current setup only** and keeps groups of 10 when you change the averages above it.

**History** shows 10 sessions per page, newest first. Use the arrows or choose a page above or below the list. Answer reviews are available for up to 10 recent sessions.

This browser stores up to 2 MB of history. When a new session would exceed that limit, the oldest sessions are removed first. **History → Clear history** removes all saved sessions and personal bests from this browser and keeps your settings. No sign-in, server-side results, analytics or external assets are required.

## Local use and development

Open [index.html](./index.html) in a modern browser. The site uses plain HTML, CSS and JavaScript, including locally hosted assets. GitHub Pages serves the root of the main branch.

To test installation and offline access, serve the project over HTTPS or on localhost. When changing cached files, bump the cache version in [sw.js](./sw.js) and add any new runtime assets to its file list. Close all Sumrush tabs and windows after an update downloads to activate it.

The Open Graph and X card tags in [index.html](./index.html) use absolute GitHub Pages URLs. Update them if the site moves.

Run the tests with Node.js 20 or newer.

```sh
node --test
```

- [engine.js](./engine.js) generates prompts, distractors, solutions and explanations.
- [app.js](./app.js) handles practice, timing, keyboard input and local history.
- [stats.js](./stats.js) calculates average scores from saved rounds.
- [icons.js](./icons.js) contains the interface icons and pixel art for each mode.
- [DM Sans](./assets/OFL.txt) is distributed under the SIL Open Font License. The night lake panorama was generated for Sumrush using OpenAI image generation.
