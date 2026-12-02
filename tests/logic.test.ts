import { describe, expect, it } from "vitest";
import { materialize, resolvePrompt } from "../src/content";
import { CATALOGS } from "../src/i18n/context";
import { detectLocale, LANG_KEY, readLocale } from "../src/i18n/detect";
import { ko } from "../src/i18n/ko";
import {
  applySeeds,
  buildIcs,
  createState,
  dueInterruptIds,
  fireKey,
  normalize,
  parseSnapshot,
  planMarkdown,
  progressValue,
  saveState,
} from "../src/logic";
import { STORAGE_KEY } from "../src/types";

const { steps: STEPS, interrupts: INTERRUPT_DEFS } = materialize(ko);

describe("protocol shape", () => {
  it("keeps the article question numbers, including the missing 12", () => {
    const numbers = STEPS.flatMap((step) => (step.kind === "form" && step.articleNo ? [step.articleNo] : []));
    expect(numbers).toEqual([
      "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11",
      "13", "14", "15", "16", "17", "18", "19", "20", "21", "22",
    ]);
  });

  it("includes every daytime prompt", () => {
    expect(INTERRUPT_DEFS).toHaveLength(9);
    expect(INTERRUPT_DEFS.map((item) => item.defaultTime)).toEqual([
      "11:00", "13:30", "15:15", "17:00", "19:30", "21:00", "12:25", "16:05", "22:15",
    ]);
  });
});

describe("interrupts", () => {
  it("fills the identity the morning named", () => {
    const prompt = resolvePrompt(INTERRUPT_DEFS[6].template, { q9_identity: "나는 착한 아들이다." }, ko);
    expect(prompt).toContain("「나는 착한 아들이다.」");
  });

  it("fires only inside the grace window on the protocol day", () => {
    const state = createState(new Date(2026, 11, 2, 8, 0, 0));
    state.protocolDate = "2026-12-02";
    const hit = dueInterruptIds(new Date(2026, 11, 2, 11, 2, 0), state);
    expect(hit).toContain("c1100");
    const late = dueInterruptIds(new Date(2026, 11, 2, 11, 8, 0), state);
    expect(late).not.toContain("c1100");
    state.interrupts = state.interrupts.map((item) => (item.id === "c1100" ? { ...item, done: true } : item));
    expect(dueInterruptIds(new Date(2026, 11, 2, 11, 0, 0), state)).not.toContain("c1100");
    state.interrupts = state.interrupts.map((item) => (item.id === "c1100" ? { ...item, done: false } : item));
    state.fired = [fireKey("2026-12-02", "c1100")];
    expect(dueInterruptIds(new Date(2026, 11, 2, 11, 0, 0), state)).not.toContain("c1100");
    expect(dueInterruptIds(new Date(2026, 11, 3, 11, 0, 0), state)).toEqual([]);
  });

  it("alarms only future calendar events", () => {
    const ics = buildIcs({
      date: "2026-12-02",
      now: new Date(2026, 11, 2, 12, 0, 0),
      events: [
        { id: "past", time: "11:00", summary: "지난 질문", description: "이미 지난 프롬프트" },
        { id: "future", time: "15:15", summary: "다가올 질문", description: "나는 어느 쪽으로 가나?" },
      ],
    });
    expect(ics).toContain("나는 어느 쪽으로 가나?");
    expect(ics.match(/BEGIN:VALARM/g)).toHaveLength(1);
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
  });
});

describe("memory", () => {
  it("seeds a distillation once and keeps a cleared field cleared", () => {
    const state = createState();
    state.stepId = "syn-anti";
    state.answers.q18 = "이 삶으로는 돌아가지 않는다.";
    const seeded = applySeeds(state);
    expect(seeded.answers.syn_anti).toBe("이 삶으로는 돌아가지 않는다.");
    seeded.answers.syn_anti = "";
    expect(applySeeds(seeded)).toBe(seeded);
  });

  it("round-trips a backup and keeps a cleared interrupt time", () => {
    const state = createState();
    state.stepId = "q5";
    state.answers.q1 = "오후가 두렵다";
    state.interrupts[0].time = "";
    const restored = normalize(JSON.parse(JSON.stringify(state)));
    expect(restored.answers.q1).toBe("오후가 두렵다");
    expect(restored.interrupts[0].time).toBe("");
    expect(restored.stepId).toBe("q5");
    expect(() => parseSnapshot("{")).toThrow(/not-json/);
    expect(() => parseSnapshot("{}")).toThrow(/not-backup/);
  });

  it("writes the six game parts", () => {
    const state = createState();
    state.answers.syn_vision = "아침이 가벼운 삶";
    state.answers.syn_anti = "같은 불평을 반복하는 삶";
    state.answers.syn_year = "작품을 하나 끝냈다";
    state.answers.syn_d1 = "한 시간 만들기";
    state.answers.syn_rules = "잠을 깎지 않는다";
    const md = planMarkdown(state, ko);
    expect(md).toContain("승리 조건");
    expect(md).toContain("아침이 가벼운 삶");
    expect(md).toContain("판돈");
    expect(md).toContain("보스전");
    expect(md).toContain("퀘스트");
    expect(md).toContain("규칙");
    expect(md).toContain("잠을 깎지 않는다");
  });

  it("moves the progress bar from the intro to the plan", () => {
    expect(progressValue("intro")).toBe(0);
    expect(progressValue("plan")).toBe(1);
  });
});

describe("language", () => {
  it("follows the browser list, with Chinese variants sharing one catalog", () => {
    expect(detectLocale(["ko-KR", "en"])).toBe("ko");
    expect(detectLocale(["ja"])).toBe("ja");
    expect(detectLocale(["ja-JP", "en"])).toBe("ja");
    expect(detectLocale(["zh"])).toBe("zh");
    expect(detectLocale(["zh-CN"])).toBe("zh");
    expect(detectLocale(["zh-TW", "en"])).toBe("zh");
    expect(detectLocale(["zh-HK"])).toBe("zh");
    expect(detectLocale(["zh-Hans"])).toBe("zh");
    expect(detectLocale(["zh-Hant"])).toBe("zh");
    expect(detectLocale(["en-US"])).toBe("en");
    expect(detectLocale(["fr", "de"])).toBe("en");
    expect(detectLocale(["fr", "ko"])).toBe("ko");
    expect(detectLocale([])).toBe("en");
    expect(detectLocale(undefined)).toBe("en");
  });

  it("remembers an explicit choice without touching saved answers", () => {
    const memory = new Map<string, string>();
    const storage = {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => {
        memory.set(key, value);
      },
    };
    const state = createState();
    state.answers.q1 = "keep me";
    saveState(state, storage);
    storage.setItem(LANG_KEY, "ja");
    expect(readLocale(storage, ["en-US"])).toBe("ja");
    expect(JSON.parse(storage.getItem(STORAGE_KEY) ?? "{}").answers.q1).toBe("keep me");
    expect(detectLocale(["en"])).toBe("en");
  });

  it("translates the same questions in every language", () => {
    for (const catalog of Object.values(CATALOGS)) {
      const { steps, interrupts } = materialize(catalog);
      const numbers = steps.flatMap((step) => (step.kind === "form" && step.articleNo ? [step.articleNo] : []));
      expect(numbers).toEqual([
        "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11",
        "13", "14", "15", "16", "17", "18", "19", "20", "21", "22",
      ]);
      expect(interrupts).toHaveLength(9);
      expect(steps.find((step) => step.id === "q1")?.kind).toBe("form");
      const q1 = steps.find((step) => step.id === "q1");
      if (q1?.kind === "form") expect(q1.title.trim().length).toBeGreaterThan(8);
      expect(catalog.sheet.game.trim().length).toBeGreaterThan(2);
    }
    const english = materialize(CATALOGS.en).steps.find((step) => step.id === "q5");
    if (english?.kind === "form") expect(english.title).toContain("average Tuesday");
    const japanese = materialize(CATALOGS.ja).interrupts.find((item) => item.id === "c1100");
    expect(japanese?.template).toContain("避け");
    const chinese = materialize(CATALOGS.zh).steps.find((step) => step.id === "q1");
    if (chinese?.kind === "form") expect(chinese.title).toContain("不满");
  });
});
