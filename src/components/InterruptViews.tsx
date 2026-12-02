import { resolvePrompt } from "../content";
import { useI18n } from "../i18n/context";
import { isPastTime, sortedInterrupts } from "../logic";
import type { AppState, InterruptState } from "../types";
import { Refs } from "./FormStep";

export function InterruptSetup({
  state,
  notice,
  onDate,
  onTime,
  onResetTimes,
  onEnable,
  onDisable,
  onTest,
  onIcs,
}: {
  state: AppState;
  notice: string | null;
  onDate: (value: string) => void;
  onTime: (id: string, time: string) => void;
  onResetTimes: () => void;
  onEnable: () => void;
  onDisable: () => void;
  onTest: () => void;
  onIcs: () => void;
}) {
  const { catalog, protocol } = useI18n();
  const copy = catalog.steps["interrupt-setup"];
  const setup = catalog.setup;
  const permission = typeof Notification === "undefined" ? "unsupported" : Notification.permission;
  const clocks = protocol.interrupts.filter((item) => item.group === "clock");
  const gaps = protocol.interrupts.filter((item) => item.group === "gap");
  return (
    <article className="step-body">
      <p className="kicker">{copy.kicker}</p>
      <h1 id="step-title" tabIndex={-1}>
        {copy.title}
      </h1>
      <p className="lede">{copy.lede}</p>
      <p className="why">{copy.why}</p>

      <label className="date-row">
        <span>{setup.date}</span>
        <input
          type="date"
          value={state.protocolDate}
          onChange={(event) => onDate(event.target.value)}
        />
      </label>

      <section className="interrupt-group">
        <header>
          <h2>{setup.clockTitle}</h2>
          <p>{setup.clockBody}</p>
        </header>
        {clocks.map((def) => (
          <InterruptTimeRow
            key={def.id}
            defId={def.id}
            time={state.interrupts.find((item) => item.id === def.id)?.time ?? def.defaultTime}
            onTime={onTime}
            answers={state.answers}
          />
        ))}
      </section>

      <section className="interrupt-group">
        <header>
          <h2>{setup.gapTitle}</h2>
          <p>{setup.gapBody}</p>
        </header>
        {gaps.map((def) => (
          <InterruptTimeRow
            key={def.id}
            defId={def.id}
            time={state.interrupts.find((item) => item.id === def.id)?.time ?? ""}
            onTime={onTime}
            answers={state.answers}
          />
        ))}
      </section>

      <div className="action-row">
        {state.notificationsOn && permission === "granted" ? (
          <button type="button" className="button ghost" data-action="notify-off" onClick={onDisable}>
            {setup.notifyOff}
          </button>
        ) : (
          <button type="button" className="button primary" data-action="notify-on" onClick={onEnable}>
            {setup.notifyOn}
          </button>
        )}
        <button type="button" className="button ghost" data-action="notify-test" onClick={onTest}>
          {setup.notifyTest}
        </button>
        <button type="button" className="button ghost" data-action="download-ics" onClick={onIcs}>
          {setup.downloadIcs}
        </button>
        <button type="button" className="text-btn" onClick={onResetTimes}>
          {setup.resetTimes}
        </button>
      </div>
      <p className="aside" role="status">
        {notice
          ? notice
          : permission === "unsupported"
            ? setup.unsupported
            : permission === "denied"
              ? setup.denied
              : state.notificationsOn
                ? setup.armed
                : setup.idle}
      </p>
    </article>
  );
}

function InterruptTimeRow({
  defId,
  time,
  answers,
  onTime,
}: {
  defId: string;
  time: string;
  answers: Record<string, string>;
  onTime: (id: string, time: string) => void;
}) {
  const { catalog, protocol } = useI18n();
  const def = protocol.interrupts.find((item) => item.id === defId);
  if (!def) return null;
  return (
    <div className="time-row">
      <label>
        <span className="sr-only">{def.origin}</span>
        <input
          type="time"
          value={time}
          onChange={(event) => onTime(def.id, event.target.value)}
        />
      </label>
      <div>
        <p>{resolvePrompt(def.template, answers, catalog)}</p>
        <small>{def.origin}</small>
        {def.hint ? <small>{def.hint}</small> : null}
      </div>
    </div>
  );
}

export function InterruptDay({
  state,
  highlightId,
  onToggle,
  onAnswer,
  onIcs,
  now,
}: {
  state: AppState;
  highlightId: string | null;
  onToggle: (id: string, done: boolean) => void;
  onAnswer: (id: string, answer: string) => void;
  onIcs: () => void;
  now: Date;
}) {
  const { catalog } = useI18n();
  const copy = catalog.steps["interrupt-day"];
  const items = sortedInterrupts(state.interrupts);
  return (
    <article className="step-body">
      <p className="kicker">{copy.kicker}</p>
      <h1 id="step-title" tabIndex={-1}>
        {copy.title}
      </h1>
      <p className="lede">{catalog.day.lede}</p>
      <div className="action-row">
        <button type="button" className="button ghost" data-action="download-ics" onClick={onIcs}>
          {catalog.day.downloadAgain}
        </button>
      </div>
      <ol className="day-list">
        {items.map((item) => (
          <DayCard
            key={item.id}
            item={item}
            state={state}
            highlight={highlightId === item.id}
            past={isPastTime(state.protocolDate, item.time, now)}
            onToggle={onToggle}
            onAnswer={onAnswer}
          />
        ))}
      </ol>
    </article>
  );
}

function DayCard({
  item,
  state,
  highlight,
  past,
  onToggle,
  onAnswer,
}: {
  item: InterruptState;
  state: AppState;
  highlight: boolean;
  past: boolean;
  onToggle: (id: string, done: boolean) => void;
  onAnswer: (id: string, answer: string) => void;
}) {
  const { catalog, protocol } = useI18n();
  const def = protocol.interrupts.find((entry) => entry.id === item.id);
  if (!def) return null;
  const prompt = resolvePrompt(def.template, state.answers, catalog);
  const engaged = item.done || item.answer.trim().length > 0;
  return (
    <li id={`interrupt-${item.id}`} className={highlight ? "day-card is-hot" : engaged ? "day-card is-done" : "day-card"}>
      <div className="day-card-top">
        <time>{item.time || catalog.day.whenever}</time>
        {past && !engaged ? <em>{catalog.day.past}</em> : null}
        <label>
          <input
            type="checkbox"
            checked={item.done}
            onChange={(event) => onToggle(item.id, event.target.checked)}
          />
          {catalog.day.stayed}
        </label>
      </div>
      <p className="prompt">{prompt}</p>
      {def.hint ? <p className="whisper">{def.hint}</p> : null}
      {def.note ? (
        <details className="ref">
          <summary>{catalog.day.numberNote}</summary>
          <div className="ref-body">
            <p>{def.note}</p>
          </div>
        </details>
      ) : null}
      {def.refs ? <Refs groups={[{ title: catalog.day.morningLines, items: def.refs }]} state={state} /> : null}
      <label className="field">
        <span className="sr-only">{prompt}</span>
        <textarea
          rows={4}
          value={item.answer}
          placeholder={catalog.day.placeholder}
          onChange={(event) => onAnswer(item.id, event.target.value)}
        />
      </label>
    </li>
  );
}
