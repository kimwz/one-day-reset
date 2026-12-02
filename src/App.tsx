import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getStep, materialize, resolvePrompt, stepIndex } from "./content";
import { CATALOGS, I18nProvider } from "./i18n/context";
import { LANG_KEY, readLocale, type Locale } from "./i18n/detect";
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
import type { Catalog } from "./i18n/catalog";
import type { AppState, Phase, Step } from "./types";
import { PHASES, SOURCE_URL } from "./types";

type Modal = null | "toc" | "data" | "reset" | "import";

export function App() {
  const [locale, setLocaleState] = useState<Locale>(() =>
    readLocale(
      typeof localStorage === "undefined" ? null : localStorage,
      typeof navigator === "undefined" ? ["en"] : navigator.languages,
    ),
  );
  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      /* private mode */
    }
  }, []);
  const catalog = CATALOGS[locale];
  const protocol = useMemo(() => materialize(catalog), [catalog]);
  const steps = protocol.steps;
  const catalogRef = useRef(catalog);
  const protocolRef = useRef(protocol);
  catalogRef.current = catalog;
  protocolRef.current = protocol;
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

  useEffect(() => {
    document.documentElement.lang = catalog.htmlLang;
    const current = getStep(state.stepId, steps);
    document.title = `${current.toc} · ${catalog.brand}`;
  }, [catalog, state.stepId, steps]);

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
          const copy = catalogRef.current;
          const def = protocolRef.current.interrupts.find((entry) => entry.id === id);
          const item = current.interrupts.find((entry) => entry.id === id);
          if (!def || !item) continue;
          try {
            const note = new Notification(`${copy.notice.notifyTitle} · ${item.time}`, {
              body: resolvePrompt(def.template, current.answers, copy),
              tag: `haru-${current.protocolDate}-${id}`,
              lang: copy.htmlLang,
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

  const step = getStep(state.stepId, steps);
  const index = stepIndex(state.stepId, steps);
  const previous = index > 0 ? steps[index - 1] : null;
  const upcoming = index < steps.length - 1 ? steps[index + 1] : null;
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
      setNotice(catalog.notice.noApi);
      return;
    }
    try {
      const result = await Notification.requestPermission();
      if (result === "granted") {
        patch({ notificationsOn: true });
        setNotice(catalog.notice.enabled);
      } else {
        setNotice(catalog.notice.blocked);
      }
    } catch {
      setNotice(catalog.notice.requestFailed);
    }
  }

  function testNotification() {
    if (!state.notificationsOn || typeof Notification === "undefined" || Notification.permission !== "granted") {
      setNotice(catalog.notice.testNeed);
      return;
    }
    try {
      new Notification(catalog.notice.testTitle, {
        body: catalog.notice.testBody,
        lang: catalog.htmlLang,
      });
      setNotice(catalog.notice.testSent);
    } catch {
      setNotice(catalog.notice.testFailed);
    }
  }

  function downloadIcs() {
    const ics = buildIcs({
      date: state.protocolDate,
      now: new Date(),
      events: icsEvents(state, catalog, protocol.interrupts),
    });
    downloadText(`${catalog.ui.fileIcs}-${state.protocolDate}.ics`, ics, "text/calendar;charset=utf-8");
    setNotice(catalog.notice.icsSaved);
  }

  async function copyPlan() {
    const text = planPlainText(state, catalog);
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
    setToast(catalog.ui.toastCopied);
  }

  function onImportFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? "");
      try {
        parseSnapshot(text);
      } catch (error) {
        setImportError(explainError(error, catalog));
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
      setToast(catalog.ui.toastImported);
    } catch (error) {
      setImportError(explainError(error, catalog));
      setModal("data");
    }
  }

  const bannerDef = bannerId ? protocol.interrupts.find((item) => item.id === bannerId) : undefined;
  const bannerItem = bannerId ? state.interrupts.find((item) => item.id === bannerId) : undefined;

  return (
    <I18nProvider locale={locale} setLocale={setLocale}>
    <div className="app">
      <a className="skip no-print" href="#step-title">
        {catalog.ui.skip}
      </a>
      <header className="top no-print">
        <div className="top-row">
          <button type="button" className="brand" onClick={() => go("intro")}>
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <circle cx="16" cy="16" r="11" />
              <path d="M16 8.5V16l5 3" />
            </svg>
            <span>{catalog.brand}</span>
          </button>
          <div className="top-actions">
            <label className="lang">
              <span className="sr-only">{catalog.ui.language}</span>
              <select
                data-action="language"
                value={locale}
                aria-label={catalog.ui.language}
                onChange={(event) => setLocale(event.target.value as Locale)}
              >
                <option value="ko">한국어</option>
                <option value="en">English</option>
                <option value="ja">日本語</option>
                <option value="zh">中文</option>
              </select>
            </label>
            <button type="button" data-action="toc" onClick={() => setModal("toc")}>
              {catalog.ui.toc}
            </button>
            <button type="button" data-action="data-menu" onClick={() => { setImportError(null); setModal("data"); }}>
              {catalog.ui.records}
            </button>
          </div>
        </div>
        <nav className="phases" aria-label={catalog.ui.phasesNav}>
          {PHASES.map((phase) => (
            <button
              key={phase.id}
              type="button"
              aria-current={phase.id === step.phase ? "step" : undefined}
              onClick={() => go(firstInPhase(phase.id, steps))}
            >
              {catalog.phases[phase.id]}
            </button>
          ))}
        </nav>
        <div
          className="bar"
          role="progressbar"
          aria-label={catalog.ui.progress}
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
          <p className="banner-time">{bannerItem.time || catalog.ui.bannerGap} · {catalog.ui.bannerNow}</p>
          <p>{resolvePrompt(bannerDef.template, state.answers, catalog)}</p>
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
              {catalog.ui.bannerWrite}
            </button>
            <button type="button" className="button ghost" onClick={() => setBannerId(null)}>
              {catalog.ui.bannerClose}
            </button>
          </div>
        </div>
      ) : null}

      <main className="main">
        {step.id === "intro" && state.bookmarkId && state.bookmarkId !== "intro" ? (
          <div className="resume no-print">
            <p>{catalog.ui.resume}</p>
            <button type="button" className="button primary" data-action="resume" onClick={() => go(state.bookmarkId!)}>
              {catalog.ui.resumeAction}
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
                    const def = protocol.interrupts.find((entry) => entry.id === item.id);
                    return def ? { ...item, time: def.defaultTime } : item;
                  }),
                })
              }
              onEnable={() => void enableNotifications()}
              onDisable={() => {
                patch({ notificationsOn: false });
                setNotice(catalog.notice.disabled);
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
                downloadText(`${catalog.ui.filePlan}-${state.protocolDate}.md`, planMarkdown(state, catalog), "text/markdown;charset=utf-8")
              }
            />
          ) : null}
        </div>

        <p className="colophon no-print">
          {catalog.ui.colophonBefore}
          <a href={SOURCE_URL} target="_blank" rel="noreferrer">Dan Koe, “How to fix your entire life in 1 day”</a>
          <span className="sr-only"> ({catalog.ui.newTab})</span>
          {catalog.ui.colophonAfter}
        </p>
      </main>

      <footer className="dock no-print">
        <div className="dock-inner">
          {previous ? (
            <button type="button" className="button ghost back" data-action="back" onClick={() => go(previous.id)}>
              {catalog.ui.back}
            </button>
          ) : (
            <span className="back" />
          )}
          <p className="save">{formatSavedAt(state.updatedAt, catalog.ui.dateLocale, catalog.ui.saved, catalog.ui.pending)}</p>
          {upcoming ? (
            <button type="button" className="button primary next" data-action="next" onClick={() => go(upcoming.id)}>
              {step.nextLabel ?? catalog.ui.next}
            </button>
          ) : (
            <button type="button" className="button primary next" data-action="print" onClick={() => window.print()}>
              {catalog.ui.print}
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
                <h2 id="modal-title">{catalog.ui.toc}</h2>
                <p className="modal-lead">{catalog.ui.tocLead}</p>
                <div className="toc">
                  {PHASES.map((phase) => (
                    <section key={phase.id}>
                      <h3>{catalog.phases[phase.id]}</h3>
                      <ul>
                        {steps.filter((item) => item.phase === phase.id).map((item) => {
                          const mark = markFor(item.id, state);
                          return (
                            <li key={item.id}>
                              <button type="button" data-step-link={item.id} onClick={() => go(item.id)} aria-current={item.id === step.id ? "true" : undefined}>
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
                <h2 id="modal-title">{catalog.ui.records}</h2>
                <p className="modal-lead">{catalog.ui.recordsLead}</p>
                {importError ? <p className="form-error">{importError}</p> : null}
                <div className="stack">
                  <button
                    type="button"
                    className="button primary"
                    data-action="export-json"
                    onClick={() =>
                      downloadText(
                        `${catalog.ui.fileJson}-${state.protocolDate}.json`,
                        JSON.stringify(state, null, 2),
                        "application/json",
                      )
                    }
                  >
                    {catalog.ui.exportJson}
                  </button>
                  <button type="button" className="button ghost" data-action="import-json" onClick={() => fileRef.current?.click()}>
                    {catalog.ui.importJson}
                  </button>
                  <button
                    type="button"
                    className="button ghost"
                    data-action="export-md"
                    onClick={() =>
                      downloadText(
                        `${catalog.ui.fileFull}-${state.protocolDate}.md`,
                        fullMarkdown(state, catalog, steps, protocol.interrupts),
                        "text/markdown;charset=utf-8",
                      )
                    }
                  >
                    {catalog.ui.exportMd}
                  </button>
                  <button type="button" className="button danger" data-action="reset" onClick={() => setModal("reset")}>
                    {catalog.ui.reset}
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
                <h2 id="modal-title">{catalog.ui.importTitle}</h2>
                <p className="modal-lead">{catalog.ui.importLead}</p>
                <div className="stack">
                  <button
                    type="button"
                    className="button primary"
                    data-action="confirm-import"
                    onClick={() => pendingImport && acceptImport(pendingImport)}
                  >
                    {catalog.ui.importConfirm}
                  </button>
                  <button type="button" className="button ghost" onClick={() => { setPendingImport(null); setModal("data"); }}>
                    {catalog.ui.cancel}
                  </button>
                </div>
              </>
            ) : null}

            {modal === "reset" ? (
              <>
                <h2 id="modal-title">{catalog.ui.resetTitle}</h2>
                <p className="modal-lead">{catalog.ui.resetLead}</p>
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
                      setToast(catalog.ui.toastReset);
                    }}
                  >
                    {catalog.ui.resetConfirm}
                  </button>
                  <button type="button" className="button ghost" onClick={() => setModal("data")}>
                    {catalog.ui.cancel}
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
    </I18nProvider>
  );
}

function firstInPhase(phase: Phase, steps: Step[]): string {
  return steps.find((step) => step.phase === phase)?.id ?? "intro";
}

function explainError(error: unknown, catalog: Catalog): string {
  const code = error instanceof Error ? error.message : "";
  if (code === "not-json") return catalog.ui.notJson;
  return catalog.ui.notBackup;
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
