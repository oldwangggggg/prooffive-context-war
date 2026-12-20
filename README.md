# ProofFive

ATeam · Klymb Context War. English placement-policy reviewer. Node.js 24, no package dependencies. Optional DeepSeek Flash integration.

## Run in PowerShell

~~~powershell
node --test
node scripts/eval.mjs
node scripts/challenge.mjs
$env:PORT=4321
node server.mjs
~~~

Open http://127.0.0.1:4321. Select an example next to ProofFive or choose New review to start fresh. Paste fictional English records or import TXT or Markdown files. Edit D3 in the standard example, replace 7.2 with 6.5, save and select Run review. Click a source ID to locate its text. History holds the last 20 manual reviews until reload.

The comparison table explains recognized example records when their values, decision and citations agree. Other inputs display the API decision and citations without inferred comparisons. Row sources document individual facts and can differ from the evidence needed for the final decision.

In another terminal run:

~~~powershell
node scripts/smoke.mjs http://127.0.0.1:4321
curl.exe -H "Content-Type: application/json" --data-binary "@fixtures/demo.json" http://127.0.0.1:4321/api/context-war
~~~

## Contract

POST /api/context-war accepts [the example packet](fixtures/demo.json). Use nonempty string case_id, question, and documents with unique string id and English text. caseId and content are aliases. The example returns:

~~~json
{"decision":"eligible","evidence":["D1","D3","D5"]}
~~~

Other decisions are ineligible and insufficient_info. Invalid input returns 400, wrong method 405. The UI renders cited source text from the packet. Use fictional data.

## How it works and limits

The rule engine extracts CGPA, backlog counts, attendance, graduation year and school marks. It filters obvious drafts and hearsay, resolves explicit correction references by field, groups conflicting values and searches non-dominated unions of citation IDs. A failed mandatory criterion takes priority over unrelated uncertainty. Missing facts cite the rule, conflicting facts cite both sources and the rule.

The schema and uncertainty citations are provisional. Source authority, names and scopes use English patterns. Unmarked factual statements may be trusted incorrectly. Complex exceptions, ambiguous connective scope, multiple time periods, ambiguous corrections, unsupported requirements and novel wording may be misread. Boolean clauses are evaluated within each policy with parentheses and AND before OR. The parser recognizes common English backlog synonyms, batch years and a limited list of branch codes. The offline engine recognizes explicit applicant-specific registrar CGPA grants with a separate backlog requirement. Other exceptions may remain unresolved. Proofs longer than five are truncated. Without relevant sources a fallback ID satisfies the required shape only. Repeated evidence alternatives can increase search cost. The public worker limits body size to 128,000 characters and bounds proof search to 512 candidates per combination step. Adversarial cases can still exceed runtime limits.

## Checks and status

169 tests include 12 transfer cases with five seeded shuffles each, 28 base packets with four padded order variants each and a scoring test. The 20 extra synthetic cases initially scored 98 on average (19 correct decisions). After fixing strict comparison wording the same set scored 100. It is now a regression set. The 28-case language challenge improved from 10 correct decisions to 28 after tuning. These synthetic results do not estimate hidden-test accuracy. Local HTTP checks cover malformed requests, the page and 60 simultaneous three-way decisions. No official hidden cases were used.

The public worker uses the deterministic engine. DeepSeek is optional for local runs. Prebuilt components are Node built-ins and browser APIs. See [AI usage](PROMPTS.md) and [development plan](PLAN.md).

## Review modes

The local server reads DEEPSEEK_API_KEY from the environment or ignored .env file. Never commit or put a key in the browser. The X-Review-Mode request header accepts auto (default), flash or local. Automatic sends uncertain, complex, long-proof or multi-correction cases to DeepSeek. Flash requests model review directly. Local disables external requests. The question and records are sent for model review and API charges apply. Use fictional packets only. Thinking is explicitly disabled. Check the X-Review-Engine response header for the actual path. Invalid citations, malformed replies, missing key, provider errors or a 12-second timeout lead to local fallback. Exact quote checks cannot guarantee semantic correctness.

Optional paid test: node --env-file=.env scripts/live.mjs. First run: four correct decisions, three exact evidence matches, one waiver proof omitted an unnecessary grade relative to the original reference. The strict score was 91.43 on that case. Run offline tests with node --test.

## Cross-check and benchmark

When Flash returns valid citations we compare the local decision and replay its proposed evidence. For simple policies a reproducible local proof can replace redundant or incomplete model evidence. A direct conflict favors supported local numeric rules, otherwise the semantic review is retained. X-Review-Audit summarizes this heuristic. It cannot certify global minimality or eliminate model errors. UI labels are keyword hints.

Run node scripts/benchmark.mjs --save and node scripts/holdout.mjs --save to refresh the two local reports. The 1,200 regression cases and 400 separately written checks vary 22 synthetic templates, each with 30 records. Some variations differ only by order or distractors. They do not measure live model performance. See [release checklist](SUBMISSION.md).

## Competition release

[Live demo](https://prooffive-ateam.plushpeach3.chatgpt.site) · [Deployed GitHub commit and hosting revision](https://github.com/oldwangggggg/prooffive-context-war/releases/latest) · [AI log](PROMPTS.md)

POST /api/context-war on the demo origin uses the same API handler and rules as local mode. The worker bundles only the public fixtures and page. To rebuild, provide your own Sites project_id in .openai/hosting.json and run node scripts/worker.mjs. For a local demo just run node server.mjs. No external prebuilt eligibility engine or dataset was used.
