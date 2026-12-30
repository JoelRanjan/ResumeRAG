import "dotenv/config";
import { askQuestion, initializeRag } from "../src/resumeRAG/rag.js";
import { validateQuestion } from "../src/resumeRAG/validateQuestion.js";

const maxBodyBytes = 4096;
let initialization;

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify(payload));
}

function initializeOnce() {
  if (!initialization) {
    initialization = initializeRag().catch((error) => {
      initialization = undefined;
      throw error;
    });
  }
  return initialization;
}

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    sendJson(response, 405, { error: "Use POST to ask a question." });
    return;
  }

  try {
    const contentLength = Number(request.headers["content-length"]);
    if (Number.isFinite(contentLength) && contentLength > maxBodyBytes) {
      sendJson(response, 413, { error: "Request body is too large." });
      return;
    }

    let body = request.body;
    if (typeof body === "string" || Buffer.isBuffer(body)) {
      try {
        body = JSON.parse(body.toString());
      } catch {
        sendJson(response, 400, { error: "Request body must be valid JSON." });
        return;
      }
    }

    if (Buffer.byteLength(JSON.stringify(body ?? null)) > maxBodyBytes) {
      sendJson(response, 413, { error: "Request body is too large." });
      return;
    }

    const question = validateQuestion(body);
    await initializeOnce();
    const answer = await askQuestion(question);
    sendJson(response, 200, { answer });
  } catch (error) {
    if (error.statusCode) {
      sendJson(response, error.statusCode, { error: error.message });
      return;
    }

    console.error("RAG request failed:", error);
    sendJson(response, 500, {
      error: "Unable to answer right now. Please try again later.",
    });
  }
}
