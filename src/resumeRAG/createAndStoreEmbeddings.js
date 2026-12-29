import { QdrantClient } from "@qdrant/js-client-rest";
import "dotenv/config";

export const client = new QdrantClient({
  url: process.env.QDRANT_HOST,
  apiKey: process.env.QDRANT_API_KEY,
});

const collectionName = "resume";

const { exists } = await client.collectionExists(collectionName);
if (!exists) {
  await client.createCollection(collectionName, {
    vectors: { size: 384, distance: "Cosine" },
  });
}

export const hasResumePoints = async () => {
  const { count } = await client.count(collectionName, { exact: true });
  return count > 0;
};

export const createAndStoreEmbeddings = async (chunks, filePath) => {
  const { points: previousPoints } = await client.scroll(collectionName, {
    limit: 256,
    with_payload: false,
    with_vector: false,
  });

  const points = chunks.map((chunk, index) => ({
    id: index + 1,
    vector: {
      text: chunk,
      model: "sentence-transformers/all-MiniLM-L6-v2",
    },
    payload: {
      text: chunk,
      filePath: filePath.href,
      paragraphIndex: index + 1,
    },
  }));

  await client.upsert(collectionName, { wait: true, points });

  const currentIds = new Set(points.map(({ id }) => id));
  const staleIds = previousPoints
    .map(({ id }) => id)
    .filter((id) => !currentIds.has(id));
  if (staleIds.length > 0) {
    await client.delete(collectionName, { points: staleIds, wait: true });
  }
};
