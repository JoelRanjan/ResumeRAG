# Resume RAG

A small React chat interface for asking questions about the resume. The browser
sends questions to a local Node API, which retrieves resume context from Qdrant
and returns an answer from the LLM. API credentials stay on the server.

## Run locally

1. Make sure `.env` contains `OPENAI_API_KEY`, `QDRANT_HOST`, and
   `QDRANT_API_KEY`.
2. Install dependencies with `npm install`.
3. Start the API and initialize the resume index:

   ```sh
   npm run dev:server
   ```

4. In a second terminal, start the React app:

   ```sh
   npm run dev
   ```

5. Open the local URL printed by Vite (usually `http://127.0.0.1:5173`).

The API listens on `http://127.0.0.1:3001` by default. Set `API_PORT` in `.env`
to change the API port. To create a production frontend bundle, run
`npm run build`.

## Deploy to Vercel

The Vercel function is in `api/ask.js`; it serves `POST /api/ask`. Import this
Git repository into Vercel and use the Vite defaults: `npm run build` and
`dist`. Add `OPENAI_API_KEY`, `QDRANT_HOST`, and `QDRANT_API_KEY` as server-side
environment variables for each Vercel environment you use. `API_PORT` is only
needed for the local server.

The `vercel.json` configuration includes the resume text file used by BM25 in
the serverless function. Keep the resume indexed in Qdrant before deploying;
the function also checks and initializes the index when a new instance starts.
