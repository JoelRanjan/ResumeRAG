export const createChunks = (text) => {
  const chunks = [];
  let section = "";
  let entry = "";
  let contentLines = [];

  const flush = () => {
    const content = contentLines.join(" ").replace(/\s+/g, " ").trim();
    contentLines = [];

    if (content) {
      chunks.push([section, entry, content].filter(Boolean).join("\n"));
    }
  };

  for (const line of text.split(/\r?\n/)) {
    const heading = line.match(/^(#{1,3})\s+(.+?)\s*$/);
    if (!heading) {
      contentLines.push(line);
      continue;
    }

    flush();
    const level = heading[1].length;
    if (level === 1) {
      section = "";
      entry = "";
    } else if (level === 2) {
      section = heading[2];
      entry = "";
    } else {
      entry = heading[2];
    }
  }

  flush();
  return chunks;
};
