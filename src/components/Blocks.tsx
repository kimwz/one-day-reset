import { useI18n } from "../i18n/context";
import type { Block } from "../types";
import { SOURCE_TITLE, SOURCE_URL } from "../types";

export function SourceLink({ children }: { children?: string }) {
  const { catalog } = useI18n();
  return (
    <a href={SOURCE_URL} target="_blank" rel="noreferrer">
      {children ?? `Dan Koe, “${SOURCE_TITLE}”`}
      <span className="sr-only"> ({catalog.ui.newTab})</span>
    </a>
  );
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  const { catalog } = useI18n();
  return (
    <div className="blocks">
      {blocks.map((block, index) => {
        if (block.t === "p") return <p key={index}>{block.text}</p>;
        if (block.t === "h") return <h2 key={index}>{block.text}</h2>;
        if (block.t === "note") {
          return (
            <aside key={index} className="callout">
              {block.title ? <strong>{block.title}</strong> : null}
              <p>{block.text}</p>
            </aside>
          );
        }
        if (block.t === "phases") {
          return (
            <ol key={index} className="phase-cards">
              {block.items.map((item, itemIndex) => (
                <li key={item.title}>
                  <span>{itemIndex + 1}</span>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          );
        }
        if (block.t === "items") {
          return (
            <ul key={index} className="item-list">
              {block.items.map((item) => (
                <li key={item.title}>
                  <strong>{item.title}</strong>
                  <p>{item.text}</p>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index} className="source-line">
            {catalog.ui.sourceBefore}
            <SourceLink />
            {catalog.ui.sourceAfter}
          </p>
        );
      })}
    </div>
  );
}
