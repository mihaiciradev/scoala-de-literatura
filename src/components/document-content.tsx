import type { Block } from "@/lib/content";

/** Afișează conținutul unui document (text normal, titluri, subtitluri). */
export function DocumentContent({ blocks }: { blocks: Block[] }) {
  return (
    <div className="prose-literary">
      {blocks.map((b, i) => {
        if (!b.text.trim()) return null;
        if (b.type === "title") return <h2 key={i}>{b.text}</h2>;
        if (b.type === "subtitle") return <h3 key={i}>{b.text}</h3>;
        return <p key={i}>{b.text}</p>;
      })}
    </div>
  );
}
