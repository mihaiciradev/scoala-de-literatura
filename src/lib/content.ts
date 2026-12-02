export type BlockType = "paragraph" | "title" | "subtitle";
export type Block = { type: BlockType; text: string };

export const BLOCK_LABELS: Record<BlockType, string> = {
  paragraph: "Text normal",
  title: "Titlu",
  subtitle: "Subtitlu",
};

const TYPES: BlockType[] = ["paragraph", "title", "subtitle"];

/** Transformă orice valoare JSON într-o listă validă de blocuri. */
export function parseBlocks(value: unknown): Block[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((b): b is { type: unknown; text: unknown } => typeof b === "object" && b !== null)
    .map((b) => ({
      type: TYPES.includes(b.type as BlockType) ? (b.type as BlockType) : "paragraph",
      text: typeof b.text === "string" ? b.text.slice(0, 50000) : "",
    }))
    .slice(0, 500);
}

export function hasContent(blocks: Block[]) {
  return blocks.some((b) => b.text.trim().length > 0);
}

/** Primele rânduri de text, pentru descrieri scurte pe site. */
export function makeExcerpt(blocks: Block[], max = 220) {
  const text = blocks
    .filter((b) => b.type === "paragraph")
    .map((b) => b.text.trim())
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= max) return text;
  return text.slice(0, max).replace(/\s+\S*$/, "") + "…";
}

export function wordCount(blocks: Block[]) {
  return blocks.reduce((n, b) => n + (b.text.trim() ? b.text.trim().split(/\s+/).length : 0), 0);
}
