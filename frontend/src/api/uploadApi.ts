import type { ParseResponse } from "../types/parserResponse";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3001/api";

export async function uploadFiles(resume: File, jd: File): Promise<ParseResponse> {
  const form = new FormData();
  form.append("resume", resume);
  form.append("jd", jd);

  const res = await fetch(`${API_BASE}/upload`, { method: "POST", body: form });
  if (!res.ok) throw new Error("File upload failed");

  return res.json();
}

export async function analyzeMatch(
  resumeText: string,
  jdText: string,
  resumeFileName: string
) {
  const res = await fetch(`${API_BASE}/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      resumeText,
      jdText,
      resumeFileName  // <--- REQUIRED
    }),
  });

  if (!res.ok) throw new Error("Match analysis failed");
  return res.json();
}
