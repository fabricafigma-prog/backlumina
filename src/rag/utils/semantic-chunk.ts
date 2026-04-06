export function normalizeText(text: string): string {
  return text
    .replace(/\r/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function splitByStructure(text: string): string[] {
  const normalized = normalizeText(text);

  // Divide por bloques separados por doble salto de línea
  const roughBlocks = normalized
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  return roughBlocks;
}

export function semanticChunk(
  text: string,
  maxChars = 1000,
): string[] {
  const blocks = splitByStructure(text);
  const chunks: string[] = [];
  let current = '';

  for (const block of blocks) {
    const candidate = current ? `${current}\n\n${block}` : block;

    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) chunks.push(current);

      // Si un bloque individual es demasiado grande, lo cortamos como fallback
      if (block.length > maxChars) {
        for (let i = 0; i < block.length; i += maxChars) {
          chunks.push(block.slice(i, i + maxChars));
        }
        current = '';
      } else {
        current = block;
      }
    }
  }

  if (current) {
    chunks.push(current);
  }

  return chunks;
}