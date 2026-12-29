# NBA Edge

Daily NBA prop picks from a blended model (Sam The Model Man's projections, used with his permission, plus a shot-zone data model), a graded record, and a parlay builder.

- Open `index.html` (GitHub Pages serves it). No build step.
- Data: `data/YYYY-MM-DD/picks.json`, dates in `data/dates.json`, record log in `data/record.json`.
- Grading: after games finish, add `data/YYYY-MM-DD/results.json` as `{"<leg id>":"W"|"L"|"V"}`; the Record tab computes hit rates by tier, prop and price band.
- Tickets and the daily limit are stored in the visitor's own browser only.
- Local preview: `python3 -m http.server`.

For research only. 21+. Help line: 1-800-GAMBLER.
