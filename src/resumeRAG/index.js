import "dotenv/config";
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

const filePath = new URL("../docs/resume.txt", import.meta.url);

if (await hasResumePoints()) {
  console.log("Resume points already exist in Qdrant; skipping ingestion.");
} else {
  const fileContent = await loadContent(filePath);
  const chunks = createChunks(fileContent);
  await createAndStoreEmbeddings(chunks, filePath);
}

// generate query embedding
const queryText = "does joel has any certifications?";

// search for similar items
const vectorChunks = await client.query("resume", {
  query: {
    text: queryText,
    model: "sentence-transformers/all-MiniLM-L6-v2",
  },
  with_payload: true,
  limit: 5,
});

const bm25Chunks = await retrieveBM25(queryText);

const relevantChuncks = rrf(vectorChunks.points, bm25Chunks, 5);

const context = buildChunks(relevantChuncks);
const response = await generateResponse(queryText, context);
console.log("Response:", response);
