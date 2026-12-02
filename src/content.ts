import type { Catalog } from "./i18n/catalog";
import { ko } from "./i18n/ko";
import { INTERRUPT_IDS, STEP_IDS, type StepId } from "./i18n/ids";
import type { FieldDef, InterruptDef, RefGroup, RefItem, Step } from "./types";

const TUESDAY_SUFFIX = ["wake", "body", "thought", "who", "day", "night"] as const;

const ANTI_KEYS = [
  "q1", "q2_1", "q2_2", "q2_3", "q3_1", "q3_2", "q3_3", "q4",
  "q5_wake", "q5_body", "q5_thought", "q5_who", "q5_day", "q5_night",
  "q6_missed", "q6_closed", "q6_gaveup", "q6_said",
  "q7_cost", "q7_never",
  "q8_who", "q8_feel", "q9_identity", "q9_cost", "q10", "q11_what", "q11_cost",
] as const;

const VISION_KEYS = [
  "q13_wake", "q13_body", "q13_thought", "q13_who", "q13_day", "q13_night",
  "q14", "q15",
] as const;

const DAY_KEYS = ["c1100", "c1330", "c1515", "c1700", "c1930", "c2100", "g-identity", "g-safety", "g-small"] as const;

type ShortKey = keyof Catalog["shorts"];

function line(catalog: Catalog, n: string, key: ShortKey): RefItem {
  return { key, label: `${catalog.question.replace("{n}", n)} · ${catalog.shorts[key]}` };
}

function lines(catalog: Catalog, n: string, keys: readonly ShortKey[]): RefItem[] {
  return keys.map((key) => line(catalog, n, key));
}

function interruptLines(catalog: Catalog): RefItem[] {
  return DAY_KEYS.map((id) => ({ interruptId: id, label: catalog.shorts[id] }));
}

function tuesdayFields(catalog: Catalog, prefix: string): FieldDef[] {
  const rows = [2, 2, 2, 2, 4, 2];
  return TUESDAY_SUFFIX.map((suffix, index) => ({
    key: `${prefix}_${suffix}`,
    label: catalog.tuesday[index],
    rows: rows[index],
  }));
}

function labelField(
  catalog: Catalog,
  key: keyof Catalog["labels"],
  rows: number,
  extra: Partial<FieldDef> = {},
): FieldDef {
  return { key, label: catalog.labels[key], rows, ...extra };
}

export interface Protocol {
  steps: Step[];
  interrupts: InterruptDef[];
}

export function materialize(catalog: Catalog): Protocol {
  const text = catalog.steps;
  const q5 = lines(catalog, "5", ["q5_wake", "q5_body", "q5_thought", "q5_who", "q5_day", "q5_night"]);
  const q6 = lines(catalog, "6", ["q6_missed", "q6_closed", "q6_gaveup", "q6_said"]);
  const q7 = lines(catalog, "7", ["q7_cost", "q7_never"]);
  const anti = ANTI_KEYS.map((key) => {
    const number = key.replace(/^q(\d+).*/, "$1");
    return line(catalog, number, key);
  });
  const vision = VISION_KEYS.map((key) => {
    const number = key.startsWith("q13") ? "13" : key.replace(/^q(\d+).*/, "$1");
    return line(catalog, number, key);
  });

  const prose = (id: StepId, phase: Step["phase"]): Step => {
    const copy = text[id];
    return {
      kind: "prose",
      id,
      phase,
      toc: copy.toc,
      kicker: copy.kicker,
      nextLabel: copy.next,
      title: copy.title ?? "",
      duration: copy.duration,
      blocks: copy.blocks ?? [],
    };
  };

  const form = (
    id: StepId,
    phase: Step["phase"],
    articleNo: string | undefined,
    fields: FieldDef[],
    options: { complaints?: boolean; refs?: RefGroup[] } = {},
  ): Step => {
    const copy = text[id];
    return {
      kind: "form",
      id,
      phase,
      toc: copy.toc,
      kicker: copy.kicker,
      nextLabel: copy.next,
      articleNo,
      title: copy.title ?? "",
      lede: copy.lede,
      why: copy.why ?? "",
      aside: copy.aside,
      fields,
      complaints: options.complaints,
      refs: options.refs,
    };
  };

  const steps: Step[] = [
    prose("intro", "intro"),
    prose("prepare", "intro"),
    prose("morning-open", "morning"),
    form("q1", "morning", "1", [{ key: "q1", rows: 6, placeholder: catalog.placeholders.q1 }]),
    form("q2", "morning", "2", [
      labelField(catalog, "q2_1", 2),
      labelField(catalog, "q2_2", 2),
      labelField(catalog, "q2_3", 2),
    ]),
    form("q3", "morning", "3", [], { complaints: true }),
    form("q4", "morning", "4", [{ key: "q4", rows: 6 }]),
    prose("anti-open", "morning"),
    form("q5", "morning", "5", tuesdayFields(catalog, "q5")),
    form("q6", "morning", "6", [
      labelField(catalog, "q6_missed", 3),
      labelField(catalog, "q6_closed", 3),
      labelField(catalog, "q6_gaveup", 3),
      labelField(catalog, "q6_said", 3),
    ], { refs: [{ title: catalog.refTitle.q6q5, items: q5 }] }),
    form("q7", "morning", "7", [
      labelField(catalog, "q7_cost", 4),
      labelField(catalog, "q7_never", 4),
    ]),
    form("q8", "morning", "8", [
      labelField(catalog, "q8_who", 3),
      labelField(catalog, "q8_feel", 4),
    ], { refs: [{ title: catalog.refTitle.q8future, collapsed: true, items: [...q5, ...q6, ...q7] }] }),
    form("q9", "morning", "9", [
      labelField(catalog, "q9_identity", 3, { placeholder: catalog.placeholders.q9_identity }),
      labelField(catalog, "q9_cost", 4),
    ]),
    form("q10", "morning", "10", [{ key: "q10", rows: 5 }]),
    form("q11", "morning", "11", [
      labelField(catalog, "q11_what", 4),
      labelField(catalog, "q11_cost", 4),
    ]),
    prose("vision-open", "morning"),
    form("q13", "morning", "13", tuesdayFields(catalog, "q13"), {
      refs: [{ title: catalog.refTitle.q13q5, collapsed: true, items: q5 }],
    }),
    form("q14", "morning", "14", [
      labelField(catalog, "q14", 4, { placeholder: catalog.placeholders.q14 }),
    ], {
      refs: [{ title: catalog.refTitle.q14q13, collapsed: true, items: tuesdayFields(catalog, "q13").map((field) => ({ key: field.key, label: field.label ?? "" })) }],
    }),
    form("q15", "morning", "15", [{ key: "q15", rows: 4 }], {
      refs: [{ title: catalog.refTitle.q15q14, items: [line(catalog, "14", "q14")] }],
    }),
    prose("morning-close", "morning"),
    {
      kind: "interrupt-setup",
      id: "interrupt-setup",
      phase: "day",
      toc: text["interrupt-setup"].toc,
      kicker: text["interrupt-setup"].kicker,
      nextLabel: text["interrupt-setup"].next,
    },
    {
      kind: "interrupt-day",
      id: "interrupt-day",
      phase: "day",
      toc: text["interrupt-day"].toc,
      kicker: text["interrupt-day"].kicker,
      nextLabel: text["interrupt-day"].next,
    },
    prose("evening-open", "evening"),
    form("q16", "evening", "16", [{ key: "q16", rows: 6 }], {
      refs: [
        { title: catalog.refTitle.morningDig, collapsed: true, items: anti },
        { title: catalog.refTitle.dayNotes, collapsed: true, items: interruptLines(catalog) },
      ],
    }),
    form("q17", "evening", "17", [{ key: "q17", rows: 5 }], {
      refs: [{ title: catalog.refTitle.q17, items: [line(catalog, "16", "q16")] }],
    }),
    form("q18", "evening", "18", [{ key: "q18", rows: 4 }], {
      refs: [{ title: catalog.refTitle.antiDeep, collapsed: true, items: anti }],
    }),
    form("q19", "evening", "19", [{ key: "q19", rows: 4 }], {
      refs: [{ title: catalog.refTitle.visionDeep, collapsed: true, items: vision }],
    }),
    form("q20", "evening", "20", [{ key: "q20", rows: 5 }], {
      refs: [{
        title: catalog.refTitle.q20pair,
        items: [line(catalog, "18", "q18"), line(catalog, "19", "q19"), line(catalog, "17", "q17")],
      }],
    }),
    form("q21", "evening", "21", [{ key: "q21", rows: 5 }], {
      refs: [{ title: catalog.refTitle.q21, items: [line(catalog, "20", "q20")] }],
    }),
    form("q22", "evening", "22", [
      labelField(catalog, "q22_1", 3),
      labelField(catalog, "q22_2", 3),
      labelField(catalog, "q22_3", 3, { optional: true }),
    ], {
      refs: [{
        title: catalog.refTitle.q22pair,
        items: [line(catalog, "14", "q14"), line(catalog, "21", "q21")],
      }],
    }),
    prose("distill-open", "plan"),
    form("syn-anti", "plan", undefined, [{
      key: "syn_anti",
      rows: 5,
      seedFrom: "q18",
      seedLabel: catalog.seeds.syn_anti,
    }], {
      refs: [
        { title: catalog.refTitle.q18, items: [line(catalog, "18", "q18")] },
        { title: catalog.refTitle.antiDeep, collapsed: true, items: anti },
      ],
    }),
    form("syn-vision", "plan", undefined, [{
      key: "syn_vision",
      rows: 5,
      seedFrom: "q19",
      seedLabel: catalog.seeds.syn_vision,
    }], {
      refs: [
        { title: catalog.refTitle.q19, items: [line(catalog, "19", "q19")] },
        { title: catalog.refTitle.visionDeep, collapsed: true, items: vision },
      ],
    }),
    form("syn-year", "plan", undefined, [
      labelField(catalog, "syn_year", 4, { seedFrom: "q20", seedLabel: catalog.seeds.syn_year }),
      labelField(catalog, "syn_year_closer", 3),
    ], {
      refs: [
        { title: catalog.refTitle.q20, items: [line(catalog, "20", "q20")] },
        { title: catalog.refTitle.yearPair, items: [
          { key: "syn_anti", label: catalog.shorts.syn_anti },
          { key: "syn_vision", label: catalog.shorts.syn_vision },
        ] },
      ],
    }),
    form("syn-month", "plan", undefined, [
      labelField(catalog, "syn_learn", 3),
      labelField(catalog, "syn_skill", 3),
      labelField(catalog, "syn_build", 3),
    ], { refs: [{ title: catalog.refTitle.q21lens, items: [line(catalog, "21", "q21")] }] }),
    form("syn-daily", "plan", undefined, [
      labelField(catalog, "syn_d1", 3, { seedFrom: "q22_1", seedLabel: catalog.seeds.syn_d1 }),
      labelField(catalog, "syn_d2", 3, { seedFrom: "q22_2", seedLabel: catalog.seeds.syn_d2 }),
      labelField(catalog, "syn_d3", 3, { optional: true, seedFrom: "q22_3", seedLabel: catalog.seeds.syn_d3 }),
    ], {
      refs: [{
        title: catalog.refTitle.q22actions,
        items: [line(catalog, "22", "q22_1"), line(catalog, "22", "q22_2"), line(catalog, "22", "q22_3")],
      }],
    }),
    form("syn-rules", "plan", undefined, [{ key: "syn_rules", rows: 5 }], {
      refs: [{
        title: catalog.refTitle.heldVision,
        items: [
          { key: "syn_vision", label: catalog.shorts.syn_vision },
          line(catalog, "14", "q14"),
        ],
      }],
    }),
    prose("game-map", "plan"),
    {
      kind: "plan",
      id: "plan",
      phase: "plan",
      toc: text.plan.toc,
      kicker: text.plan.kicker,
    },
  ];

  const interrupts: InterruptDef[] = INTERRUPT_IDS.map((id) => {
    const copy = catalog.interrupts[id];
    const clock = id.startsWith("c");
    return {
      id,
      defaultTime: defaultTime(id),
      group: clock ? "clock" : "gap",
      origin: copy.origin,
      template: copy.template,
      hint: copy.hint,
      note: copy.note,
      refs: id === "g-identity"
        ? [line(catalog, "9", "q9_identity"), line(catalog, "10", "q10")]
        : undefined,
    };
  });

  return { steps, interrupts };
}

function defaultTime(id: string): string {
  const times: Record<string, string> = {
    c1100: "11:00",
    c1330: "13:30",
    c1515: "15:15",
    c1700: "17:00",
    c1930: "19:30",
    c2100: "21:00",
    "g-identity": "12:25",
    "g-safety": "16:05",
    "g-small": "22:15",
  };
  return times[id] ?? "";
}

const korean = materialize(ko);

export const STEPS: Step[] = korean.steps;
export const INTERRUPT_DEFS: InterruptDef[] = korean.interrupts;

export function resolvePrompt(
  template: string,
  answers: Record<string, string>,
  catalog: Pick<Catalog, "identityEmpty" | "quoteOpen" | "quoteClose"> = ko,
): string {
  const identity = answers.q9_identity?.trim();
  const slot = identity ? `${catalog.quoteOpen}${identity}${catalog.quoteClose}` : catalog.identityEmpty;
  return template.replaceAll("{{identity}}", slot);
}

export function interruptDef(id: string, interrupts: InterruptDef[] = INTERRUPT_DEFS): InterruptDef | undefined {
  return interrupts.find((item) => item.id === id);
}

export function getStep(id: string, steps: Step[] = STEPS): Step {
  return steps.find((step) => step.id === id) ?? steps[0];
}

export function stepIndex(id: string, steps: Step[] = STEPS): number {
  const index = steps.findIndex((step) => step.id === id);
  return index < 0 ? 0 : index;
}

export function fieldsFor(step: Step, answers: Record<string, string>, catalog: Catalog = ko): FieldDef[] {
  if (step.kind !== "form") return [];
  if (!step.complaints) return step.fields;
  return [1, 2, 3].map((n) => ({
    key: `q3_${n}`,
    label: answers[`q2_${n}`]?.trim() || catalog.ui.complaintEmpty.replace("{n}", String(n)),
    placeholder: catalog.ui.complaintPlaceholder,
    rows: 4,
  }));
}

export { STEP_IDS };
