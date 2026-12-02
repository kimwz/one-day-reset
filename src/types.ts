export const SOURCE_URL =
  "https://letters.thedankoe.com/p/how-to-fix-your-entire-life-in-1";
export const SOURCE_TITLE = "How to fix your entire life in 1 day";
export const STORAGE_KEY = "one-day-protocol-v1";

export type Phase = "intro" | "morning" | "day" | "evening" | "plan";

export const PHASES: { id: Phase; label: string }[] = [
  { id: "intro", label: "소개" },
  { id: "morning", label: "아침" },
  { id: "day", label: "낮" },
  { id: "evening", label: "저녁" },
  { id: "plan", label: "계획" },
];

export interface InterruptState {
  id: string;
  time: string;
  done: boolean;
  answer: string;
}

export interface AppState {
  version: 1;
  stepId: string;
  bookmarkId: string | null;
  protocolDate: string;
  answers: Record<string, string>;
  interrupts: InterruptState[];
  notificationsOn: boolean;
  fired: string[];
  visited: string[];
  seeded: Record<string, boolean>;
  updatedAt: string | null;
}

export interface FieldDef {
  key: string;
  label?: string;
  placeholder?: string;
  rows?: number;
  optional?: boolean;
  seedFrom?: string;
  seedLabel?: string;
}

export interface RefItem {
  label: string;
  key?: string;
  interruptId?: string;
}

export interface RefGroup {
  title: string;
  collapsed?: boolean;
  items: RefItem[];
}

export type Block =
  | { t: "p"; text: string }
  | { t: "h"; text: string }
  | { t: "note"; title?: string; text: string }
  | { t: "phases"; items: { title: string; text: string }[] }
  | { t: "items"; items: { title: string; text: string }[] }
  | { t: "source" };

type StepBase = {
  id: string;
  phase: Phase;
  toc: string;
  kicker: string;
  nextLabel?: string;
};

export type Step =
  | (StepBase & {
      kind: "prose";
      title: string;
      duration?: string;
      blocks: Block[];
    })
  | (StepBase & {
      kind: "form";
      articleNo?: string;
      title: string;
      lede?: string;
      why: string;
      fields: FieldDef[];
      complaints?: boolean;
      refs?: RefGroup[];
      aside?: string;
    })
  | (StepBase & { kind: "interrupt-setup" })
  | (StepBase & { kind: "interrupt-day" })
  | (StepBase & { kind: "plan" });

export interface InterruptDef {
  id: string;
  defaultTime: string;
  group: "clock" | "gap";
  /** Shown as the article's clock, or a short tag for untimed prompts. */
  origin: string;
  template: string;
  hint?: string;
  note?: string;
  refs?: RefItem[];
}
