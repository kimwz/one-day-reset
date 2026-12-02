import { useCallback, useEffect, useRef, useState } from "react";
import { getStep, interruptDef, resolvePrompt, STEPS, stepIndex } from "./content";
import { Blocks } from "./components/Blocks";
import { FormStep } from "./components/FormStep";
import { InterruptDay, InterruptSetup } from "./components/InterruptViews";
import { PlanStep } from "./components/PlanStep";
import {
  applySeeds,
  buildIcs,
  downloadText,
  dueInterruptIds,
  fireKey,
  formatSavedAt,
  fullMarkdown,
  hasWriting,
  icsEvents,
  interruptFill,
  loadState,
  formFill,
  parseSnapshot,
  planPlainText,
  planMarkdown,
  progressValue,
  saveState,
} from "./logic";
import type { AppState, Phase } from "./types";
import { PHASES, SOURCE_URL } from "./types";

type Modal = null | "toc" | "data" | "reset" | "import";

export function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [modal, setModal] = useState<Modal>(null);
  const [bannerId, setBannerId] = useState<string | null>(null);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());
  const stateRef = useRef(state);
  stateRef.current = state;
  const fileRef = useRef<HTMLInputElement>(null);
  const seenFire = useRef(new Set<string>());

  const go = useCallback((id: string) => {
    setModal(null);
    setState((prev) => ({
      ...prev,
      stepId: id,
      bookmarkId: id === "intro" ? prev.bookmarkId : id,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => saveState(state), 120);
    return () => window.clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    const flush = () => saveState(stateRef.current);
    window.addEventListener("beforeunload", flush);
    return () => window.removeEventListener("beforeunload", flush);
  }, []);

  useEffect(() => {
    setState((prev) => {
      const seeded = applySeeds(prev);
      const visited = seeded.visited.includes(seeded.stepId)
        ? seeded.visited
        : [...seeded.visited, seeded.stepId];
      if (seeded === prev && visited === prev.visited) return prev;
      return { ...seeded, visited, updatedAt: new Date().toISOString() };
    });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    document.getElementById("step-title")?.focus({ preventScroll: true });
  }, [state.stepId]);

  const armed =
    state.notificationsOn ||
    state.stepId === "interrupt-setup" ||
    state.stepId === "interrupt-day" ||
    state.visited.includes("interrupt-setup");

  useEffect(() => {
    if (!armed) return;
    const tick = () => {
      const current = stateRef.current;
      const moment = new Date();
      setNow(moment);
      const due = dueInterruptIds(moment, current).filter(
        (id) => !seenFire.current.has(fireKey(current.protocolDate, id)),
      );
      if (!due.length) return;
      for (const id of due) seenFire.current.add(fireKey(current.protocolDate, id));
      if (
        current.notificationsOn &&
        typeof Notification !== "undefined" &&
        Notification.permission === "granted"
      ) {
        for (const id of due) {
          const def = interruptDef(id);
          const item = current.interrupts.find((entry) => entry.id === id);
          if (!def || !item) continue;
          try {
            const note = new Notification(`하루 프로토콜 · ${item.time}`, {
              body: resolvePrompt(def.template, current.answers),
              tag: `haru-${current.protocolDate}-${id}`,
              lang: "ko",
            });
            note.onclick = () => {
              window.focus();
              go("interrupt-day");
              setHighlightId(id);
              setBannerId(null);
            };
          } catch {
            /* permission can change under us */
          }
        }
      }
      setBannerId(due[due.length - 1]);
      setHighlightId(due[due.length - 1]);
      setState((prev) => ({
        ...prev,
        fired: [...prev.fired, ...due.map((id) => fireKey(prev.protocolDate, id))],
        updatedAt: new Date().toISOString(),
      }));
    };
    tick();
    const timer = window.setInterval(tick, 15000);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", tick);
    };
  }, [armed, go]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!modal) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setModal(null);
        setPendingImport(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modal]);

  const step = getStep(state.stepId);
  const index = stepIndex(state.stepId);
  const previous = index > 0 ? STEPS[index - 1] : null;
  const upcoming = index < STEPS.length - 1 ? STEPS[index + 1] : null;
  const percent = Math.round(progressValue(state.stepId) * 100);

  function patch(partial: Partial<AppState>) {
    setState((prev) => ({ ...prev, ...partial, updatedAt: new Date().toISOString() }));
  }

  function setAnswer(key: string, value: string) {
    setState((prev) => ({
      ...prev,
      answers: { ...prev.answers, [key]: value },
      updatedAt: new Date().toISOString(),
    }));
  }

  function updateInterrupt(id: string, partial: Partial<AppState["interrupts"][number]>) {
    setState((prev) => ({
      ...prev,
      interrupts: prev.interrupts.map((item) => (item.id === id ? { ...item, ...partial } : item)),
      updatedAt: new Date().toISOString(),
    }));
  }

  async function enableNotifications() {
    if (typeof Notification === "undefined") {
      setNotice("이 브라우저는 알림을 지원하지 않습니다. 캘린더 파일을 사용하세요.");
      return;
    }
    try {
      const result = await Notification.requestPermission();
      if (result === "granted") {
        patch({ notificationsOn: true });
        setNotice("알림을 켰습니다. 이 탭이 열려 있는 동안 질문 시각에 도착합니다.");
      } else {
        setNotice("알림이 허용되지 않았습니다. 사이트 설정에서 알림을 허용하거나, 캘린더 파일을 내려받으세요.");
      }
    } catch {
      setNotice("알림 권한을 요청하지 못했습니다. 캘린더 파일을 사용하세요.");
    }
  }

  function testNotification() {
    if (!state.notificationsOn || typeof Notification === "undefined" || Notification.permission !== "granted") {
      setNotice("먼저 브라우저 알림을 켜세요. 시험 알림은 허용된 뒤에만 갑니다.");
      return;
    }
    try {
      new Notification("하루 프로토콜", {
        body: "알림이 이렇게 도착합니다. 질문은 직접 생각하세요.",
        lang: "ko",
      });
      setNotice("시험 알림을 보냈습니다. 보이지 않으면 운영체제 알림 설정을 확인하세요.");
    } catch {
      setNotice("시험 알림을 보내지 못했습니다.");
    }
  }

  function downloadIcs() {
    const ics = buildIcs({ date: state.protocolDate, now: new Date(), events: icsEvents(state) });
    downloadText(`하루프로토콜-${state.protocolDate}.ics`, ics, "text/calendar;charset=utf-8");
    setNotice("캘린더 파일을 내려받았습니다. 휴대폰 캘린더에서 열면 탭을 닫아도 질문이 도착합니다.");
  }

  async function copyPlan() {
    const text = planPlainText(state);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setToast("계획을 복사했습니다");
  }

  function onImportFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? "");
      try {
        parseSnapshot(text);
      } catch (error) {
        setImportError(error instanceof Error ? error.message : "불러오지 못했습니다.");
        setModal("data");
        return;
      }
      if (hasWriting(stateRef.current)) {
        setPendingImport(text);
        setImportError(null);
        setModal("import");
        return;
      }
      acceptImport(text);
    };
    reader.readAsText(file);
  }

  function acceptImport(raw: string) {
    try {
      const next = parseSnapshot(raw);
      setState({ ...next, updatedAt: new Date().toISOString() });
      setPendingImport(null);
      setModal(null);
      setToast("기록을 불러왔습니다");
    } catch (error) {
      setImportError(error instanceof Error ? error.message : "불러오지 못했습니다.");
      setModal("data");
    }
  }

  const bannerDef = bannerId ? interruptDef(bannerId) : undefined;
  const bannerItem = bannerId ? state.interrupts.find((item) => item.id === bannerId) : undefined;

  return (
    <div className="app">
      <a className="skip no-print" href="#step-title">
        본문으로
      </a>
      <header className="top no-print">
        <div className="top-row">
          <button type="button" className="brand" onClick={() => go("intro")}>
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <circle cx="16" cy="16" r="11" />
              <path d="M16 8.5V16l5 3" />
            </svg>
            <span>하루 프로토콜</span>
          </button>
          <div className="top-actions">
            <button type="button" data-action="toc" onClick={() => setModal("toc")}>
              목차
            </button>
            <button type="button" data-action="data-menu" onClick={() => { setImportError(null); setModal("data"); }}>
              기록
            </button>
          </div>
        </div>
        <nav className="phases" aria-label="하루의 단계">
          {PHASES.map((phase) => (
            <button
              key={phase.id}
              type="button"
              aria-current={phase.id === step.phase ? "step" : undefined}
              onClick={() => go(firstInPhase(phase.id))}
            >
              {phase.label}
            </button>
          ))}
        </nav>
        <div
          className="bar"
          role="progressbar"
          aria-label="하루의 진행"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <span style={{ width: `${percent}%` }} />
        </div>
        <p className="progress-label">{step.kicker}</p>
      </header>

      {bannerDef && bannerItem ? (
        <div className="banner no-print" role="status">
          <p className="banner-time">{bannerItem.time || "틈"} · 지금 물을 질문</p>
          <p>{resolvePrompt(bannerDef.template, state.answers)}</p>
          <div>
            <button
              type="button"
              className="button primary"
              onClick={() => {
                go("interrupt-day");
                setHighlightId(bannerDef.id);
                setBannerId(null);
              }}
            >
              적으러 가기
            </button>
            <button type="button" className="button ghost" onClick={() => setBannerId(null)}>
              닫기
            </button>
          </div>
        </div>
      ) : null}

      <main className="main">
        {step.id === "intro" && state.bookmarkId && state.bookmarkId !== "intro" ? (
          <div className="resume no-print">
            <p>이 기기에 진행 중인 하루가 있습니다.</p>
            <button type="button" className="button primary" data-action="resume" onClick={() => go(state.bookmarkId!)}>
              이어서 하기
            </button>
          </div>
        ) : null}

        <div key={step.id} className="step" data-step={step.id}>
          {step.kind === "prose" ? (
            <article className="step-body">
              <p className="kicker">
                {step.kicker}
                {step.duration ? <span className="chip">{step.duration}</span> : null}
              </p>
              <h1 id="step-title" tabIndex={-1}>
                {step.title}
              </h1>
              <Blocks blocks={step.blocks} />
            </article>
          ) : null}
          {step.kind === "form" ? <FormStep step={step} state={state} onAnswer={setAnswer} /> : null}
          {step.kind === "interrupt-setup" ? (
            <InterruptSetup
              state={state}
              notice={notice}
              onDate={(protocolDate) => {
                if (/^\d{4}-\d{2}-\d{2}$/.test(protocolDate)) patch({ protocolDate });
              }}
              onTime={(id, time) => updateInterrupt(id, { time })}
              onResetTimes={() =>
                patch({
                  interrupts: state.interrupts.map((item) => {
                    const def = interruptDef(item.id);
                    return def ? { ...item, time: def.defaultTime } : item;
                  }),
                })
              }
              onEnable={() => void enableNotifications()}
              onDisable={() => {
                patch({ notificationsOn: false });
                setNotice("브라우저 알림을 껐습니다. 목록과 캘린더는 그대로입니다.");
              }}
              onTest={testNotification}
              onIcs={downloadIcs}
            />
          ) : null}
          {step.kind === "interrupt-day" ? (
            <InterruptDay
              state={state}
              highlightId={highlightId}
              now={now}
              onToggle={(id, done) => updateInterrupt(id, { done })}
              onAnswer={(id, answer) => updateInterrupt(id, { answer })}
              onIcs={downloadIcs}
            />
          ) : null}
          {step.kind === "plan" ? (
            <PlanStep
              state={state}
              onJump={go}
              onPrint={() => window.print()}
              onCopy={() => void copyPlan()}
              onMarkdown={() =>
                downloadText(`하루프로토콜-계획-${state.protocolDate}.md`, planMarkdown(state), "text/markdown;charset=utf-8")
              }
            />
          ) : null}
        </div>

        <p className="colophon no-print">
          질문과 구조는 <a href={SOURCE_URL} target="_blank" rel="noreferrer">Dan Koe, 「How to fix your entire life in 1 day」</a>
          <span className="sr-only"> (새 탭)</span>
          에서 왔습니다. 답은 이 기기에만 있습니다.
        </p>
      </main>

      <footer className="dock no-print">
        <div className="dock-inner">
          {previous ? (
            <button type="button" className="button ghost back" data-action="back" onClick={() => go(previous.id)}>
              이전
            </button>
          ) : (
            <span className="back" />
          )}
          <p className="save">{formatSavedAt(state.updatedAt)}</p>
          {upcoming ? (
            <button type="button" className="button primary next" data-action="next" onClick={() => go(upcoming.id)}>
              {step.nextLabel ?? "다음"}
            </button>
          ) : (
            <button type="button" className="button primary next" data-action="print" onClick={() => window.print()}>
              인쇄 · PDF
            </button>
          )}
        </div>
      </footer>

      {toast ? <p className="toast no-print" role="status">{toast}</p> : null}

      {modal ? (
        <div
          className="modal-back no-print"
          role="presentation"
          onClick={() => {
            setModal(null);
            setPendingImport(null);
          }}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            {modal === "toc" ? (
              <>
                <h2 id="modal-title">목차</h2>
                <p className="modal-lead">비운 질문으로 돌아와도 답은 그대로입니다.</p>
                <div className="toc">
                  {PHASES.map((phase) => (
                    <section key={phase.id}>
                      <h3>{phase.label}</h3>
                      <ul>
                        {STEPS.filter((item) => item.phase === phase.id).map((item) => {
                          const mark = markFor(item.id, state);
                          return (
                            <li key={item.id}>
                              <button type="button" onClick={() => go(item.id)} aria-current={item.id === step.id ? "true" : undefined}>
                                <i data-mark={mark} />
                                {item.toc}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  ))}
                </div>
              </>
            ) : null}

            {modal === "data" ? (
              <>
                <h2 id="modal-title">기록</h2>
                <p className="modal-lead">
                  답은 이 브라우저에만 있습니다. 기기를 바꾸거나 기록을 지우기 전에 JSON으로 남기세요.
                </p>
                {importError ? <p className="form-error">{importError}</p> : null}
                <div className="stack">
                  <button
                    type="button"
                    className="button primary"
                    data-action="export-json"
                    onClick={() =>
                      downloadText(
                        `하루프로토콜-${state.protocolDate}.json`,
                        JSON.stringify(state, null, 2),
                        "application/json",
                      )
                    }
                  >
                    백업 받기 (JSON)
                  </button>
                  <button type="button" className="button ghost" data-action="import-json" onClick={() => fileRef.current?.click()}>
                    백업 불러오기
                  </button>
                  <button
                    type="button"
                    className="button ghost"
                    data-action="export-md"
                    onClick={() =>
                      downloadText(
                        `하루프로토콜-전체-${state.protocolDate}.md`,
                        fullMarkdown(state),
                        "text/markdown;charset=utf-8",
                      )
                    }
                  >
                    전체 기록 받기 (Markdown)
                  </button>
                  <button type="button" className="button danger" data-action="reset" onClick={() => setModal("reset")}>
                    처음부터 다시
                  </button>
                </div>
                <input
                  ref={fileRef}
                  className="sr-only"
                  type="file"
                  accept="application/json,.json"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (file) onImportFile(file);
                  }}
                />
              </>
            ) : null}

            {modal === "import" ? (
              <>
                <h2 id="modal-title">현재 답을 덮어쓸까요?</h2>
                <p className="modal-lead">이 기기에 적은 답이 백업 파일의 내용으로 바뀝니다.</p>
                <div className="stack">
                  <button
                    type="button"
                    className="button primary"
                    data-action="confirm-import"
                    onClick={() => pendingImport && acceptImport(pendingImport)}
                  >
                    불러오기
                  </button>
                  <button type="button" className="button ghost" onClick={() => { setPendingImport(null); setModal("data"); }}>
                    취소
                  </button>
                </div>
              </>
            ) : null}

            {modal === "reset" ? (
              <>
                <h2 id="modal-title">이 기기의 답을 지울까요?</h2>
                <p className="modal-lead">이미 내려받은 파일은 지워지지 않습니다. 이 브라우저 안의 기록만 비웁니다.</p>
                <div className="stack">
                  <button
                    type="button"
                    className="button danger"
                    data-action="confirm-reset"
                    onClick={() => {
                      const fresh = loadBlank();
                      seenFire.current.clear();
                      setState(fresh);
                      saveState(fresh);
                      setBannerId(null);
                      setModal(null);
                      setToast("기록을 비웠습니다");
                    }}
                  >
                    모두 지우기
                  </button>
                  <button type="button" className="button ghost" onClick={() => setModal("data")}>
                    취소
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function firstInPhase(phase: Phase): string {
  return STEPS.find((step) => step.phase === phase)?.id ?? "intro";
}

function loadBlank(): AppState {
  const fresh = loadState({ getItem: () => null });
  return { ...fresh, updatedAt: new Date().toISOString() };
}

function markFor(id: string, state: AppState): "done" | "partial" | "empty" | "current" {
  if (id === state.stepId) return "current";
  const step = getStep(id);
  if (step.kind === "form") return formFill(step, state.answers);
  if (step.kind === "interrupt-day") return interruptFill(state);
  if (step.kind === "plan") return hasWriting(state) && state.visited.includes(id) ? "done" : state.visited.includes(id) ? "partial" : "empty";
  return state.visited.includes(id) ? "done" : "empty";
}
