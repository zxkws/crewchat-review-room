export function normalizeTranscript(raw) {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("Transcript must be an object");
  }

  const { task, events } = raw;
  if (!isText(task)) {
    throw new Error("Transcript task must be a non-blank string");
  }
  if (!Array.isArray(events) || events.length !== EXPECTED.length) {
    throw new Error(`Transcript must contain exactly ${EXPECTED.length} events`);
  }

  return {
    task,
    events: events.map((event, i) => {
      const [agent, role] = EXPECTED[i];
      if (event === null || typeof event !== "object" || Array.isArray(event)) {
        throw new Error(`Event ${i + 1} must be an object`);
      }
      if (event.agent !== agent || event.role !== role) {
        throw new Error(`Event ${i + 1} must be ${agent}/${role}`);
      }
      if (!isText(event.text)) {
        throw new Error(`Event ${i + 1} text must be a non-blank string`);
      }
      return { agent, role, text: event.text };
    }),
  };
}

export function remainingSteps(events, shown) {
  const total = Array.isArray(events) ? events.length : 0;
  const count = Number.isFinite(shown) ? Math.max(0, Math.floor(shown)) : 0;
  return Math.max(0, total - count);
}

const EXPECTED = [
  ["codex", "proposal"],
  ["gemini", "review"],
  ["codex", "decision"],
];

function isText(value) {
  return typeof value === "string" && value.trim() !== "";
}
