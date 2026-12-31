# Project guide

## Purpose

Eudaimon organizes development goals around needs and connects them to concrete opportunities in games. The catalog is a starting map. Add, split or rename needs as experience reveals gaps. The domains overlap and the list is not exhaustive.

## Domains

| Domain | Focus |
| --- | --- |
| Emotional | Awareness of feelings, setbacks and responses to pressure |
| Intellectual | Attention, memory, reasoning, planning and decisions |
| Physical | Timing, coordination and precision of game inputs |
| Motivation and enjoyment | Interest, initiation, curiosity and personally satisfying activity |
| Social | Interaction, cooperation and competitive encounters |
| Creative | Experimentation, expression and exploration |
| Self-management | Goals, pacing, breaks and reflection |

The physical domain currently describes input performance. Activities that develop strength, endurance or mobility would require a separate activity catalog and appropriate safety considerations.

## Understand the links

Each game can link to several needs, and each need can link to several games. A primary link identifies a central reason to consider the game. A secondary link identifies an additional opportunity, sometimes dependent on a mode or a deliberate practice choice. Every link includes a rationale.

These are editorial hypotheses about gameplay. They are not validated measures of cognitive or emotional improvement. In particular, a better game score does not establish improvement in ADHD, anhedonia, fitness or daily functioning. Seek appropriate professional advice for health concerns.

## Choose a session

1. Select one need that matters today.
2. Open a related game and read the reason for the link.
3. Choose a bounded experiment, such as one chart, round or run.
4. Notice enjoyment, effort and frustration. Stop or adjust the activity if it becomes uncomfortable.
5. Decide whether to repeat, change or leave the activity.

For variable attention or low enjoyment, a very small starting step and a clear stopping point can reduce friction. Enjoyment is worth noticing even when performance does not improve. No streak or daily minimum is required.

## Read the queue

| Status | Meaning |
| --- | --- |
| Playing | An activity already in use |
| Next | A suggested near-term trial |
| Consider | An option for later exploration |

Queue order within each status is editable. The initial queue reflects the stated current games and suggested trials. Suggestions remain provisional until tried.

## Maintain the catalog

The source of truth is [catalog.json](catalog.json). Keep IDs stable when editing names because other records refer to them.

- Add a domain to `domains` with an ID, name and description.
- Add a need to `needs` with an ID, domain ID, name and description.
- Add a game to `games` with an ID, title, HTTPS source, practice idea and one or more links.
- Each link has a need ID, a primary or secondary role, and a specific reason.
- Add a queue entry with a game ID, status and note if the game belongs in the queue.
- Run `node tools/catalog.mjs --write` from the repository root, then run `node --test` and `node tools/catalog.mjs --check`.

Use official game pages or publisher listings for sources when available. A source describes the game and does not validate a development outcome. Unmapped needs remain visible so future additions can address gaps.

## Optional private reflection

Keep any session records in a private location. A brief entry can include the date, game, chosen need, activity, enjoyment, effort, frustration and whether to repeat it. Qualitative notes are enough. Avoid publishing health details, identifying information or private reflections in this repository.
