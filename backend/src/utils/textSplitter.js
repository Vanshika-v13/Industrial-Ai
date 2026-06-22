export const splitText = (text, chunkSize = 800, chunkOverlap = 150) => {
  if (!text?.trim()) return [];
  const chunks = [];
  let start = 0;

  while (start < text.length) {
    let end = start + chunkSize;
    if (end < text.length) {
      const slice = text.slice(start, end);
      const lastBreak = Math.max(slice.lastIndexOf('\n'), slice.lastIndexOf('. '), slice.lastIndexOf(' '));
      if (lastBreak > chunkSize * 0.5) {
        end = start + lastBreak + 1;
      }
    }
    chunks.push(text.slice(start, end).trim());
    start = end - chunkOverlap;
    if (start >= text.length) break;
  }

  return chunks.filter(Boolean);
};

export default { splitText };
