import { fieldsFor, getStep, INTERRUPT_DEFS, resolvePrompt, STEPS } from "./content";
import type { Catalog } from "./i18n/catalog";
import type { AppState, InterruptDef, InterruptState, Step } from "./types";
import { SOURCE_TITLE, SOURCE_URL, STORAGE_KEY } from "./types";

export function todayString(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatProtocolDate(iso: string, dateLocale: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return new Intl.DateTimeFormat(dateLocale, { year: "numeric", month: "long", day: "numeric" }).format(date);
}

export function formatSavedAt(iso: string | null, dateLocale: string, saved: string, pending: string): string {
  if (!iso) return pending;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return saved;
  const when = date.toLocaleString(dateLocale, {
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  return `${saved} · ${when}`;
}

export function fireKey(protocolDate: string, id: string): string {
  return `${protocolDate}:${id}`;
}

export function eventDate(protocolDate: string, time: string): Date | null {
  const date = /^(\d{4})-(\d{2})-(\d{2})$/.exec(protocolDate);
  const clock = /^(\d{2}):(\d{2})$/.exec(time);
  if (!date || !clock) return null;
  const stamp = new Date(
    Number(date[1]),
    Number(date[2]) - 1,
    Number(date[3]),
    Number(clock[1]),
    Number(clock[2]),
    0,
    0,
  );
  return Number.isNaN(stamp.getTime()) ? null : stamp;
}

/** Prompts due while the tab is open: the chosen minute, plus a short grace for throttled timers. */
export function dueInterruptIds(now: Date, state: AppState, graceMinutes = 3): string[] {
  if (todayString(now) !== state.protocolDate) return [];
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const ids: string[] = [];
  for (const item of state.interrupts) {
    if (item.done) continue;
    const when = eventDate(state.protocolDate, item.time);
    if (!when) continue;
    const target = when.getHours() * 60 + when.getMinutes();
    const delta = nowMin - target;
    if (delta < 0 || delta > graceMinutes) continue;
    if (state.fired.includes(fireKey(state.protocolDate, item.id))) continue;
    ids.push(item.id);
  }
  return ids;
}

export function isPastTime(protocolDate: string, time: string, now = new Date()): boolean {
  const when = eventDate(protocolDate, time);
  if (!when) return false;
  return when.getTime() < now.getTime();
}

export function sortedInterrupts(items: InterruptState[]): InterruptState[] {
  return [...items].sort((a, b) => {
    if (!a.time && !b.time) return 0;
    if (!a.time) return 1;
    if (!b.time) return -1;
    return a.time.localeCompare(b.time);
  });
}

export function progressValue(stepId: string): number {
  const step = getStep(stepId);
  const phases = ["intro", "morning", "day", "evening", "plan"] as const;
  const phaseIndex = Math.max(0, phases.indexOf(step.phase));
  const inPhase = STEPS.filter((item) => item.phase === step.phase);
  const index = Math.max(0, inPhase.findIndex((item) => item.id === step.id));
  const frac = inPhase.length <= 1 ? 1 : index / (inPhase.length - 1);
  return (phaseIndex + frac) / phases.length;
}

export function createState(now = new Date()): AppState {
  return {
    version: 1,
    stepId: "intro",
    bookmarkId: null,
    protocolDate: todayString(now),
    answers: {},
    interrupts: INTERRUPT_DEFS.map((def) => ({
      id: def.id,
      time: def.defaultTime,
      done: false,
      answer: "",
    })),
    notificationsOn: false,
    fired: [],
    visited: [],
    seeded: {},
    updatedAt: null,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

export function normalize(input: unknown, now = new Date()): AppState {
  const base = createState(now);
  if (!isRecord(input) || input.version !== 1) return base;

  const answers: Record<string, string> = {};
  if (isRecord(input.answers)) {
    for (const [key, value] of Object.entries(input.answers)) {
      if (typeof value === "string" && key.length < 80) answers[key] = value.slice(0, 20000);
    }
  }

  const saved = new Map<string, InterruptState>();
  if (Array.isArray(input.interrupts)) {
    for (const item of input.interrupts) {
      if (!isRecord(item) || typeof item.id !== "string") continue;
      saved.set(item.id, {
        id: item.id,
        time: typeof item.time === "string" ? item.time.slice(0, 5) : "",
        done: item.done === true,
        answer: typeof item.answer === "string" ? item.answer.slice(0, 20000) : "",
      });
    }
  }

  const stepId = typeof input.stepId === "string" && STEPS.some((step) => step.id === input.stepId)
    ? input.stepId
    : "intro";

  const bookmarkCandidate = typeof input.bookmarkId === "string" ? input.bookmarkId : null;
  const bookmarkId = bookmarkCandidate && STEPS.some((step) => step.id === bookmarkCandidate)
    ? bookmarkCandidate
    : stepId !== "intro"
      ? stepId
      : null;

  const protocolDate = typeof input.protocolDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input.protocolDate)
    ? input.protocolDate
    : base.protocolDate;

  const seeded: Record<string, boolean> = {};
  if (isRecord(input.seeded)) {
    for (const [key, value] of Object.entries(input.seeded)) {
      if (value === true) seeded[key] = true;
    }
  }

  const visited = Array.isArray(input.visited)
    ? input.visited.filter((item): item is string => typeof item === "string").slice(0, 200)
    : [];

  const fired = Array.isArray(input.fired)
    ? input.fired.filter((item): item is string => typeof item === "string").slice(-200)
    : [];

  return {
    version: 1,
    stepId,
    bookmarkId,
    protocolDate,
    answers,
    interrupts: INTERRUPT_DEFS.map((def) => {
      const prev = saved.get(def.id);
      if (!prev) return { id: def.id, time: def.defaultTime, done: false, answer: "" };
      return {
        id: def.id,
        time: /^\d{2}:\d{2}$/.test(prev.time) || prev.time === "" ? prev.time : def.defaultTime,
        done: prev.done,
        answer: prev.answer,
      };
    }),
    notificationsOn: input.notificationsOn === true,
    fired,
    visited,
    seeded,
    updatedAt: typeof input.updatedAt === "string" ? input.updatedAt : null,
  };
}

export function applySeeds(state: AppState): AppState {
  const step = getStep(state.stepId);
  if (step.kind !== "form") return state;
  const fields = fieldsFor(step, state.answers);
  let answers = state.answers;
  let seeded = state.seeded;
  let changed = false;
  const touch = () => {
    if (changed) return;
    answers = { ...answers };
    seeded = { ...seeded };
    changed = true;
  };

  for (const field of fields) {
    if (!field.seedFrom || seeded[field.key]) continue;
    const current = (answers[field.key] ?? "").trim();
    const sourceVal = answers[field.seedFrom] ?? "";
    if (current) {
      touch();
      seeded[field.key] = true;
      continue;
    }
    if (sourceVal.trim()) {
      touch();
      answers[field.key] = sourceVal;
      seeded[field.key] = true;
    }
  }

  if (!changed) return state;
  return { ...state, answers, seeded };
}

export type Fill = "empty" | "partial" | "done";

export function formFill(step: Step, answers: Record<string, string>): Fill {
  if (step.kind !== "form") return "empty";
  const fields = fieldsFor(step, answers);
  const required = fields.filter((field) => !field.optional);
  const filled = (field: { key: string }) => (answers[field.key] ?? "").trim().length > 0;
  const any = fields.some(filled);
  const requiredDone = required.every(filled);
  if (!any) return "empty";
  if (requiredDone) return "done";
  return "partial";
}

export function interruptFill(state: AppState): Fill {
  const engaged = state.interrupts.filter((item) => item.done || item.answer.trim());
  if (engaged.length === 0) return "empty";
  if (engaged.length === state.interrupts.length) return "done";
  return "partial";
}

export function hasWriting(state: AppState): boolean {
  if (Object.values(state.answers).some((value) => value.trim())) return true;
  return state.interrupts.some((item) => item.done || item.answer.trim());
}

function escIcs(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function fold(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 73) return line;
  const parts: string[] = [];
  let current = "";
  let size = 0;
  for (const char of line) {
    const charSize = encoder.encode(char).length;
    const budget = parts.length === 0 ? 73 : 72;
    if (current && size + charSize > budget) {
      parts.push(current);
      current = char;
      size = charSize;
    } else {
      current += char;
      size += charSize;
    }
  }
  if (current) parts.push(current);
  return parts.map((part, index) => (index === 0 ? part : ` ${part}`)).join("\r\n");
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function localStamp(date: Date): string {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;
}

function utcStamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export interface IcsEvent {
  id: string;
  time: string;
  summary: string;
  description: string;
}

export function buildIcs(input: { date: string; now: Date; events: IcsEvent[] }): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//haru-protocol//KO",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  for (const event of input.events) {
    const start = eventDate(input.date, event.time);
    if (!start) continue;
    const end = new Date(start.getTime() + 15 * 60 * 1000);
    const future = start.getTime() > input.now.getTime();
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${event.id}-${input.date}@haru-protocol`);
    lines.push(`DTSTAMP:${utcStamp(input.now)}`);
    lines.push(`DTSTART:${localStamp(start)}`);
    lines.push(`DTEND:${localStamp(end)}`);
    lines.push(fold(`SUMMARY;CHARSET=UTF-8:${escIcs(event.summary)}`));
    lines.push(fold(`DESCRIPTION;CHARSET=UTF-8:${escIcs(event.description)}`));
    if (future) {
      lines.push("BEGIN:VALARM");
      lines.push("TRIGGER:PT0M");
      lines.push("ACTION:DISPLAY");
      lines.push(fold(`DESCRIPTION;CHARSET=UTF-8:${escIcs(event.summary)}`));
      lines.push("END:VALARM");
    }
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}

export function icsEvents(state: AppState, catalog: Catalog, interrupts: InterruptDef[]): IcsEvent[] {
  return state.interrupts
    .filter((item) => item.time)
    .map((item) => {
      const def = interrupts.find((entry) => entry.id === item.id);
      const prompt = def ? resolvePrompt(def.template, state.answers, catalog) : item.id;
      return {
        id: item.id,
        time: item.time,
        summary: catalog.icsSummary.replace("{time}", item.time),
        description: `${prompt}\n\n${catalog.icsTail}`,
      };
    });
}

export interface PlanModel {
  dateLabel: string;
  enemy: string;
  anti: string;
  vision: string;
  year: string;
  closer: string;
  learn: string;
  skill: string;
  build: string;
  levers: string[];
  rules: string;
}

function pick(answers: Record<string, string>, primary: string, fallback?: string): string {
  const first = answers[primary]?.trim() ?? "";
  if (first) return answers[primary] ?? "";
  if (!fallback) return "";
  return answers[fallback] ?? "";
}

export function planModel(state: AppState, dateLocale: string): PlanModel {
  const answers = state.answers;
  const levers = ["syn_d1", "syn_d2", "syn_d3"]
    .map((key, index) => pick(answers, key, `q22_${index + 1}`).trim())
    .filter(Boolean);
  return {
    dateLabel: formatProtocolDate(state.protocolDate, dateLocale),
    enemy: (answers.q17 ?? "").trim(),
    anti: pick(answers, "syn_anti", "q18").trim(),
    vision: pick(answers, "syn_vision", "q19").trim(),
    year: pick(answers, "syn_year", "q20").trim(),
    closer: (answers.syn_year_closer ?? "").trim(),
    learn: (answers.syn_learn ?? "").trim(),
    skill: (answers.syn_skill ?? "").trim(),
    build: (answers.syn_build ?? "").trim(),
    levers,
    rules: (answers.syn_rules ?? "").trim(),
  };
}

export function planMarkdown(state: AppState, catalog: Catalog): string {
  const plan = planModel(state, catalog.ui.dateLocale);
  const empty = catalog.ui.empty;
  const lines = [`# ${catalog.md.game}`, "", plan.dateLabel, ""];
  if (plan.enemy) lines.push(`${catalog.md.enemy}: ${plan.enemy}`, "");
  lines.push(
    `## ${catalog.md.stakes}`,
    plan.anti || empty,
    "",
    `## ${catalog.md.win}`,
    plan.vision || empty,
    "",
    `## ${catalog.md.mission}`,
    plan.year || empty,
  );
  if (plan.closer) lines.push("", `${catalog.md.closer}: ${plan.closer}`);
  lines.push(
    "",
    `## ${catalog.md.boss}`,
    `- ${catalog.md.learn}: ${plan.learn || empty}`,
    `- ${catalog.md.skill}: ${plan.skill || empty}`,
    `- ${catalog.md.build}: ${plan.build || empty}`,
    "",
    `## ${catalog.md.quests}`,
    plan.levers.length ? plan.levers.map((item, index) => `${index + 1}. ${item}`).join("\n") : empty,
    "",
    `## ${catalog.md.rules}`,
    plan.rules || empty,
    "",
    catalog.md.footnote,
    "",
    `Dan Koe, ${SOURCE_TITLE}`,
    SOURCE_URL,
    "",
  );
  return lines.join("\n");
}

export function planPlainText(state: AppState, catalog: Catalog): string {
  return planMarkdown(state, catalog).replace(/^#+\s/gm, "").replace(/^\- /gm, "· ");
}

export function fullMarkdown(state: AppState, catalog: Catalog, steps: Step[], interrupts: InterruptDef[]): string {
  const lines: string[] = [`# ${catalog.md.record}`, "", formatProtocolDate(state.protocolDate, catalog.ui.dateLocale), ""];
  for (const step of steps) {
    if (step.kind === "form") {
      const fields = fieldsFor(step, state.answers, catalog);
      const filled = fields.filter((field) => (state.answers[field.key] ?? "").trim());
      if (!filled.length) continue;
      lines.push(`## ${step.toc}`, "");
      for (const field of filled) {
        if (field.label) lines.push(`**${field.label}**`, "");
        lines.push(state.answers[field.key].trim(), "");
      }
    }
  }
  const notes = state.interrupts.filter((item) => item.answer.trim() || item.done);
  if (notes.length) {
    lines.push(`## ${catalog.md.day}`, "");
    for (const item of sortedInterrupts(notes)) {
      const def = interrupts.find((entry) => entry.id === item.id);
      const prompt = def ? resolvePrompt(def.template, state.answers, catalog) : item.id;
      const mark = item.done ? catalog.md.stayed : catalog.md.answerOnly;
      lines.push(`### ${item.time || catalog.md.gap} · ${mark}`, "", prompt, "");
      if (item.answer.trim()) lines.push(item.answer.trim(), "");
    }
  }
  lines.push(`Dan Koe, ${SOURCE_TITLE}`, SOURCE_URL, "");
  return lines.join("\n");
}

export function downloadText(filename: string, content: string, type: string): void {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

const memory = new Map<string, string>();

function browserStorage(): Pick<Storage, "getItem" | "setItem"> | null {
  try {
    if (typeof localStorage === "undefined") return null;
    return localStorage;
  } catch {
    return null;
  }
}

export function loadState(storage: Pick<Storage, "getItem"> | null = browserStorage()): AppState {
  if (!storage) return createState();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createState();
    return normalize(JSON.parse(raw));
  } catch {
    return createState();
  }
}

export function saveState(state: AppState, storage: Pick<Storage, "setItem"> | null = browserStorage()): void {
  const target = storage ?? { setItem: (key: string, value: string) => memory.set(key, value) };
  try {
    target.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* private mode or a full disk should not crash the page */
  }
}

export function parseSnapshot(raw: string): AppState {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error("not-json");
  }
  if (!isRecord(data) || data.version !== 1 || !isRecord(data.answers)) {
    throw new Error("not-backup");
  }
  return normalize(data);
}
