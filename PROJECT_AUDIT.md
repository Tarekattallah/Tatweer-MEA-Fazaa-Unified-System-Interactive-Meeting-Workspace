# Project audit

## What was fixed

- Added non-interactive ESLint configuration and `typecheck` script.
- Hardened production session configuration: no hard-coded production secret, minimum secret length, secure cookies, and stricter token parsing.
- Removed production fallback admin credentials and changed the user-management UI/API to require an explicit 8+ character password.
- Scoped name-only guest entry to one current meeting and rejected invalid invitation tokens before user creation.
- Prevented clients from changing meeting IDs, invitation tokens, host ownership, and audit timestamps.
- Enforced read-only behavior for completed/archived meetings across notes, actions, participants, agendas, decisions, and presentation controls.
- Added server-side validation for note payloads, agenda items, discussion status, and estimated duration.
- Made action audit identity/timestamps server-owned and corrected pending decisions so they do not appear finalized.
- Prevented removing the meeting host and cleaned activity history during cascade deletion.
- Removed dead note-formatting code and cleaned lint issues.
- Added [ANTIGRAVITY_PROMPT.md](./ANTIGRAVITY_PROMPT.md) with a repeatable implementation prompt.

## Remaining engineering work

- `src/app/page.tsx` and `src/lib/v2Store.ts` are still large; split them into smaller feature modules/repositories before adding more epics.
- Add a full automated API/integration test runner for RBAC, invitation scoping, read-only meetings, note visibility, and Mongo/local parity.
- The application now uses a MongoDB-backed shared rate limiter when MongoDB is configured and a bounded process-local fallback for development. Add an edge/Redis limiter if the deployment needs rate limiting before the app reaches MongoDB.
- Use MongoDB in production. Local JSON fallback is now disabled by default in production and is suitable only for development/single-process demos.
- Participant visibility is now controlled by `isPublished`, meeting status, and the scheduled start/end window. Publishing freezes the complete agenda snapshots used by the participant view.
- The production build did not finish in this OneDrive workspace after several minutes with no new output. `npm run lint` and `npm run typecheck` both pass; rerun `npm run build` from a local non-synced folder if the timeout continues.
