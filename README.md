# ProofFive

Local English placement-policy reviewer. Node.js 24, no dependencies, credentials or external model calls.

## Run in PowerShell

~~~powershell
node --test
node scripts/eval.mjs
node scripts/challenge.mjs
$env:PORT=4321
node server.mjs
~~~

Open http://127.0.0.1:4321 and choose Original case, Corrected grade or Missing record. Edit the JSON and select Review case. In another terminal run:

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

The schema and uncertainty citations are provisional. Source authority, names and scopes use English patterns. Unmarked factual statements may be trusted incorrectly. Complex exceptions, ambiguous connective scope, multiple time periods, ambiguous corrections, unsupported requirements and novel wording may be misread. Boolean clauses are evaluated within each policy with parentheses and AND before OR. The parser recognizes common English backlog synonyms, batch years and a limited list of branch codes. Policies mentioning waivers are conservatively unresolved. Proofs longer than five are truncated. Without relevant sources a fallback ID satisfies the required shape only. Repeated evidence alternatives can increase search cost. Do not expose as a public service without input complexity limits and additional validation.

## Checks and status

153 tests include 12 transfer cases with five seeded shuffles each, 28 base packets with four padded order variants each and a scoring test. The 20 extra synthetic cases initially scored 98 on average (19 correct decisions). After fixing strict comparison wording the same set scored 100. It is now a regression set. The 28-case language challenge improved from 10 correct decisions to 28 after tuning. These synthetic results do not estimate hidden-test accuracy. Local HTTP checks cover malformed requests, the page and 60 simultaneous three-way decisions. No official hidden cases were used.

Local only, no public deployment or remote repository. Prebuilt components are Node built-ins and browser APIs. See [AI usage](PROMPTS.md) and [development plan](PLAN.md).
