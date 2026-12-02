import { fieldsFor } from "../content";
import { useI18n } from "../i18n/context";
import type { AppState, FieldDef, RefGroup, Step } from "../types";

function refRows(
  group: RefGroup,
  state: Pick<AppState, "answers" | "interrupts">,
  gap: string,
): { label: string; value: string }[] {
  return group.items.flatMap((item) => {
    if (item.interruptId) {
      const found = state.interrupts.find((entry) => entry.id === item.interruptId);
      const value = found?.answer.trim() ?? "";
      if (!value) return [];
      const time = found?.time || gap;
      return [{ label: `${time} · ${item.label}`, value: found?.answer ?? "" }];
    }
    const value = item.key ? (state.answers[item.key] ?? "") : "";
    if (!value.trim()) return [];
    return [{ label: item.label, value }];
  });
}

export function Refs({
  groups,
  state,
}: {
  groups: RefGroup[];
  state: Pick<AppState, "answers" | "interrupts">;
}) {
  const { catalog } = useI18n();
  const earlier = catalog.ui.earlier;
  const visible = groups
    .map((group) => ({ group, rows: refRows(group, state, catalog.ui.bannerGap) }))
    .filter((entry) => entry.rows.length);
  if (!visible.length) return null;
  return (
    <div className="refs">
      {visible.map(({ group, rows }) => (
        <details key={group.title} className="ref" open={!group.collapsed}>
          <summary>
            {earlier} · {group.title}
            <span>{rows.length}</span>
          </summary>
          <div className="ref-body">
            {rows.map((row) => (
              <figure key={row.label}>
                <figcaption>{row.label}</figcaption>
                <blockquote>{row.value}</blockquote>
              </figure>
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}

function Field({
  field,
  value,
  source,
  seedFallback,
  onChange,
  onSeed,
}: {
  field: FieldDef;
  value: string;
  source: string;
  seedFallback: string;
  onChange: (value: string) => void;
  onSeed: () => void;
}) {
  const id = `field-${field.key}`;
  return (
    <label className="field" htmlFor={id}>
      {field.label ? <span>{field.label}</span> : null}
      <textarea
        id={id}
        rows={field.rows ?? 5}
        value={value}
        placeholder={field.placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      {field.seedFrom && source.trim() ? (
        <button type="button" className="text-btn" onClick={onSeed}>
          {field.seedLabel ?? seedFallback}
        </button>
      ) : null}
    </label>
  );
}

export function FormStep({
  step,
  state,
  onAnswer,
}: {
  step: Extract<Step, { kind: "form" }>;
  state: AppState;
  onAnswer: (key: string, value: string) => void;
}) {
  const { catalog } = useI18n();
  const fields = fieldsFor(step, state.answers, catalog);
  return (
    <article className="step-body">
      <p className="kicker">{step.kicker}</p>
      <h1 id="step-title" tabIndex={-1}>
        {step.title}
      </h1>
      {step.lede ? <p className="lede">{step.lede}</p> : null}
      <p className="why">{step.why}</p>
      {step.refs ? <Refs groups={step.refs} state={state} /> : null}
      <div className="fields">
        {fields.map((field) => (
          <Field
            key={field.key}
            field={field}
            value={state.answers[field.key] ?? ""}
            source={field.seedFrom ? (state.answers[field.seedFrom] ?? "") : ""}
            seedFallback={catalog.ui.seedDefault}
            onChange={(value) => onAnswer(field.key, value)}
            onSeed={() => field.seedFrom && onAnswer(field.key, state.answers[field.seedFrom] ?? "")}
          />
        ))}
      </div>
      {step.aside ? <p className="aside">{step.aside}</p> : null}
      <p className="whisper">{catalog.ui.skipHint}</p>
    </article>
  );
}
