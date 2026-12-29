export const loadContent = async (filePath) => {
  const { readFile } = await import("node:fs/promises");
  return await readFile(filePath, "utf8");
};
