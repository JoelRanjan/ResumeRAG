import { askQuestion, initializeRag } from "./rag.js";

await initializeRag();
const queryText = "does joel has any certifications?";
const response = await askQuestion(queryText);
console.log("Response:", response);
