import { INTERRUPT_DEFS, interruptDef, resolvePrompt } from "../content";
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
  const permission = typeof Notification === "undefined" ? "unsupported" : Notification.permission;
  const clocks = INTERRUPT_DEFS.filter((item) => item.group === "clock");
  const gaps = INTERRUPT_DEFS.filter((item) => item.group === "gap");
  return (
    <article className="step-body">
      <p className="kicker">낮 · 알림</p>
      <h1 id="step-title" tabIndex={-1}>
        하루 사이에 질문을 심어 두세요
      </h1>
      <p className="lede">
        같은 하루를 반복하면 같은 사람으로 남습니다. 시각은 원문이 기본이고, 일정과 겹치면 바꾸세요. 불규칙할수록 좋습니다.
      </p>
      <p className="why">
        탭을 열어 두면 브라우저 알림이, 닫으면 캘린더 파일이 질문을 데려옵니다. 생각하는 일은 여전히 당신입니다.
      </p>

      <label className="date-row">
        <span>이 질문을 받을 날</span>
        <input
          type="date"
          value={state.protocolDate}
          onChange={(event) => onDate(event.target.value)}
        />
      </label>

      <section className="interrupt-group">
        <header>
          <h2>정해 둔 시각</h2>
          <p>원문에 적힌 여섯 질문입니다.</p>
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
          <h2>움직이는 틈</h2>
          <p>이동하거나, 걷거나, 누워 있을 때 붙이라고 한 질문입니다. 시각은 제안이며, 비우면 목록에만 남습니다.</p>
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
            브라우저 알림 끄기
          </button>
        ) : (
          <button type="button" className="button primary" data-action="notify-on" onClick={onEnable}>
            브라우저 알림 켜기
          </button>
        )}
        <button type="button" className="button ghost" data-action="notify-test" onClick={onTest}>
          알림 시험
        </button>
        <button type="button" className="button ghost" data-action="download-ics" onClick={onIcs}>
          캘린더 파일 받기
        </button>
        <button type="button" className="text-btn" onClick={onResetTimes}>
          원문 시각으로 되돌리기
        </button>
      </div>
      <p className="aside" role="status">
        {notice
          ? notice
          : permission === "unsupported"
            ? "이 브라우저는 알림 API를 지원하지 않습니다. 캘린더 파일을 사용하세요."
            : permission === "denied"
              ? "브라우저가 알림을 막고 있습니다. 주소창의 사이트 설정에서 알림을 허용하거나, 캘린더 파일을 사용하세요."
              : state.notificationsOn
                ? "이 탭이 열려 있는 동안, 선택한 날의 시각에 알림이 갑니다."
                : "알림을 켜지 않아도 아래 목록에서 질문마다 답할 수 있습니다."}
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
  const def = interruptDef(defId);
  if (!def) return null;
  return (
    <div className="time-row">
      <label>
        <span className="sr-only">{def.origin} 시각</span>
        <input
          type="time"
          value={time}
          onChange={(event) => onTime(def.id, event.target.value)}
        />
      </label>
      <div>
        <p>{resolvePrompt(def.template, answers)}</p>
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
  const items = sortedInterrupts(state.interrupts);
  return (
    <article className="step-body">
      <p className="kicker">낮 · 질문</p>
      <h1 id="step-title" tabIndex={-1}>
        체크하고, 직접 답하세요
      </h1>
      <p className="lede">
        탭을 열어 두었다면 시각에 알림이 옵니다. 닫아 두었다면 캘린더를 확인하세요. 놓친 질문도 여기 남아 있습니다. 저녁 종합은 이 질문들을 지나온 뒤에 하는 편이 좋습니다.
      </p>
      <div className="action-row">
        <button type="button" className="button ghost" data-action="download-ics" onClick={onIcs}>
          캘린더 파일 다시 받기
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
  const def = interruptDef(item.id);
  if (!def) return null;
  const prompt = resolvePrompt(def.template, state.answers);
  const engaged = item.done || item.answer.trim().length > 0;
  return (
    <li id={`interrupt-${item.id}`} className={highlight ? "day-card is-hot" : engaged ? "day-card is-done" : "day-card"}>
      <div className="day-card-top">
        <time>{item.time || "틈날 때"}</time>
        {past && !engaged ? <em>시각이 지났습니다</em> : null}
        <label>
          <input
            type="checkbox"
            checked={item.done}
            onChange={(event) => onToggle(item.id, event.target.checked)}
          />
          이 질문에 머물렀음
        </label>
      </div>
      <p className="prompt">{prompt}</p>
      {def.hint ? <p className="whisper">{def.hint}</p> : null}
      {def.note ? (
        <details className="ref">
          <summary>질문 번호에 대해</summary>
          <div className="ref-body">
            <p>{def.note}</p>
          </div>
        </details>
      ) : null}
      {def.refs ? <Refs groups={[{ title: "아침의 문장", items: def.refs }]} state={state} /> : null}
      <label className="field">
        <span className="sr-only">{prompt}에 대한 답</span>
        <textarea
          rows={4}
          value={item.answer}
          placeholder="떠오른 것을 남겨 두세요. 비워 두어도 됩니다."
          onChange={(event) => onAnswer(item.id, event.target.value)}
        />
      </label>
    </li>
  );
}
