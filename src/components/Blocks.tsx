import type { Block } from "../types";
import { SOURCE_TITLE, SOURCE_URL } from "../types";

export function SourceLink({ children }: { children?: string }) {
  return (
    <a href={SOURCE_URL} target="_blank" rel="noreferrer">
      {children ?? `Dan Koe, 「${SOURCE_TITLE}」`}
      <span className="sr-only"> (새 탭)</span>
    </a>
  );
}

export function Blocks({ blocks }: { blocks: Block[] }) {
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
            질문과 하루의 구조는 <SourceLink />
            에서 왔습니다. 이 화면은 그 글을 옮겨 적지 않고, 프로토콜만 따라가게 합니다.
          </p>
        );
      })}
    </div>
  );
}
