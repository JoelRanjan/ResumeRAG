import "dotenv/config";
import { createServer } from "node:http";
import { askQuestion, initializeRag } from "./src/resumeRAG/rag.js";
import { validateQuestion } from "./src/resumeRAG/validateQuestion.js";

const port = Number(process.env.API_PORT) || 3001;
const maxBodyBytes = 4096;

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(payload));
}

async function readJsonBody(request) {
  const chunks = [];
  let totalBytes = 0;
  let isTooLarge = false;

  for await (const chunk of request) {
    totalBytes += chunk.length;
    if (totalBytes > maxBodyBytes) {
      isTooLarge = true;
      chunks.length = 0;
      continue;
    }
    if (!isTooLarge) chunks.push(chunk);
  }

  if (isTooLarge) {
    const error = new Error("Request body is too large.");
    error.statusCode = 413;
    throw error;
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    const error = new Error("Request body must be valid JSON.");
    error.statusCode = 400;
    throw error;
  }
}

const server = createServer(async (request, response) => {
  const pathname = new URL(request.url, `http://${request.headers.host}`).pathname;

  if (pathname !== "/api/ask") {
    sendJson(response, 404, { error: "Not found." });
    return;
  }

  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    sendJson(response, 405, { error: "Use POST to ask a question." });
    return;
  }

  try {
    const body = await readJsonBody(request);
    const question = validateQuestion(body);
    const answer = await askQuestion(question);
    sendJson(response, 200, { answer });
  } catch (error) {
    if (error.statusCode) {
      sendJson(response, error.statusCode, { error: error.message });
      return;
    }

    console.error("RAG request failed:", error);
    sendJson(response, 500, { error: "Unable to answer right now. Please try again later." });
  }
});

try {
  await initializeRag();
  server.listen(port, "127.0.0.1", () => {
    console.log(`Resume RAG API listening at http://127.0.0.1:${port}`);
  });
} catch (error) {
  console.error("Unable to initialize the RAG service:", error);
  process.exitCode = 1;
}
