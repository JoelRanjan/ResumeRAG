import { BM25 } from "okapibm25";
import { loadContent } from "./loadContent.js";
import { createChunks } from "./chunking.js";

export const retrieveBM25 = async (query) => {
  const filePath = new URL("../docs/resume.txt", import.meta.url);

  const fileContent = await loadContent(filePath);

  const chunks = createChunks(fileContent);

  const bm25 = new BM25(chunks);

  const results = bm25.search([query], { limit: 5 });

  return results.map(({ index, document, score }) => ({
    // Qdrant points use 1-based IDs; BM25 indexes are 0-based.
    id: index + 1,
    payload: {
      paragraphIndex: index + 1,
      text: document,
    },
    score,
  }));
};
