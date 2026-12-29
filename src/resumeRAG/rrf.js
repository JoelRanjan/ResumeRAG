export const rrf = (vectorResults, bm25Results, limit) => {
  const fusedScores = new Map();
  const docLookup = new Map();
  const k = 60;

  // Helper to process each ranked list
  const processList = (results) => {
    results.forEach((doc, index) => {
      const rank = index + 1; // RRF uses 1-based ranking
      const rrfScore = 1 / (k + rank);

      // Accumulate score
      const currentScore = fusedScores.get(doc.id) || 0;
      fusedScores.set(doc.id, currentScore + rrfScore);

      // Store document metadata if not already saved
      if (!docLookup.has(doc.id)) {
        docLookup.set(doc.id, doc);
      }
    });
  };

  processList(vectorResults);
  processList(bm25Results);

  // Convert Map to array, attach final RRF score, and sort descending
  const fusedResults = Array.from(fusedScores.entries())
    .map(([id, score]) => ({
      ...docLookup.get(id),
      rrfScore: score,
    }))
    .sort((a, b) => b.rrfScore - a.rrfScore);

  return fusedResults.slice(0, limit);
};
