import { useI18n } from "../i18n/context";
import { planModel } from "../logic";
import type { AppState } from "../types";
import { SourceLink } from "./Blocks";

function Line({ text, empty }: { text: string; empty: string }) {
  if (!text.trim()) return <p className="is-empty">{empty}</p>;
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
  const { catalog } = useI18n();
  const sheet = catalog.sheet;
  const plan = planModel(state, catalog.ui.dateLocale);
  const empty = catalog.ui.empty;
  return (
    <article className="step-body plan-wrap">
      <div className="no-print">
        <p className="kicker">{sheet.kicker}</p>
        <h1 id="step-title" tabIndex={-1}>
          {sheet.title}
        </h1>
        <p className="lede">{sheet.lede}</p>
        <div className="action-row">
          <button type="button" className="button primary" data-action="print" onClick={onPrint}>
            {sheet.print}
          </button>
          <button type="button" className="button ghost" data-action="copy-plan" onClick={onCopy}>
            {sheet.copy}
          </button>
          <button type="button" className="button ghost" data-action="download-plan" onClick={onMarkdown}>
            {sheet.markdown}
          </button>
        </div>
      </div>

      <section className="sheet" id="plan-sheet">
        <header className="sheet-head">
          <p className="sheet-brand">{sheet.brand}</p>
          <h2>{sheet.game}</h2>
          <p className="sheet-date">{plan.dateLabel}</p>
          <p className="sheet-lead">{sheet.lead}</p>
          {plan.enemy ? (
            <p className="sheet-enemy">
              <span>{sheet.enemy}</span>
              {plan.enemy}
            </p>
          ) : null}
        </header>

        <section className="sheet-hero">
          <div className="role-row">
            <p className="role">{sheet.win}</p>
            <button type="button" className="text-btn no-print" onClick={() => onJump("syn-vision")}>
              {catalog.ui.edit}
            </button>
          </div>
          <div className="sheet-vision">
            <Line text={plan.vision} empty={empty} />
          </div>
        </section>

        <section className="sheet-stakes">
          <div className="role-row">
            <p className="role">{sheet.stakes}</p>
            <button type="button" className="text-btn no-print" onClick={() => onJump("syn-anti")}>
              {catalog.ui.edit}
            </button>
          </div>
          <Line text={plan.anti} empty={empty} />
        </section>

        <div className="sheet-grid">
          <section>
            <div className="role-row">
              <p className="role">{sheet.mission}</p>
              <button type="button" className="text-btn no-print" onClick={() => onJump("syn-year")}>
                {catalog.ui.edit}
              </button>
            </div>
            <Line text={plan.year} empty={empty} />
            {plan.closer ? <p className="sub">{sheet.closer} {plan.closer}</p> : null}
          </section>
          <section>
            <div className="role-row">
              <p className="role">{sheet.boss}</p>
              <button type="button" className="text-btn no-print" onClick={() => onJump("syn-month")}>
                {catalog.ui.edit}
              </button>
            </div>
            <ul className="boss">
              <li>
                <span>{sheet.learn}</span>
                <Line text={plan.learn} empty={empty} />
              </li>
              <li>
                <span>{sheet.skill}</span>
                <Line text={plan.skill} empty={empty} />
              </li>
              <li>
                <span>{sheet.build}</span>
                <Line text={plan.build} empty={empty} />
              </li>
            </ul>
          </section>
        </div>

        <section>
          <div className="role-row">
            <p className="role">{sheet.quests}</p>
            <button type="button" className="text-btn no-print" onClick={() => onJump("syn-daily")}>
              {catalog.ui.edit}
            </button>
          </div>
          {plan.levers.length ? (
            <ol className="quests">
              {plan.levers.map((lever, index) => (
                <li key={`${index}-${lever}`}>{lever}</li>
              ))}
            </ol>
          ) : (
            <p className="is-empty">{empty}</p>
          )}
        </section>

        <section className="sheet-rules">
          <div className="role-row">
            <p className="role">{sheet.rules}</p>
            <button type="button" className="text-btn no-print" onClick={() => onJump("syn-rules")}>
              {catalog.ui.edit}
            </button>
          </div>
          <Line text={plan.rules} empty={empty} />
        </section>

        <footer className="sheet-foot">
          <p>{sheet.footnote}</p>
          <p>
            <SourceLink />
          </p>
        </footer>
      </section>
    </article>
  );
}
