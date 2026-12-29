# Review process — 1 writer, 3 reviewers, 2 rounds, then publish (owner, 2026-12-24; reduced from 3 rounds to 2 because of the large number of papers)

Starts when the collection phase is done (owner decides). Until then the publish gate is OFF.

## Roles (separate worker sessions — a reviewer never reviews its own writing)
- **Writer** — writes/revises the paper page (v3 freestyle `article` + figures, equations, results tables).
- **Reviewer A — Facts**: every number, claim, equation and caption checked against the paper text
  (.cache/texts/<arxiv-id>.txt); quote the paper sentence as evidence.
- **Reviewer B — Understanding**: reads as a first-year PhD student; flags gaps in the logic, undefined
  symbols, jumps, jargon, anything they could not re-explain.
- **Reviewer C — Math, code, figures, rendering**: equations correct and rendered, pseudocode runs/matches,
  figures cropped cleanly with VERBATIM captions, page renders (snap + look).

## Files
```
data/reviews/<paper-id>/status.json        {"stage": "draft|review|published|blocked", "round": 0-2, "history": [...]}
data/reviews/<paper-id>/r<k>-<A|B|C>.json  {"reviewer": "A", "round": k, "verdict": "approve|revise",
                                            "issues": [{"where": "<field or article heading>", "problem": "...",
                                                        "evidence": "<quote from the paper>", "fix": "..."}],
                                            "scores": {"accuracy": 1-5, "clarity": 1-5, "logic": 1-5, "visuals": 1-5}}
data/reviews/<paper-id>/r<k>-response.json {"round": k, "fixed": [...], "declined": [{"issue": "...", "why": "..."}]}
```
All of it is loaded into the DB (`reviews` table) by tools/db_sync.py.

## Flow
1. Writer finishes → stage "review", round 1.
2. Round k: A, B, C review independently (no reading each other's files) → writer fixes every issue
   or explains why not (r<k>-response.json) → round k+1.
3. After round 2: publish only if all three reviewers' round-2 verdicts are "approve"; otherwise "blocked"
   (coordinator decides).
4. Publish gate: when `data/PUBLISH_GATE` exists, tools/build_dist.sh deploys only papers whose
   status.json stage is "published".
