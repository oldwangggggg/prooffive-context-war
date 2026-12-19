# AI usage log

Summarized from the development conversation. No account identifiers or credentials included.

1. The user supplied three challenge descriptions and asked which could be completed most reliably. Codex compared their evaluation methods and recommended Context War because the citation score can be reproduced.
2. The user requested a development, test, deployment and upload plan. Codex produced PLAN.md and selected a dependency-free Node implementation for local reproducibility.
3. The user asked to begin implementation, then selected local commits only. Codex wrote the source, UI, synthetic fixtures and tests. No runtime LLM is used.
4. The initial minimum-proof fixture contained inconsistent grades of 7 and 8. The engine flagged uncertainty. The fixture was corrected to test duplicate equal grades while separate conflict tests were retained.
5. The additional evaluation caught "higher than 8.2" accepting 8.2. Codex added strict comparison patterns, reran the 20 cases and reran the regression suite.
6. Port 3000 was occupied. Local HTTP checks were repeated on a separate loopback port with three decision outcomes and malformed input.
7. The user requested better natural-language handling and hidden-test robustness, keeping changes local. The previous engine got 10 of 28 new decision cases right. Codex added normalization, explicit nested condition evaluation, branch and cohort extraction, and source filtering. Two regressions came from document IDs being interpreted as people. The filter now checks packet IDs. The revised engine passed all 28 and a separate set of 12 renamed cases with 30 records and varied order.

8. The user requested DeepSeek 4.1 Flash with thinking disabled (credential redacted). Codex checked official model names, implemented server-side review and local fallback, and tested synthetic waiver, correction and conflict cases. The first live run matched all four decisions and three evidence sets exactly. Offline tests uncovered registrar policy classification and nested dependency errors. Both were corrected. No private credentials are included in this log.

9. User requested larger simulations, cross-checking, shorter evidence, an upgraded demo and submission assessment, without publication. The first simulation scored 95.67 on average. All failures came from misreading “not lower than”. After normalization the regression set and 400 separately generated cases passed. Mocked model disagreements tested evidence repair. A live demo matched both engines. Browser checks confirmed a grade correction flipped the decision and reduced citations from three to two.

10. The user asked for four sequential story chapters. Codex changed the UI and checked that editing chapter two left the others unchanged. For the requested competition deployment Codex added a server-backed worker using the deterministic engine, without exporting provider credentials.
