// backend/src/services/sessions.ts
const SESSIONS: Record<string, { resumeFileName?: string; createdAt: number }> = {};

export function registerSession(sessionId: string, meta: { resumeFileName?: string } = {}) {
  SESSIONS[sessionId] = { ...meta, createdAt: Date.now() };
}

export function getSession(sessionId: string) {
  return SESSIONS[sessionId];
}
