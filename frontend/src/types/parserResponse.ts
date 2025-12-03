// frontend/src/types/parserResponse.ts

export interface ParsedResume {
  filename: string;
  text: string;
  chunks: string[];
  embeddings: number[][];
  pineconeIds: string[];
}

export interface ParsedJD {
  filename: string;
  text: string;
}

export interface ParseResponse {
  message: string;
  resume: ParsedResume;
  jd: ParsedJD;
}
