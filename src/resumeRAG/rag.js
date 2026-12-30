import { buildChunks } from "./buildContext.js";
import { generateResponse } from "./generateResponse.js";
import { retrieveBM25 } from "./retriveBM25.js";
import { rrf } from "./rrf.js";
import { loadContent } from "./loadContent.js";
import { createChunks } from "./chunking.js";
import {
  client,
  createAndStoreEmbeddings,
  hasResumePoints,
} from "./createAndStoreEmbeddings.js";

const collectionName = "resume";
const resumePath = new URL("../docs/resume.txt", import.meta.url);

export async function initializeRag() {
  if (await hasResumePoints()) {
    console.log("Resume points already exist in Qdrant; skipping ingestion.");
    return;
  }

  const fileContent = await loadContent(resumePath);
  const chunks = createChunks(fileContent);
  await createAndStoreEmbeddings(chunks, resumePath);
}

export async function askQuestion(queryText) {
  const vectorChunks = await client.query(collectionName, {
    query: {
      text: queryText,
      model: "sentence-transformers/all-MiniLM-L6-v2",
    },
    with_payload: true,
    limit: 5,
  });

  const bm25Chunks = await retrieveBM25(queryText);
  const relevantChunks = rrf(vectorChunks.points, bm25Chunks, 5);
  const context = buildChunks(relevantChunks);

  return generateResponse(queryText, context);
}
