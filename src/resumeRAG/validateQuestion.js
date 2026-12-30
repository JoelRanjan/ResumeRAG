export function validateQuestion(body) {
  const question =
    body && typeof body.question === "string" ? body.question.trim() : "";

  if (!question) {
    const error = new Error("Enter a question to continue.");
    error.statusCode = 400;
    throw error;
  }
  if (question.length > 500) {
    const error = new Error("Questions must be 500 characters or fewer.");
    error.statusCode = 400;
    throw error;
  }

  return question;
}
