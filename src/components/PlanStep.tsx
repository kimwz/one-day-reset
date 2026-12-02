import { planModel } from "../logic";
import type { AppState } from "../types";
import { SourceLink } from "./Blocks";

function Line({ text }: { text: string }) {
  if (!text.trim()) return <p className="is-empty">아직 비어 있습니다</p>;
  return <p>{text}</p>;
}

export function PlanStep({
  state,
  onJump,
  onPrint,
  onCopy,
  onMarkdown,
}: {
  state: AppState;
  onJump: (id: string) => void;
  onPrint: () => void;
  onCopy: () => void;
  onMarkdown: () => void;
}) {
  const plan = planModel(state);
  return (
    <article className="step-body plan-wrap">
      <div className="no-print">
        <p className="kicker">계획 · 한 장</p>
        <h1 id="step-title" tabIndex={-1}>
          오늘의 렌즈
        </h1>
        <p className="lede">
          아래 한 장이 이 하루의 결과입니다. 인쇄 창에서 대상을 PDF로 저장하면 파일이 됩니다. 빈 칸은 고치기로 돌아가 채우세요.
        </p>
        <div className="action-row">
          <button type="button" className="button primary" data-action="print" onClick={onPrint}>
            인쇄 · PDF 저장
          </button>
          <button type="button" className="button ghost" data-action="copy-plan" onClick={onCopy}>
            텍스트 복사
          </button>
          <button type="button" className="button ghost" data-action="download-plan" onClick={onMarkdown}>
            마크다운 받기
          </button>
        </div>
      </div>

      <section className="sheet" id="plan-sheet">
        <header className="sheet-head">
          <p className="sheet-brand">하루 프로토콜</p>
          <h2>삶을 게임으로</h2>
          <p className="sheet-date">{plan.dateLabel}</p>
          <p className="sheet-lead">
            비전은 이기는 법이고, 안티비전은 판돈입니다. 1년 목표는 미션, 1개월 프로젝트는 보스전, 일일 레버는 퀘스트, 제약은 규칙입니다.
          </p>
          {plan.enemy ? (
            <p className="sheet-enemy">
              <span>이 판의 적</span>
              {plan.enemy}
            </p>
          ) : null}
        </header>

        <section className="sheet-hero">
          <div className="role-row">
            <p className="role">승리 조건 · 비전</p>
            <button type="button" className="text-btn no-print" onClick={() => onJump("syn-vision")}>
              고치기
            </button>
          </div>
          <div className="sheet-vision">
            <Line text={plan.vision} />
          </div>
        </section>

        <section className="sheet-stakes">
          <div className="role-row">
            <p className="role">판돈 · 안티비전</p>
            <button type="button" className="text-btn no-print" onClick={() => onJump("syn-anti")}>
              고치기
            </button>
          </div>
          <Line text={plan.anti} />
        </section>

        <div className="sheet-grid">
          <section>
            <div className="role-row">
              <p className="role">미션 · 1년 목표</p>
              <button type="button" className="text-btn no-print" onClick={() => onJump("syn-year")}>
                고치기
              </button>
            </div>
            <Line text={plan.year} />
            {plan.closer ? <p className="sub">원하는 삶에 더 가까운가. {plan.closer}</p> : null}
          </section>
          <section>
            <div className="role-row">
              <p className="role">보스전 · 1개월 프로젝트</p>
              <button type="button" className="text-btn no-print" onClick={() => onJump("syn-month")}>
                고치기
              </button>
            </div>
            <ul className="boss">
              <li>
                <span>배움</span>
                <Line text={plan.learn} />
              </li>
              <li>
                <span>기술</span>
                <Line text={plan.skill} />
              </li>
              <li>
                <span>만들 것</span>
                <Line text={plan.build} />
              </li>
            </ul>
          </section>
        </div>

        <section>
          <div className="role-row">
            <p className="role">퀘스트 · 일일 레버</p>
            <button type="button" className="text-btn no-print" onClick={() => onJump("syn-daily")}>
              고치기
            </button>
          </div>
          {plan.levers.length ? (
            <ol className="quests">
              {plan.levers.map((lever, index) => (
                <li key={`${index}-${lever}`}>{lever}</li>
              ))}
            </ol>
          ) : (
            <p className="is-empty">아직 비어 있습니다</p>
          )}
        </section>

        <section className="sheet-rules">
          <div className="role-row">
            <p className="role">규칙 · 제약</p>
            <button type="button" className="text-btn no-print" onClick={() => onJump("syn-rules")}>
              고치기
            </button>
          </div>
          <Line text={plan.rules} />
        </section>

        <footer className="sheet-foot">
          <p>비전은 향해 가며 고쳐도 됩니다. 이 한 장은 결승선이 아니라 오늘의 렌즈입니다.</p>
          <p>
            <SourceLink />
          </p>
        </footer>
      </section>
    </article>
  );
}
