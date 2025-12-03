// backend/src/services/parser/pdfParser.ts

import fs from "fs";
import pdf from "pdf-parse";

export const parsePDF = async (filePath: string): Promise<string> => {
  const buffer = fs.readFileSync(filePath);

  // PDF case
  if (filePath.endsWith(".pdf")) {
    const parsed = await pdf(buffer);
    return parsed.text.trim();
  }

  // TXT fallback
  return fs.readFileSync(filePath, "utf-8");
};
