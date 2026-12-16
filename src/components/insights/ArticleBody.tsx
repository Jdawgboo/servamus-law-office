import type { Block } from "@/lib/content-shared";

/** Renders structured article blocks (CMS-friendly; no raw HTML). */
export function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="prose prose--article">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h2": return <h2 key={i}>{b.text}</h2>;
          case "h3": return <h3 key={i}>{b.text}</h3>;
          case "ul": return <ul key={i}>{b.items.map((it, j) => <li key={j}>{it}</li>)}</ul>;
          case "quote":
            return (
              <blockquote key={i}>
                <p>{b.text}</p>
                {b.cite && <cite>{b.cite}</cite>}
              </blockquote>
            );
          default: return <p key={i}>{b.text}</p>;
        }
      })}
    </div>
  );
}
