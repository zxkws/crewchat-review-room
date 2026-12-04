# Crewchat Review Room

Two separately run coding agents review the same engineering task through three visible stages: Codex proposal → Gemini review → Codex decision. The reviewer points out problems and proposes tests; nothing is applied automatically.

## Run it

- Run `npm start` and open http://127.0.0.1:8080 in any modern browser. Reveal the three steps to see an explicitly labeled illustrative example. No account is required to use the browser demo.
- To capture a new room, use Node.js 22+ with the official `codex` and `gemini` CLIs installed and signed in. Run `npm run capture -- "Describe a non-sensitive engineering task"`. This sends that task and the preceding public-safe messages to the two providers and may consume your own model quota. It does not run in your project directory or write source code.
- Load the resulting `room.json` via **Load room JSON**. The app reads it locally. `room.json` is excluded from Git by default; review any transcript before sharing it.
- `npm test` verifies ordering, exact context handoff, and failure behavior without calling either model.

Built-in example content is illustrative, not presented as a real model session. The browser UI replays saved output, not live streams. The local runner uses a fixed three-step workflow; model text is never evaluated as a command.

## Kiro development

Kiro CLI 3.4.0 generated the transcript validation module from the review-room requirements. The browser uses it to check the three roles in order, reject blank responses, and discard fields outside the transcript format. The tests check these properties independently. See the versioned requirements under `.kiro/specs/review-room`.
