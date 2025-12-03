import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

export async function chunkResumeText(text: string) {
  // Customize chunkSize & overlap as needed
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 400,
    chunkOverlap: 50,
    
  });

  const chunks = await splitter.splitText(text);
  return chunks;
}
