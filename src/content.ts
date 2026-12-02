import type { FieldDef, InterruptDef, RefItem, Step } from "./types";

function tuesday(prefix: string): FieldDef[] {
  return [
    { key: `${prefix}_wake`, label: "어디서 눈을 뜨나요?", rows: 2 },
    { key: `${prefix}_body`, label: "몸은 어떤 느낌인가요?", rows: 2 },
    { key: `${prefix}_thought`, label: "처음 떠오르는 생각은 무엇인가요?", rows: 2 },
    { key: `${prefix}_who`, label: "누구와 함께 있나요?", rows: 2 },
    { key: `${prefix}_day`, label: "오전 9시부터 오후 6시까지 무엇을 하나요?", rows: 4 },
    { key: `${prefix}_night`, label: "밤 10시에 기분이 어떤가요?", rows: 2 },
  ];
}

const q5: RefItem[] = tuesday("q5").map((field) => ({
  key: field.key,
  label: `질문 5 · ${field.label?.replace(/\?$/, "") ?? ""}`,
}));

const q6: RefItem[] = [
  { key: "q6_missed", label: "질문 6 · 놓친 것" },
  { key: "q6_closed", label: "질문 6 · 닫힌 기회" },
  { key: "q6_gaveup", label: "질문 6 · 포기한 사람" },
  { key: "q6_said", label: "질문 6 · 없는 자리에서의 말" },
];

const q7: RefItem[] = [
  { key: "q7_cost", label: "질문 7 · 대가" },
  { key: "q7_never", label: "질문 7 · 허락하지 못한 것" },
];

const antiDeep: RefItem[] = [
  { key: "q1", label: "질문 1 · 둔한 불만" },
  { key: "q2_1", label: "질문 2 · 불평 1" },
  { key: "q2_2", label: "질문 2 · 불평 2" },
  { key: "q2_3", label: "질문 2 · 불평 3" },
  { key: "q3_1", label: "질문 3 · 행동이 말하는 것 1" },
  { key: "q3_2", label: "질문 3 · 행동이 말하는 것 2" },
  { key: "q3_3", label: "질문 3 · 행동이 말하는 것 3" },
  { key: "q4", label: "질문 4 · 차마 인정하기 힘든 진실" },
  ...q5,
  ...q6,
  ...q7,
  { key: "q8_who", label: "질문 8 · 이미 그 미래를 사는 사람" },
  { key: "q8_feel", label: "질문 8 · 그 사람이 될 때의 감정" },
  { key: "q9_identity", label: "질문 9 · 버려야 할 정체성" },
  { key: "q9_cost", label: "질문 9 · 사회적 대가" },
  { key: "q10", label: "질문 10 · 창피한 이유" },
  { key: "q11_what", label: "질문 11 · 보호하는 것" },
  { key: "q11_cost", label: "질문 11 · 보호의 값" },
];

const visionDeep: RefItem[] = [
  ...tuesday("q13").map((field) => ({
    key: field.key,
    label: `질문 13 · ${field.label?.replace(/\?$/, "") ?? ""}`,
  })),
  { key: "q14", label: "질문 14 · 자연스러워지는 정체성" },
  { key: "q15", label: "질문 15 · 이번 주의 한 가지" },
];

const dayNotes: RefItem[] = [
  { interruptId: "c1100", label: "피하고 있는 것" },
  { interruptId: "c1330", label: "두 시간이 말하는 욕구" },
  { interruptId: "c1515", label: "어느 쪽 삶으로" },
  { interruptId: "c1700", label: "가장 중요한 일" },
  { interruptId: "c1930", label: "정체성 보호" },
  { interruptId: "c2100", label: "살아 있음과 죽어 있음" },
  { interruptId: "g-identity", label: "정체성을 놓으면" },
  { interruptId: "g-safety", label: "안전과 생생함" },
  { interruptId: "g-small", label: "가장 작은 내일" },
];

export const INTERRUPT_DEFS: InterruptDef[] = [
  {
    id: "c1100",
    defaultTime: "11:00",
    group: "clock",
    origin: "원문 오전 11:00",
    template: "지금 이 행동을 하면서, 나는 무엇을 피하고 있나?",
  },
  {
    id: "c1330",
    defaultTime: "13:30",
    group: "clock",
    origin: "원문 오후 1:30",
    template: "지난 두 시간을 누군가 촬영했다면, 내가 삶에서 무엇을 원한다고 결론 내릴까?",
  },
  {
    id: "c1515",
    defaultTime: "15:15",
    group: "clock",
    origin: "원문 오후 3:15",
    template: "나는 지금 미워하는 삶 쪽으로 가고 있나, 원하는 삶 쪽으로 가고 있나?",
  },
  {
    id: "c1700",
    defaultTime: "17:00",
    group: "clock",
    origin: "원문 오후 5:00",
    template: "중요하지 않은 척하고 있는, 가장 중요한 일은 무엇인가?",
  },
  {
    id: "c1930",
    defaultTime: "19:30",
    group: "clock",
    origin: "원문 오후 7:30",
    template: "오늘 나는 진짜 바람 때문이 아니라, 정체성을 보호하려고 무엇을 했나?",
    hint: "힌트: 당신이 하는 일의 대부분이 그렇다.",
  },
  {
    id: "c2100",
    defaultTime: "21:00",
    group: "clock",
    origin: "원문 오후 9:00",
    template: "오늘 가장 살아 있다고 느낀 때는 언제인가? 가장 죽어 있다고 느낀 때는 언제인가?",
  },
  {
    id: "g-identity",
    defaultTime: "12:25",
    group: "gap",
    origin: "틈 · 제안 시각",
    template: "사람들이 나를 더 이상 {{identity}}라고 보지 않아도 된다면, 무엇이 바뀔까?",
    note: "원문은 질문 10에 적은 정체성을 넣으라고 합니다. 공개된 글에서 ‘나는 ~하는 사람이다’는 질문 9이고, 질문 10은 변하지 않은 가장 창피한 이유입니다. 질문 9의 문장을 넣고, 질문 10의 답도 옆에 둡니다.",
    refs: [
      { key: "q9_identity", label: "질문 9 · 버려야 할 정체성" },
      { key: "q10", label: "질문 10 · 창피한 이유" },
    ],
  },
  {
    id: "g-safety",
    defaultTime: "16:05",
    group: "gap",
    origin: "틈 · 제안 시각",
    template: "내 삶의 어디에서, 생생함을 안전과 맞바꾸고 있나?",
  },
  {
    id: "g-small",
    defaultTime: "22:15",
    group: "gap",
    origin: "틈 · 제안 시각",
    template: "내일 당장 되어 볼 수 있는, 되고 싶은 사람의 가장 작은 모습은 무엇인가?",
  },
];

export function resolvePrompt(template: string, answers: Record<string, string>): string {
  const identity = answers.q9_identity?.trim();
  const slot = identity ? `「${identity}」` : "[질문 9의 정체성]";
  return template.replaceAll("{{identity}}", slot);
}

export function interruptDef(id: string): InterruptDef | undefined {
  return INTERRUPT_DEFS.find((item) => item.id === id);
}

export const STEPS: Step[] = [
  {
    kind: "prose",
    id: "intro",
    phase: "intro",
    toc: "어디서 시작하나",
    kicker: "소개",
    nextLabel: "오늘 필요한 것",
    title: "하루 만에 인생을 고친다는 말",
    blocks: [
      {
        t: "p",
        text: "새해의 결심 대부분은 오래가지 못합니다. 며칠간 행동을 버티다, 원래의 사람으로 돌아가기 때문입니다. 표면의 목표를 세우고, 잠깐 마음을 다지고, 기반이 그대로인 채로 예전 삶에 내려앉습니다.",
      },
      {
        t: "p",
        text: "바뀌어야 하는 것은 할 일 목록이 아닙니다. 누구인지입니다. 행동은 그다음입니다. 건강한 몸을 가진 사람은 건강한 식사를 이를 악물고 하지 않습니다. 그 사람에게는 그게 자연스럽고, 오히려 그렇지 않은 하루가 어색합니다. 원하는 결과를 원한다면, 그 결과를 만드는 삶을 결과에 닿기 전에 살아야 합니다.",
      },
      {
        t: "p",
        text: "정체성이 실제로 뒤집히는 과정을 보면, 보통 세 단계를 지납니다.",
      },
      {
        t: "phases",
        items: [
          {
            title: "불협화음",
            text: "지금 삶에 속하지 않는다는 느낌. 정체된 자신에 충분히 질리는 때.",
          },
          {
            title: "불확실성",
            text: "다음이 보이지 않는 구간. 여기서 실험하거나, 길을 잃고 더 나빠지거나.",
          },
          {
            title: "발견",
            text: "추구할 것이 선명해지는 때. 긴 정체가 짧은 시간 안에 풀리기도 합니다.",
          },
        ],
      },
      {
        t: "p",
        text: "이 하루의 목표는, 불협화음에 충분히 도달하고, 불확실성을 통과하고, 방해가 힘을 잃을 만큼 선명한 방향을 발견하는 것입니다.",
      },
      {
        t: "note",
        text: "이 안내가 모든 사람에게 같은 힘으로 닿지는 않습니다. 이야기의 절정은 아무 장에나 넣을 수 없습니다. 그래도 질문은, 지금 장의 당신에게 정직할 수 있습니다.",
      },
    ],
  },
  {
    kind: "prose",
    id: "prepare",
    phase: "intro",
    toc: "오늘 필요한 것",
    kicker: "준비",
    nextLabel: "아침 발굴 시작",
    title: "온전한 하루, 열린 마음",
    blocks: [
      {
        t: "p",
        text: "프로토콜은 하루에 걸쳐 있습니다. 아침에 마음을 파고, 낮에는 자동조종을 끊고, 저녁에 방향을 고정합니다.",
      },
      {
        t: "items",
        items: [
          {
            title: "펜과 종이, 또는 이 화면",
            text: "종이에 써도 됩니다. 이 화면은 그 종이를 대신할 뿐, 생각까지 대신하지 않습니다. 답은 이 기기에만 저장됩니다. 계정은 없습니다.",
          },
          {
            title: "온전한 하루",
            text: "아침의 발굴, 낮의 질문, 저녁의 종합. 중간에 나갔다가 돌아와도 답은 남아 있습니다.",
          },
          {
            title: "열린 마음",
            text: "바로 답이 오지 않으면 비워 두고 다음으로 갔다가, 목차에서 다시 돌아오세요.",
          },
        ],
      },
      {
        t: "note",
        title: "생각하는 일을 넘기지 마세요",
        text: "인공지능에게 이 질문을 대신 묻지 마세요. 목적은 예쁜 문장을 생산하는 것이 아니라, 마음 위의 리미터를 깨는 것입니다. 막히면 그것이 신호입니다. 그 자리에 조금 더 앉아 보세요.",
      },
      { t: "h", text: "시간의 지도" },
      {
        t: "items",
        items: [
          {
            title: "아침 · 심리 발굴",
            text: "숨은 동기, 안티비전, 비전의 최소 버전. 처음 네 질문은 15–30분이면 시작됩니다. 이어서 깊게 파려면 한 시간을 여유 있게 두세요.",
          },
          {
            title: "낮 · 인터럽트",
            text: "무의식적 패턴을 끊는 질문. 시각은 직접 고릅니다. 탭을 열어 두면 브라우저 알림이, 탭을 닫으면 캘린더 알림이 질문을 데려옵니다.",
          },
          {
            title: "저녁 · 종합",
            text: "통찰을 한 문장과 렌즈로 모읍니다. 30–45분이면 됩니다.",
          },
          {
            title: "마지막 · 한 장의 계획",
            text: "안티비전, 비전, 1년 목표, 1개월 프로젝트, 일일 레버, 제약을 인쇄하거나 PDF로 남깁니다.",
          },
        ],
      },
      { t: "source" },
    ],
  },
  {
    kind: "prose",
    id: "morning-open",
    phase: "morning",
    toc: "아침을 열며",
    kicker: "아침 · 심리 발굴",
    duration: "처음 네 질문, 15–30분",
    nextLabel: "첫 질문",
    title: "새 틀을 먼저 만듭니다",
    blocks: [
      {
        t: "p",
        text: "마음은 목표라는 렌즈로 현실을 봅니다. 무엇을 알아차리고, 무엇을 무시하고, 무엇을 반복할지가 그 렌즈에서 나옵니다. 아침의 작업은 그 렌즈를 새로 깎는 일입니다.",
      },
      {
        t: "p",
        text: "처음에는 몸에 맞지 않는 옷처럼 느껴질 수 있습니다. 그게 맞습니다. 옛 껍질을 벗어 두고, 새 껍질 안에서 천천히 자라는 쪽에 가깝습니다.",
      },
      {
        t: "p",
        text: "먼저, 지금 삶이 이미 알고 있는 통증을 언어로 꺼냅니다. 깊은 비극이 아니라, 배경이 되어 버린 불만입니다.",
      },
    ],
  },
  {
    kind: "form",
    id: "q1",
    phase: "morning",
    toc: "질문 1 · 둔한 불만",
    kicker: "아침 · 질문 1",
    articleNo: "1",
    title: "당신이 견디며 살도록 배운, 둔하고 끈질긴 불만은 무엇인가요?",
    lede: "깊은 고통이 아니라, 참는 법을 배운 그것입니다.",
    why: "그것을 미워하지 않으면, 계속 견디게 됩니다. 배경이 된 불만은 좀처럼 바꾸지 않습니다.",
    fields: [{ key: "q1", rows: 6, placeholder: "참는 법을 배운 그 불만" }],
  },
  {
    kind: "form",
    id: "q2",
    phase: "morning",
    toc: "질문 2 · 세 가지 불평",
    kicker: "아침 · 질문 2",
    articleNo: "2",
    title: "반복해서 불평하면서도, 실제로 바꾸지 않은 것은 무엇인가요?",
    lede: "지난 1년 동안 가장 자주 입 밖에 낸 불평 세 가지를 적으세요.",
    why: "같은 말이 반복되고 행동이 그대로라면, 그 간극이 숨은 목표를 감추고 있습니다.",
    fields: [
      { key: "q2_1", label: "불평 하나", rows: 2 },
      { key: "q2_2", label: "불평 둘", rows: 2 },
      { key: "q2_3", label: "불평 셋", rows: 2 },
    ],
  },
  {
    kind: "form",
    id: "q3",
    phase: "morning",
    toc: "질문 3 · 행동이 말하는 것",
    kicker: "아침 · 질문 3",
    articleNo: "3",
    title: "말 대신 행동만 지켜본 사람이라면, 당신이 정말로 원하는 것이 무엇이라고 결론 내릴까요?",
    lede: "각 불평에 대해 따로 답하세요.",
    why: "행동은 목표를 향합니다. 말은 그 목표를 자주 가립니다. 지켜본 사람의 결론이 더 정직할 때가 많습니다.",
    complaints: true,
    fields: [],
    aside: "질문 2가 비어 있으면, 목차에서 돌아가 불평을 적어도 됩니다. 기억나는 것만 채워도 됩니다.",
  },
  {
    kind: "form",
    id: "q4",
    phase: "morning",
    toc: "질문 4 · 차마 말할 수 없는 진실",
    kicker: "아침 · 질문 4",
    articleNo: "4",
    title: "지금 삶에 대해, 당신이 깊이 존경하는 사람에게는 차마 인정할 수 없는 진실은 무엇인가요?",
    why: "존경하는 사람의 앞에서는 자기기만이 잘 버티지 못합니다.",
    fields: [{ key: "q4", rows: 6 }],
  },
  {
    kind: "prose",
    id: "anti-open",
    phase: "morning",
    toc: "안티비전으로",
    kicker: "아침 · 안티비전",
    duration: "서두르지 말고, 30–45분",
    nextLabel: "5년 뒤의 화요일",
    title: "살고 싶지 않은 삶을, 흐리지 않게",
    blocks: [
      {
        t: "p",
        text: "앞의 질문들은 지금 삶의 통증을 알아차리게 합니다. 이제 그 통증을 안티비전으로 바꿉니다. 절대 살고 싶지 않은 삶을, 변명 없이 보는 일입니다.",
      },
      {
        t: "p",
        text: "그 음의 에너지를 긍정적인 방향의 연료로 쓰려는 것입니다. 막연한 불안은 몸을 움직이지 못합니다. 평범한 하루의 디테일이 움직입니다.",
      },
    ],
  },
  {
    kind: "form",
    id: "q5",
    phase: "morning",
    toc: "질문 5 · 5년 뒤의 화요일",
    kicker: "아침 · 질문 5",
    articleNo: "5",
    title: "앞으로 5년 동안 아무것도 바뀌지 않는다면, 평범한 화요일을 묘사하세요.",
    why: "안티비전은 슬로건이 아니라 감각입니다. 눈 뜨는 곳, 몸, 사람, 일과, 밤의 기분까지 가야 실재가 됩니다.",
    fields: tuesday("q5"),
  },
  {
    kind: "form",
    id: "q6",
    phase: "morning",
    toc: "질문 6 · 10년",
    kicker: "아침 · 질문 6",
    articleNo: "6",
    title: "이번에는 10년입니다.",
    lede: "같은 삶이 10년 이어졌다고 상상하세요.",
    why: "5년은 아직 변명할 수 있습니다. 10년은 놓친 것과 닫힌 문을 보여 줍니다.",
    fields: [
      { key: "q6_missed", label: "무엇을 놓쳤나요?", rows: 3 },
      { key: "q6_closed", label: "어떤 기회가 닫혔나요?", rows: 3 },
      { key: "q6_gaveup", label: "누가 당신을 포기했나요?", rows: 3 },
      { key: "q6_said", label: "당신이 방에 없을 때, 사람들은 당신에 대해 뭐라고 하나요?", rows: 3 },
    ],
    refs: [{ title: "질문 5 · 5년 뒤의 화요일", items: q5 }],
  },
  {
    kind: "form",
    id: "q7",
    phase: "morning",
    toc: "질문 7 · 안전한 버전의 끝",
    kicker: "아침 · 질문 7",
    articleNo: "7",
    title: "인생의 끝입니다. 당신은 안전한 버전을 살았고, 패턴을 한 번도 깨지 않았습니다.",
    why: "안전한 버전은 종종, 아무것도 선택하지 않은 삶입니다. 그 비용을 끝에서 보면 오늘이 달라집니다.",
    fields: [
      { key: "q7_cost", label: "그 대가는 무엇이었나요?", rows: 4 },
      {
        key: "q7_never",
        label: "스스로에게 허락하지 않아, 끝내 느끼지도 시도하지도 되지도 못한 것은 무엇인가요?",
        rows: 4,
      },
    ],
  },
  {
    kind: "form",
    id: "q8",
    phase: "morning",
    toc: "질문 8 · 이미 그 삶을 사는 사람",
    kicker: "아침 · 질문 8",
    articleNo: "8",
    title: "당신 삶 속의 누구가, 방금 묘사한 그 미래를 이미 살고 있나요?",
    lede: "같은 궤적에서 5년, 10년, 20년 앞에 있는 사람입니다.",
    why: "그 미래는 추상적이지 않습니다. 이미 누군가의 몸과 하루로 살고 있습니다.",
    fields: [
      { key: "q8_who", label: "그 사람은 누구인가요?", rows: 3 },
      { key: "q8_feel", label: "당신이 그 사람이 되어 가는 모습을 떠올리면, 어떤 감정이 드나요?", rows: 4 },
    ],
    refs: [
      { title: "질문 5–7에서 묘사한 미래", collapsed: true, items: [...q5, ...q6, ...q7] },
    ],
  },
  {
    kind: "form",
    id: "q9",
    phase: "morning",
    toc: "질문 9 · 버려야 할 정체성",
    kicker: "아침 · 질문 9",
    articleNo: "9",
    title: "정말로 변하려면, 어떤 정체성을 포기해야 하나요?",
    why: "변화는 기술을 더하는 일이기 전에, 자신을 설명하던 문장을 내려놓는 일입니다. 그 문장에는 사회적 가격이 붙어 있습니다.",
    fields: [
      {
        key: "q9_identity",
        label: "정체성 문장",
        placeholder: "나는 ~하는 사람이다.",
        rows: 3,
      },
      {
        key: "q9_cost",
        label: "더 이상 그 사람이 아닐 때, 사회적으로 어떤 대가를 치르게 되나요?",
        rows: 4,
      },
    ],
  },
  {
    kind: "form",
    id: "q10",
    phase: "morning",
    toc: "질문 10 · 가장 창피한 이유",
    kicker: "아침 · 질문 10",
    articleNo: "10",
    title: "당신이 변하지 않은 가장 창피한 이유는 무엇인가요?",
    lede: "합리적으로 들리지 않고, 약하고 무섭고 게으르게 들리는 그 이유입니다.",
    why: "합리적인 이유는 이미 충분히 갖고 있습니다. 창피한 이유가 패턴을 붙들고 있는 경우가 많습니다.",
    fields: [{ key: "q10", rows: 5 }],
  },
  {
    kind: "form",
    id: "q11",
    phase: "morning",
    toc: "질문 11 · 무엇을 보호하나",
    kicker: "아침 · 질문 11",
    articleNo: "11",
    title: "지금의 행동이 자기 보호라면, 정확히 무엇을 보호하고 있나요?",
    why: "많은 미룸과 머무름은 게으름이 아니라 보호입니다. 무엇을 지키는지 알아야, 그 보호의 값도 보입니다.",
    fields: [
      { key: "q11_what", label: "무엇을 보호하고 있나요?", rows: 4 },
      { key: "q11_cost", label: "그 보호는 당신에게 무엇을 치르게 하고 있나요?", rows: 4 },
    ],
  },
  {
    kind: "prose",
    id: "vision-open",
    phase: "morning",
    toc: "비전으로",
    kicker: "아침 · 비전",
    duration: "20–30분",
    nextLabel: "3년 뒤의 화요일",
    title: "그 에너지를, 원하는 쪽을 향하게",
    blocks: [
      {
        t: "p",
        text: "정직하게 답했다면, 지금 삶에 대한 불편함이나 메스꺼움이 올라올 수 있습니다. 그 에너지를 긍정적인 쪽으로 돌립니다.",
      },
      {
        t: "p",
        text: "필요한 것은 완성된 비전이 아닙니다. 최소 버전의 비전입니다. 비전은 제품과 같아서, 처음에는 흐리고, 시간과 경험 속에서 선명해집니다.",
      },
      {
        t: "note",
        text: "원문 질문 번호는 12가 없고 13으로 이어집니다. 여기서도 그 번호를 그대로 씁니다. 글을 옆에 두고 비교할 때 어긋나지 않게 하려는 것입니다.",
      },
    ],
  },
  {
    kind: "form",
    id: "q13",
    phase: "morning",
    toc: "질문 13 · 원하는 화요일",
    kicker: "아침 · 질문 13",
    articleNo: "13",
    title: "현실성은 잠시 내려놓으세요. 손가락을 튕기면 3년 뒤, 다른 삶을 살고 있습니다.",
    lede: "현실적인 삶이 아니라, 당신이 정말로 원하는 삶입니다. 평범한 화요일을 질문 5와 같은 밀도로 적으세요.",
    why: "계획 전에, 당신이 실제로 원하는 화요일이 필요합니다. 현실성은 그다음의 도구입니다.",
    fields: tuesday("q13"),
    refs: [{ title: "질문 5 · 바꾸지 않았을 때의 화요일", collapsed: true, items: q5 }],
  },
  {
    kind: "form",
    id: "q14",
    phase: "morning",
    toc: "질문 14 · 자연스러운 정체성",
    kicker: "아침 · 질문 14",
    articleNo: "14",
    title: "그 삶이 억지스럽지 않고 자연스럽게 느껴지려면, 당신 자신에 대해 무엇을 믿어야 하나요?",
    lede: "정체성 문장을 쓰세요.",
    why: "의지로 버티는 하루는 곧 무너집니다. 그 삶이 자연스러워지는 믿음이, 행동이 따라오는 자리입니다.",
    fields: [
      {
        key: "q14",
        label: "나는 ~하는 사람이다.",
        placeholder: "나는 ~하는 사람이다.",
        rows: 4,
      },
    ],
    refs: [
      {
        title: "질문 13 · 원하는 화요일",
        collapsed: true,
        items: tuesday("q13").map((field) => ({
          key: field.key,
          label: field.label ?? "",
        })),
      },
    ],
  },
  {
    kind: "form",
    id: "q15",
    phase: "morning",
    toc: "질문 15 · 이번 주의 한 가지",
    kicker: "아침 · 질문 15",
    articleNo: "15",
    title: "이미 그 사람이라면, 이번 주에 하게 될 한 가지는 무엇인가요?",
    why: "정체성은 문장으로 끝나지 않습니다. 이미 그 사람이라면 하게 될 행동 하나가 첫 증거입니다.",
    fields: [{ key: "q15", rows: 4 }],
    refs: [{ title: "질문 14 · 정체성 문장", items: [{ key: "q14", label: "나는 ~하는 사람이다" }] }],
  },
  {
    kind: "prose",
    id: "morning-close",
    phase: "morning",
    toc: "아침을 닫으며",
    kicker: "아침 · 마무리",
    nextLabel: "낮의 알림 만들기",
    title: "발굴은 여기까지입니다",
    blocks: [
      {
        t: "p",
        text: "원문은 이 질문들을 아침 가장 먼저 답하라고 합니다. 이미 아침이 지났다면, 적은 답을 붙들고 남은 하루를 지나가면 됩니다. 비어 있는 질문은 목차에서 언제든 돌아올 수 있습니다.",
      },
      {
        t: "p",
        text: "일기를 쓴 것만으로는 사람이 바뀌지 않습니다. 같은 패턴으로 오늘을 보내면, 같은 사람으로 남습니다. 낮에는 그 패턴을 일부러 끊습니다.",
      },
    ],
  },
  {
    kind: "interrupt-setup",
    id: "interrupt-setup",
    phase: "day",
    toc: "알림 시각 고르기",
    kicker: "낮 · 알림",
    nextLabel: "오늘의 질문 목록",
  },
  {
    kind: "interrupt-day",
    id: "interrupt-day",
    phase: "day",
    toc: "낮의 질문",
    kicker: "낮 · 질문",
    nextLabel: "저녁 종합으로",
  },
  {
    kind: "prose",
    id: "evening-open",
    phase: "evening",
    toc: "저녁을 열며",
    kicker: "저녁 · 종합",
    duration: "30–45분",
    nextLabel: "오늘 이후의 진실",
    title: "통찰을, 내일의 방향으로",
    blocks: [
      {
        t: "p",
        text: "하루의 질문을 지나왔다면, 방향을 바꿀 만한 통찰이 하나쯤 남았을 수 있습니다. 이제 그것을 숨기지 않고, 당신이 누구인지에 통합하고, 내일부터의 움직임으로 고정합니다.",
      },
      {
        t: "p",
        text: "이어서 적을 목표는 성취의 트로피가 아닙니다. 목표는 미래를 향한 시선이고, 그 시선이 알아차림과 행동을 고릅니다. 결승선을 걱정하지 마세요. 즐거움은 진전 속에 있습니다.",
      },
      {
        t: "note",
        text: "각 질문 위에는, 아침과 낮에 적은 답 가운데 이 단계가 기대는 것을 펼쳐 두었습니다. 다시 읽으며 적으세요.",
      },
    ],
  },
  {
    kind: "form",
    id: "q16",
    phase: "evening",
    toc: "질문 16 · 막혀 있던 이유",
    kicker: "저녁 · 질문 16",
    articleNo: "16",
    title: "오늘을 보낸 지금, 당신이 막혀 있던 이유 중 가장 진실하게 느껴지는 것은 무엇인가요?",
    why: "막힌 이유에 대한 가장 진실한 한 줄이, 오늘 하루의 수확입니다.",
    fields: [{ key: "q16", rows: 6 }],
    refs: [
      { title: "아침의 발굴", collapsed: true, items: antiDeep },
      { title: "낮에 적은 답", collapsed: true, items: dayNotes },
    ],
  },
  {
    kind: "form",
    id: "q17",
    phase: "evening",
    toc: "질문 17 · 진짜 적",
    kicker: "저녁 · 질문 17",
    articleNo: "17",
    title: "진짜 적은 무엇인가요?",
    lede: "분명히 이름 붙이세요. 환경이 아닙니다. 다른 사람도 아닙니다. 무대를 움직여 온 내면의 패턴, 또는 믿음입니다.",
    why: "환경과 타인에게 이름을 붙이면, 패턴은 그대로 무대를 지배합니다. 적은 안에 있습니다.",
    fields: [{ key: "q17", rows: 5 }],
    refs: [{ title: "질문 16", items: [{ key: "q16", label: "막혀 있던 이유" }] }],
  },
  {
    kind: "form",
    id: "q18",
    phase: "evening",
    toc: "질문 18 · 한 문장의 안티비전",
    kicker: "저녁 · 질문 18",
    articleNo: "18",
    title: "당신의 삶이 절대 이렇게 되기를 거부하는 내용을, 한 문장으로 쓰세요.",
    lede: "압축된 안티비전입니다. 다시 읽었을 때 무언가 느껴져야 합니다.",
    why: "긴 공포보다, 몸이 반응하는 한 문장이 판돈으로 작동합니다.",
    fields: [{ key: "q18", rows: 4 }],
    refs: [{ title: "아침의 안티비전", collapsed: true, items: antiDeep }],
  },
  {
    kind: "form",
    id: "q19",
    phase: "evening",
    toc: "질문 19 · 한 문장의 비전",
    kicker: "저녁 · 질문 19",
    articleNo: "19",
    title: "당신이 만들어 가는 방향을, 한 문장으로 쓰세요.",
    lede: "이 문장은 변해 갈 것입니다. 비전의 최소 버전입니다.",
    why: "비전은 완성품이 아닙니다. 변해 갈 것을 알면서 적는 최소 버전입니다.",
    fields: [{ key: "q19", rows: 4 }],
    refs: [{ title: "아침의 비전", collapsed: true, items: visionDeep }],
  },
  {
    kind: "form",
    id: "q20",
    phase: "evening",
    toc: "질문 20 · 1년의 렌즈",
    kicker: "저녁 · 질문 20",
    articleNo: "20",
    title: "1년 뒤에 옛 패턴을 깼다고 알려면, 무엇이 사실이어야 하나요?",
    lede: "구체적인 것 하나만.",
    why: "1년 뒤의 증거는 기분이 아니라, 확인할 수 있는 사실이어야 합니다.",
    fields: [{ key: "q20", rows: 5 }],
    refs: [
      {
        title: "압축한 두 문장",
        items: [
          { key: "q18", label: "질문 18 · 안티비전" },
          { key: "q19", label: "질문 19 · 비전" },
          { key: "q17", label: "질문 17 · 적" },
        ],
      },
    ],
  },
  {
    kind: "form",
    id: "q21",
    phase: "evening",
    toc: "질문 21 · 1개월의 렌즈",
    kicker: "저녁 · 질문 21",
    articleNo: "21",
    title: "1년의 렌즈가 계속 가능하려면, 한 달 뒤에 무엇이 사실이어야 하나요?",
    why: "1년은 멀고, 내일 하기엔 큽니다. 한 달은 그 렌즈가 아직 가능한지 검증하는 거리입니다.",
    fields: [{ key: "q21", rows: 5 }],
    refs: [{ title: "질문 20 · 1년", items: [{ key: "q20", label: "1년 뒤에 사실이어야 하는 것" }] }],
  },
  {
    kind: "form",
    id: "q22",
    phase: "evening",
    toc: "질문 22 · 하루의 렌즈",
    kicker: "저녁 · 질문 22",
    articleNo: "22",
    title: "당신이 되어 가는 사람이라면 애쓰지 않고 그냥 할, 내일 시간을 막아 둘 행동 2–3가지는 무엇인가요?",
    why: "되어 가는 사람은 그 행동을 매번 결심하지 않습니다. 그냥 합니다. 두 가지면 충분하고, 세 가지를 넘기지 마세요.",
    fields: [
      { key: "q22_1", label: "내일의 행동 하나", rows: 3 },
      { key: "q22_2", label: "내일의 행동 둘", rows: 3 },
      { key: "q22_3", label: "내일의 행동 셋", rows: 3, optional: true },
    ],
    refs: [
      {
        title: "정체성과 한 달",
        items: [
          { key: "q14", label: "질문 14 · 정체성" },
          { key: "q21", label: "질문 21 · 한 달" },
        ],
      },
    ],
  },
  {
    kind: "prose",
    id: "distill-open",
    phase: "plan",
    toc: "여섯 가지로 모으기",
    kicker: "계획 · 증류",
    duration: "15–20분",
    nextLabel: "안티비전 쓰기",
    title: "새 페이지에 여섯 가지를 적습니다",
    blocks: [
      {
        t: "p",
        text: "오늘 적은 것을 하나의 방향으로 모읍니다. 아래 여섯 가지는 달성용 트로피가 아닙니다. 세상을 보는 렌즈입니다. 문장은 변해도 됩니다.",
      },
      {
        t: "items",
        items: [
          { title: "안티비전", text: "다시는 경험하고 싶지 않은 삶. 존재의 골칫거리." },
          { title: "비전", text: "원한다고 생각하고, 향해 가며 더 선명해질 삶." },
          { title: "1년 목표", text: "1년 뒤의 모습. 원하는 삶에 더 가까운가." },
          { title: "1개월 프로젝트", text: "배울 것, 익힐 기술, 만들어서 1년 목표에 가까워질 것." },
          { title: "일일 레버", text: "프로젝트를 끝에 더 가깝게 당기는 우선 과제 2–3개." },
          { title: "제약", text: "비전을 바닥부터 이루기 위해, 포기하지 않을 것." },
        ],
      },
      {
        t: "p",
        text: "각 화면에는 이미 적은 답을 띄워 둡니다. 저녁 문장이 그대로 맞으면 불러오고, 아니면 더 선명하게 고쳐 쓰세요.",
      },
    ],
  },
  {
    kind: "form",
    id: "syn-anti",
    phase: "plan",
    toc: "안티비전",
    kicker: "계획 · 안티비전",
    title: "내 존재의 골칫거리, 다시는 겪고 싶지 않은 삶은 무엇인가요?",
    why: "이것이 판돈입니다. 지거나 포기했을 때 남는 삶입니다. 읽을 때 무언가 느껴지는 문장으로 남기세요.",
    fields: [
      {
        key: "syn_anti",
        rows: 5,
        seedFrom: "q18",
        seedLabel: "질문 18의 문장 불러오기",
      },
    ],
    refs: [
      { title: "질문 18", items: [{ key: "q18", label: "한 문장의 안티비전" }] },
      { title: "아침의 안티비전", collapsed: true, items: antiDeep },
    ],
  },
  {
    kind: "form",
    id: "syn-vision",
    phase: "plan",
    toc: "비전",
    kicker: "계획 · 비전",
    title: "내가 원한다고 믿고, 향해 가면서 더 선명해질 삶은 무엇인가요?",
    why: "이것이 승리 조건입니다. 게임이 변하기 전까지, 이기는 법입니다.",
    fields: [
      {
        key: "syn_vision",
        rows: 5,
        seedFrom: "q19",
        seedLabel: "질문 19의 문장 불러오기",
      },
    ],
    refs: [
      { title: "질문 19", items: [{ key: "q19", label: "한 문장의 비전" }] },
      { title: "아침의 비전", collapsed: true, items: visionDeep },
    ],
  },
  {
    kind: "form",
    id: "syn-year",
    phase: "plan",
    toc: "1년 목표",
    kicker: "계획 · 1년",
    title: "1년 뒤 내 삶은 어떤 모습인가요?",
    lede: "그리고 그것은 원하는 삶에 더 가까운가요?",
    why: "1년 목표는 미션입니다. 이 시기의 단 하나의 우선순위입니다.",
    fields: [
      {
        key: "syn_year",
        label: "1년 뒤의 삶",
        rows: 4,
        seedFrom: "q20",
        seedLabel: "질문 20 불러오기",
      },
      { key: "syn_year_closer", label: "그것은 원하는 삶에 더 가까운가요?", rows: 3 },
    ],
    refs: [
      { title: "질문 20", items: [{ key: "q20", label: "1년의 렌즈" }] },
      {
        title: "비전과 안티비전",
        items: [
          { key: "syn_anti", label: "안티비전" },
          { key: "syn_vision", label: "비전" },
        ],
      },
    ],
  },
  {
    kind: "form",
    id: "syn-month",
    phase: "plan",
    toc: "1개월 프로젝트",
    kicker: "계획 · 1개월",
    title: "한 달 안에, 1년 목표에 가까워지려면 무엇을 배우고 만들고 있나요?",
    why: "1개월 프로젝트는 보스전입니다. 경험치를 얻고 전리품을 가져오는 싸움입니다.",
    fields: [
      { key: "syn_learn", label: "무엇을 배워야 하나요?", rows: 3 },
      { key: "syn_skill", label: "어떤 기술을 익혀야 하나요?", rows: 3 },
      { key: "syn_build", label: "무엇을 만들 수 있나요?", rows: 3 },
    ],
    aside: "질문 21의 한 달을, 배움과 기술과 제작으로 쪼개 적으세요.",
    refs: [{ title: "질문 21 · 한 달 뒤에 사실이어야 하는 것", items: [{ key: "q21", label: "1개월의 렌즈" }] }],
  },
  {
    kind: "form",
    id: "syn-daily",
    phase: "plan",
    toc: "일일 레버",
    kicker: "계획 · 매일",
    title: "프로젝트를 끝에 더 가깝게 당기는, 우선순위가 높은 과제는 무엇인가요?",
    lede: "2–3가지. 그 이상은 레버가 아니라 목록입니다.",
    why: "일일 레버는 퀘스트입니다. 새로운 기회를 여는 매일의 과정입니다.",
    fields: [
      {
        key: "syn_d1",
        label: "레버 하나",
        rows: 3,
        seedFrom: "q22_1",
        seedLabel: "질문 22의 첫 행동 불러오기",
      },
      {
        key: "syn_d2",
        label: "레버 둘",
        rows: 3,
        seedFrom: "q22_2",
        seedLabel: "질문 22의 둘째 행동 불러오기",
      },
      {
        key: "syn_d3",
        label: "레버 셋",
        rows: 3,
        optional: true,
        seedFrom: "q22_3",
        seedLabel: "질문 22의 셋째 행동 불러오기",
      },
    ],
    refs: [
      {
        title: "질문 22 · 내일 막아 둘 행동",
        items: [
          { key: "q22_1", label: "행동 하나" },
          { key: "q22_2", label: "행동 둘" },
          { key: "q22_3", label: "행동 셋" },
        ],
      },
    ],
  },
  {
    kind: "form",
    id: "syn-rules",
    phase: "plan",
    toc: "제약",
    kicker: "계획 · 제약",
    title: "비전을 바닥부터 이루기 위해, 당신은 무엇을 포기하지 않을 건가요?",
    why: "제약은 규칙입니다. 한계가 창의성을 부릅니다. 비전을 위해 삶 전체를 태우는 거래는, 여기서 거절합니다.",
    fields: [{ key: "syn_rules", rows: 5 }],
    refs: [
      {
        title: "지키고 있는 비전",
        items: [
          { key: "syn_vision", label: "비전" },
          { key: "q14", label: "질문 14 · 정체성" },
        ],
      },
    ],
  },
  {
    kind: "prose",
    id: "game-map",
    phase: "plan",
    toc: "삶을 게임으로",
    kicker: "계획 · 게임",
    nextLabel: "한 장으로 보기",
    title: "이제 이 여섯이 하나의 판입니다",
    blocks: [
      {
        t: "p",
        text: "게임은 몰입의 구조를 가장 선명하게 보여 줍니다. 이기는 법, 판돈, 미션, 보스, 매일의 퀘스트, 규칙. 그 구조를 삶에 거꾸로 얹으면, 주의가 흩어지기 어렵습니다.",
      },
      {
        t: "items",
        items: [
          { title: "비전은 승리 조건", text: "게임이 변하기 전까지, 이기는 법입니다." },
          { title: "안티비전은 판돈", text: "지거나 포기했을 때 남는 삶입니다." },
          { title: "1년 목표는 미션", text: "이 시기의 단 하나의 우선순위입니다." },
          { title: "1개월 프로젝트는 보스전", text: "경험치를 얻고 전리품을 챙기는 싸움입니다." },
          { title: "일일 레버는 퀘스트", text: "새로운 기회를 여는 매일의 과정입니다." },
          { title: "제약은 규칙", text: "한계가 창의성을 부릅니다." },
        ],
      },
      {
        t: "p",
        text: "이 원들은 겹겹의 막이 되어, 반짝이는 방해로부터 마음을 지킵니다. 판을 오래 둘수록 이 막은 곧 당신이 되고, 다른 방식은 어색해집니다.",
      },
    ],
  },
  {
    kind: "plan",
    id: "plan",
    phase: "plan",
    toc: "한 장의 계획",
    kicker: "계획 · 한 장",
  },
];

export function getStep(id: string): Step {
  return STEPS.find((step) => step.id === id) ?? STEPS[0];
}

export function stepIndex(id: string): number {
  const index = STEPS.findIndex((step) => step.id === id);
  return index < 0 ? 0 : index;
}

export function fieldsFor(step: Step, answers: Record<string, string>): FieldDef[] {
  if (step.kind !== "form") return [];
  if (!step.complaints) return step.fields;
  return [1, 2, 3].map((n) => ({
    key: `q3_${n}`,
    label: answers[`q2_${n}`]?.trim() || `불평 ${n} · 아직 적지 않음`,
    placeholder: "말 대신 행동만 본 사람이 내릴 결론",
    rows: 4,
  }));
}
