// backend/src/services/parser/jdParser.ts

import fs from "fs";
import pdf from "pdf-parse";

export const parseJD = async (filePath: string): Promise<string> => {
  const buffer = fs.readFileSync(filePath);

  // Parse PDF job description
  if (filePath.toLowerCase().endsWith(".pdf")) {
    const parsed = await pdf(buffer);
    return parsed.text.trim();
  }

  // Parse TXT
  return fs.readFileSync(filePath, "utf-8").trim();
};
