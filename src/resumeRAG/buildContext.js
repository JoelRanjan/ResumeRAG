export const buildChunks = (results) => {
  return results
    .map(
      (point) =>
        `file name: resume.txt - paragraph ${point.payload?.paragraphIndex} - ${point.payload?.text || "N/A"}`,
    )
    .join("\n\n");
};
