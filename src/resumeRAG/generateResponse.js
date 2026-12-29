import OpenAI from "openai";
import "dotenv/config";

const client = new OpenAI();

export async function generateResponse(queryText, context) {
  const response = await client.responses.create({
    model: "gpt-6-luna",
    instructions:
      "You are a helpful analysis assistant. Use the provided context to answer the user's question. If the context does not contain relevant information, respond with 'I don't know.'. Be precise and concise in your answer.",
    input: `Context: ${context}\n\nQuestion: ${queryText}`,
  });

  return response.output_text;
}
