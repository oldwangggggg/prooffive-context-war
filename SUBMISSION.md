# Context War release checklist

Local candidate only. No public release has been made. Deadline from the supplied brief: Dec 20, 20:45 IST (23:15 China time).

- [x] Exercise POST /api/context-war with the demo and paired cases. Check missing facts, drafts, corrections and misleading messages.
- [x] Document request, response, prebuilt components and AI usage in README.md and PROMPTS.md.
- [ ] Confirm the organizer's exact input schema and external API rules if supplemental instructions are available. Use local mode without a provider key if external calls are disallowed.
- [ ] With permission, publish a public cloneable GitHub repository. Keep .env excluded. Check a fresh anonymous clone.
- [ ] Deploy the static page, fixtures and API function on a reachable host. The local server restricts hostnames to loopback. Configure server-side secrets only after rotating the chat-shared key and setting usage limits.
- [ ] Verify anonymous page access, report files, and POST responses against the live URL. Run node scripts/smoke.mjs with the production origin. Test Flash separately if enabled.
- [ ] Compare git rev-parse HEAD with the deployment source. Name that exact SHA in the release notes and record the live URL.
- [ ] In Your entry under the team, save the public repo, deployed URL and permanent link to PROMPTS.md at that SHA. Reopen all three links anonymously.
