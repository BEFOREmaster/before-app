export type TimeSlotKey = "wake" | "morning" | "lunch" | "dinner" | "bedtime";

export interface TimeSlotMeta {
  key: TimeSlotKey;
  label: string;
  timeHint: string;
  emoji: string;
  desc: string;
}

export const TIME_SLOTS: TimeSlotMeta[] = [
  { key: "wake", label: "기상 직후 (공복)", timeHint: "07:00 전후", emoji: "🌅", desc: "위산이 안정된 공복 흡수 최적 성분" },
  { key: "morning", label: "아침 식후", timeHint: "08:30 전후", emoji: "☀️", desc: "하루 활력·대사를 돕는 수용성 성분" },
  { key: "lunch", label: "점심 식후", timeHint: "13:00 전후", emoji: "🍱", desc: "식사 지방과 함께 흡수되는 지용성 성분" },
  { key: "dinner", label: "저녁 식후", timeHint: "19:30 전후", emoji: "🌆", desc: "간 회복·미네랄 보충·식후 대사 케어" },
  { key: "bedtime", label: "취침 전", timeHint: "22:30 전후", emoji: "🌙", desc: "긴장 완화·수면·근육 이완 성분" },
];

export interface ScheduleIngredient {
  id: string;
  name: string;
  emoji: string;
  group: "건기식" | "비타민·미네랄" | "운동·다이어트";
  defaultSlot: TimeSlotKey;
  tip: string;
}

export const SCHEDULE_INGREDIENTS: ScheduleIngredient[] = [
  { id: "probiotics", name: "유산균", emoji: "🦠", group: "건기식", defaultSlot: "wake", tip: "기상 직후 미지근한 물 1컵과 공복 섭취" },
  { id: "iron", name: "철분", emoji: "🩸", group: "비타민·미네랄", defaultSlot: "wake", tip: "공복 섭취 시 흡수율↑ (속쓰림 시 식후·비타민C와 함께)" },
  { id: "collagen", name: "콜라겐", emoji: "🌸", group: "건기식", defaultSlot: "wake", tip: "아침 공복 또는 취침 전 공복 섭취 권장" },
  { id: "multivitamin", name: "종합비타민", emoji: "💊", group: "비타민·미네랄", defaultSlot: "morning", tip: "빈속 속쓰림 방지를 위해 아침 식후 섭취" },
  { id: "vitb", name: "비타민B군", emoji: "⚡", group: "비타민·미네랄", defaultSlot: "morning", tip: "저녁 섭취 시 수면 방해 가능 → 아침 식후 권장" },
  { id: "vitc", name: "비타민C", emoji: "🍊", group: "비타민·미네랄", defaultSlot: "morning", tip: "철분 흡수 보조, 위장 예민 시 식후 섭취" },
  { id: "redginseng", name: "홍삼", emoji: "🍯", group: "건기식", defaultSlot: "morning", tip: "각성 작용이 있어 오전·점심 식후 섭취 권장" },
  { id: "folate", name: "엽산·비오틴", emoji: "💛", group: "비타민·미네랄", defaultSlot: "morning", tip: "수용성 비타민으로 아침 식후 규칙적 섭취" },
  { id: "omega3", name: "오메가3", emoji: "🐟", group: "건기식", defaultSlot: "lunch", tip: "지용성 성분으로 기름기 있는 점심 식사 직후 최적" },
  { id: "vitd", name: "비타민D3", emoji: "☀️", group: "비타민·미네랄", defaultSlot: "lunch", tip: "지용성 + 저녁 멜라토닌 억제 가능 → 점심 식후 권장" },
  { id: "lutein", name: "루테인·지아잔틴", emoji: "👁", group: "건기식", defaultSlot: "lunch", tip: "지용성 카로티노이드 → 점심 식후 섭취" },
  { id: "coq10", name: "코엔자임Q10", emoji: "❤️", group: "건기식", defaultSlot: "lunch", tip: "지용성 성분 → 오메가3와 함께 점심 식후 시너지" },
  { id: "acv", name: "애사비", emoji: "🍎", group: "운동·다이어트", defaultSlot: "lunch", tip: "탄수화물 식사 15분 전 물 희석(치아 보호 위해 빨대 권장)" },
  { id: "catechin", name: "체지방컷(카테킨)", emoji: "🔥", group: "운동·다이어트", defaultSlot: "lunch", tip: "카페인 함유 시 저녁 피하고 점심 식후 섭취" },
  { id: "milkthistle", name: "밀크씨슬", emoji: "🌿", group: "건기식", defaultSlot: "dinner", tip: "회식·야근 후 간 대사 회복을 위해 저녁 식후 섭취" },
  { id: "zinc", name: "아연", emoji: "🛡", group: "비타민·미네랄", defaultSlot: "dinner", tip: "빈속 울렁임 주의 → 저녁 식후 섭취(철분과 시간 분리)" },
  { id: "calcium", name: "칼슘", emoji: "🦴", group: "비타민·미네랄", defaultSlot: "dinner", tip: "위산 분비가 활발한 저녁 식후 섭취(철분과 2시간 이상 간격)" },
  { id: "msm", name: "관절(MSM·콘드로이친)", emoji: "💪", group: "건기식", defaultSlot: "dinner", tip: "위장 부담 완화를 위해 저녁 식후 섭취" },
  { id: "creatine", name: "크레아틴·프로틴", emoji: "🥤", group: "운동·다이어트", defaultSlot: "dinner", tip: "운동 직후 또는 저녁 식후 충분한 수분과 함께 섭취" },
  { id: "fiber", name: "차전자피·효소", emoji: "🌾", group: "운동·다이어트", defaultSlot: "dinner", tip: "충분한 물(250ml+)과 섭취, 다른 영양제와 1~2시간 간격" },
  { id: "magnesium", name: "마그네슘", emoji: "🌙", group: "비타민·미네랄", defaultSlot: "bedtime", tip: "근육·신경 이완 작용 → 저녁 식후 또는 취침 1시간 전" },
  { id: "theanine", name: "테아닌·수면성분", emoji: "🧘", group: "건기식", defaultSlot: "bedtime", tip: "긴장 완화·수면 질 개선을 위해 취침 30~60분 전" },
];

export interface PrescriptionDrug {
  id: string;
  name: string;
  emoji: string;
  examples: string;
  slot: TimeSlotKey;
  rule: string;
}

export const PRESCRIPTION_DRUGS: PrescriptionDrug[] = [
  { id: "thyroid", name: "갑상선 호르몬제", emoji: "🦋", examples: "씬지로이드 등", slot: "wake", rule: "기상 직후 단독 공복 복용 (미네랄·영양제와 최소 4시간 간격)" },
  { id: "bp", name: "혈압약", emoji: "❤️‍🩹", examples: "암로디핀·발사르탄 등", slot: "morning", rule: "매일 같은 시간 복용 (혈행·혈압 영양제 병용 시 혈압 체크)" },
  { id: "bloodthinner", name: "혈전용해제·항응고제", emoji: "🩸", examples: "와파린·아스피린 등", slot: "morning", rule: "오메가3·비타민E·홍삼·비타민K 병용 전 주치의 상담 필수" },
  { id: "diabetes", name: "당뇨약", emoji: "📉", examples: "메트포르민 등", slot: "morning", rule: "바나바잎·애사비·홍삼 병용 시 저혈당 모니터링 필요" },
  { id: "statin", name: "고지혈증약 (스타틴)", emoji: "🩺", examples: "아토르바스타틴 등", slot: "dinner", rule: "홍국(모나콜린K) 병용 금지 · 코큐텐은 보충 시너지 가능" },
  { id: "antibiotic", name: "항생제", emoji: "💊", examples: "테트라사이클린·퀴놀론 등", slot: "morning", rule: "철분·마그네슘·칼슘·아연·유산균과 최소 2~4시간 간격" },
  { id: "stomach", name: "위장약·제산제", emoji: "🫧", examples: "PPI·알마겔 등", slot: "morning", rule: "철분·칼슘·마그네슘 흡수 저하 가능 → 2시간 이상 간격" },
  { id: "osteoporosis", name: "골다공증약", emoji: "🦴", examples: "비스포스포네이트 등", slot: "wake", rule: "기상 직후 물과 단독 복용, 칼슘·마그네슘과 최소 2시간 간격" },
];

export interface ScheduleWarning {
  severity: "danger" | "warn" | "info";
  title: string;
  detail: string;
}

export function buildDailySchedule(selectedIngs: string[], selectedDrugs: string[]) {
  const ingSet = new Set(selectedIngs);
  const drugSet = new Set(selectedDrugs);

  const slots: Record<
    TimeSlotKey,
    { id: string; name: string; emoji: string; tip: string; isDrug?: boolean; shiftedNote?: string }[]
  > = {
    wake: [],
    morning: [],
    lunch: [],
    dinner: [],
    bedtime: [],
  };

  // Place prescription drugs first
  PRESCRIPTION_DRUGS.forEach((d) => {
    if (drugSet.has(d.id)) {
      slots[d.slot].push({
        id: `drug_${d.id}`,
        name: `[처방약] ${d.name}`,
        emoji: d.emoji,
        tip: d.rule,
        isDrug: true,
      });
    }
  });

  // Auto-allocate supplements with smart conflict avoidance
  SCHEDULE_INGREDIENTS.forEach((ing) => {
    if (!ingSet.has(ing.id)) return;
    let targetSlot: TimeSlotKey = ing.defaultSlot;
    let shiftedNote = "";

    // If thyroid or osteoporosis drug is taken at wake, move wake minerals/iron to lunch/dinner
    if ((drugSet.has("thyroid") || drugSet.has("osteoporosis")) && ing.id === "iron") {
      targetSlot = "lunch";
      shiftedNote = "갑상선·골다공증약과 4시간 이상 간격 확보를 위해 점심으로 자동 이동";
    }
    if ((drugSet.has("thyroid") || drugSet.has("osteoporosis")) && ing.id === "probiotics") {
      targetSlot = "morning";
      shiftedNote = "기상 직후 단독 복용 처방약과 겹치지 않도록 아침으로 조정";
    }
    // If iron + calcium or iron + magnesium both selected, keep iron at wake/morning and calcium/magnesium at dinner/bedtime
    if (ing.id === "calcium" && ingSet.has("iron") && targetSlot === "morning") {
      targetSlot = "dinner";
      shiftedNote = "철분과 흡수 경쟁 방지를 위해 저녁으로 분리";
    }
    // If antibiotics taken in morning, move zinc/magnesium/calcium to dinner/bedtime and probiotics to lunch/dinner
    if (drugSet.has("antibiotic") && ing.id === "probiotics") {
      targetSlot = "lunch";
      shiftedNote = "아침 항생제와 최소 2시간 간격 확보를 위해 점심으로 이동";
    }
    if (drugSet.has("antibiotic") && ing.id === "iron") {
      targetSlot = "dinner";
      shiftedNote = "항생제 흡수 방해 방지를 위해 저녁으로 분리";
    }

    slots[targetSlot].push({
      id: ing.id,
      name: ing.name,
      emoji: ing.emoji,
      tip: ing.tip,
      shiftedNote: shiftedNote || undefined,
    });
  });

  const warnings: ScheduleWarning[] = [];

  // 1. Iron vs Calcium / Magnesium / Zinc / Multivitamin
  if (ingSet.has("iron") && (ingSet.has("calcium") || ingSet.has("magnesium") || ingSet.has("zinc"))) {
    const others = [
      ingSet.has("calcium") ? "칼슘" : "",
      ingSet.has("magnesium") ? "마그네슘" : "",
      ingSet.has("zinc") ? "아연" : "",
    ]
      .filter(Boolean)
      .join("·");
    warnings.push({
      severity: "warn",
      title: `철분 ↔ ${others} 최소 2시간 간격 필수`,
      detail: `철분과 ${others}은 장내 흡수 통로가 겹쳐 동시에 먹으면 흡수율이 떨어집니다. 철분은 기상/점심, ${others}은 저녁·취침 전으로 분리 배분했습니다.`,
    });
  }

  // 2. Thyroid drug + Iron / Calcium / Magnesium / Multivitamin
  if (
    drugSet.has("thyroid") &&
    (ingSet.has("iron") || ingSet.has("calcium") || ingSet.has("magnesium") || ingSet.has("multivitamin"))
  ) {
    warnings.push({
      severity: "danger",
      title: "갑상선 호르몬제 ↔ 미네랄(철분·칼슘·마그네슘) 4시간 간격 필수",
      detail:
        "갑상선약은 철분·칼슘·마그네슘·종합비타민과 함께 복용하면 약물 흡수가 크게 저하됩니다. 기상 직후 갑상선약을 단독 복용하고 최소 4시간 뒤에 영양제를 드세요.",
    });
  }

  // 3. Blood thinner + Omega3 / Red Ginseng / Vitamin E
  if (drugSet.has("bloodthinner") && (ingSet.has("omega3") || ingSet.has("redginseng"))) {
    warnings.push({
      severity: "danger",
      title: "혈전용해제(와파린·아스피린) ↔ 오메가3·홍삼 병용 주의",
      detail:
        "혈액 응고 억제 작용이 겹쳐 멍·출혈 위험이 높아질 수 있습니다. 반드시 처방 의사·약사와 상담 후 복용 여부를 결정하세요.",
    });
  }

  // 4. Antibiotics + Probiotics / Iron / Magnesium / Calcium / Zinc
  if (
    drugSet.has("antibiotic") &&
    (ingSet.has("probiotics") || ingSet.has("iron") || ingSet.has("magnesium") || ingSet.has("calcium") || ingSet.has("zinc"))
  ) {
    warnings.push({
      severity: "danger",
      title: "항생제 ↔ 유산균·미네랄(철분·마그네슘·칼슘·아연) 2~4시간 간격",
      detail:
        "항생제가 유산균을 사멸시키거나 미네랄과 결합해 약효를 떨어뜨릴 수 있습니다. 항생제 복용 후 최소 2~4시간 간격을 두고 섭취하세요.",
    });
  }

  // 5. Blood pressure drug + CoQ10 / Omega3
  if (drugSet.has("bp") && (ingSet.has("coq10") || ingSet.has("omega3"))) {
    warnings.push({
      severity: "warn",
      title: "혈압약 ↔ 코엔자임Q10·오메가3 혈압 저하 모니터링",
      detail:
        "혈압 강하 작용이 겹쳐 어지럼증이 생길 수 있습니다. 초기 1~2주간 혈압 변화를 확인하며 섭취하세요.",
    });
  }

  // 6. Diabetes drug + ACV / Red Ginseng
  if (drugSet.has("diabetes") && (ingSet.has("acv") || ingSet.has("redginseng"))) {
    warnings.push({
      severity: "warn",
      title: "당뇨약 ↔ 애사비·홍삼 저혈당 주의",
      detail:
        "혈당 조절 작용이 중복되어 저혈당이 올 수 있으므로 식후 혈당 수치를 확인하면서 조절하세요.",
    });
  }

  // 7. Statin + CoQ10 (synergy) / Red Yeast Rice warning
  if (drugSet.has("statin")) {
    warnings.push({
      severity: "info",
      title: "고지혈증약(스타틴) 복용 시 홍국 금지 · 코큐텐은 보충 도움",
      detail:
        "스타틴 복용 중에는 홍국(모나콜린K) 제품 병용을 피해야 합니다. 반면 코엔자임Q10은 스타틴 복용 시 고갈되기 쉬워 점심 식후 보충이 도움이 됩니다.",
    });
  }

  // 8. Stomach drug + Iron / Calcium / Magnesium
  if (drugSet.has("stomach") && (ingSet.has("iron") || ingSet.has("calcium") || ingSet.has("magnesium"))) {
    warnings.push({
      severity: "warn",
      title: "위장약·제산제 ↔ 철분·칼슘·마그네슘 2시간 간격",
      detail:
        "위산 분비를 억제하는 위장약과 미네랄을 동시에 복용하면 흡수율이 떨어질 수 있어 2시간 이상 간격을 권장합니다.",
    });
  }

  // 9. Osteoporosis drug + Calcium / Magnesium / Iron
  if (drugSet.has("osteoporosis") && (ingSet.has("calcium") || ingSet.has("magnesium") || ingSet.has("iron"))) {
    warnings.push({
      severity: "danger",
      title: "골다공증약 ↔ 칼슘·마그네슘·철분 최소 2시간 간격 필수",
      detail:
        "골다공증약은 기상 직후 맹물과 단독 복용해야 하며, 칼슘·마그네슘·철분은 최소 2시간 이상 지난 저녁 식후로 분리하세요.",
    });
  }

  // 10. Fiber (psyllium) + anything else
  if (ingSet.has("fiber") && (selectedIngs.length > 1 || selectedDrugs.length > 0)) {
    warnings.push({
      severity: "warn",
      title: "차전자피·식이섬유 ↔ 다른 영양제·처방약 1~2시간 간격",
      detail:
        "식이섬유가 다른 성분이나 약물을 흡착해 체외로 배출할 수 있으므로 최소 1~2시간 간격을 두고 충분한 물과 함께 드세요.",
    });
  }

  // 11. Catechin (caffeine) + Iron / Magnesium / Sleep
  if (ingSet.has("catechin") && (ingSet.has("iron") || ingSet.has("theanine"))) {
    warnings.push({
      severity: "warn",
      title: "카테킨(녹차추출물) ↔ 철분 흡수 저하 · 저녁 수면 방해 주의",
      detail:
        "녹차 카테킨의 탄닌·카페인 성분이 철분 흡수를 방해하고 수면을 방해할 수 있어 점심 식후로 분리 섭취하세요.",
    });
  }

  // 12. Good synergy notice: Iron + Vitamin C
  if (ingSet.has("iron") && ingSet.has("vitc")) {
    warnings.push({
      severity: "info",
      title: "시너지 조합: 철분 + 비타민C",
      detail:
        "비타민C는 비헴철의 체내 흡수율을 높여줍니다. 위장이 괜찮다면 함께 또는 연달아 섭취하면 효율이 좋습니다.",
    });
  }

  return { slots, warnings };
}

export function inferTimeSlotFromTiming(timing: string): TimeSlotKey {
  const t = timing || "";
  if (t.includes("기상") || (t.includes("공복") && !t.includes("취침"))) return "wake";
  if (t.includes("취침") || t.includes("자기 전") || t.includes("야간")) return "bedtime";
  if (t.includes("저녁") || t.includes("운동 직후") || t.includes("운동 후") || t.includes("운동 중")) return "dinner";
  if (t.includes("점심") || t.includes("식사 15분") || t.includes("식사 직후") || t.includes("식전")) return "lunch";
  if (t.includes("아침") || t.includes("오전")) return "morning";
  return "lunch";
}

export function getTimeSlotMeta(key: TimeSlotKey): TimeSlotMeta {
  return TIME_SLOTS.find((s) => s.key === key) || TIME_SLOTS[2];
}

export function formatKakaoScheduleReport(
  slots: Record<
    TimeSlotKey,
    { id: string; name: string; emoji: string; tip: string; isDrug?: boolean; shiftedNote?: string }[]
  >,
  warnings: ScheduleWarning[]
): string {
  const lines: string[] = [];
  lines.push("⏰ [알린 ALIN] 내 하루 영양제 섭취 시간표");
  lines.push("");
  let count = 0;
  TIME_SLOTS.forEach((slot) => {
    const items = slots[slot.key] || [];
    if (items.length === 0) return;
    count += items.length;
    lines.push(`${slot.emoji} ${slot.label} (${slot.timeHint})`);
    items.forEach((it) => {
      lines.push(` • ${it.name} — ${it.tip}`);
    });
    lines.push("");
  });
  if (count === 0) {
    lines.push("아직 담은 영양제가 없어요. 알린 앱에서 제품을 담아보세요!");
  }
  if (warnings.length > 0) {
    lines.push("⚠️ 병용·간격 주의 체크");
    warnings.forEach((w) => {
      lines.push(` • ${w.title}`);
    });
    lines.push("");
  }
  lines.push("※ 정확한 복용량·처방약 간격은 의사·약사 안내를 우선해 주세요.");
  return lines.join("\n");
}

export type RoutineTab = "supplement" | "workout" | "diet";

export type WorkoutSlotKey = "pre" | "intra" | "post" | "night";
export type DietSlotKey = "before_meal" | "meal_replace" | "after_meal" | "night_diet";

export interface RoutineSlotMeta<K extends string> {
  key: K;
  label: string;
  shortLabel: string;
  timeHint: string;
  emoji: string;
}

export interface RoutineItemDef<K extends string> {
  id: string;
  name: string;
  emoji: string;
  slot: K;
  tip: string;
  caution?: string;
}

export const WORKOUT_SLOTS: RoutineSlotMeta<WorkoutSlotKey>[] = [
  { key: "pre", label: "운동 30분 전", shortLabel: "운동 전", timeHint: "운동 20~30분 전", emoji: "⚡" },
  { key: "intra", label: "운동 중", shortLabel: "운동 중", timeHint: "물 500ml 희석", emoji: "💧" },
  { key: "post", label: "운동 직후", shortLabel: "운동 직후", timeHint: "운동 후 30분 내", emoji: "🥤" },
  { key: "night", label: "취침 전", shortLabel: "취침 전", timeHint: "취침 30~60분 전", emoji: "🌙" },
];

export const WORKOUT_ITEMS: RoutineItemDef<WorkoutSlotKey>[] = [
  { id: "w_arg", name: "아르기닌", emoji: "🔥", slot: "pre", tip: "운동 30분 전 공복 섭취 시 펌핑·혈류 도움", caution: "혈압약 복용 시 주의" },
  { id: "w_pre", name: "프리워크아웃", emoji: "🚀", slot: "pre", tip: "운동 20~30분 전 1스쿱 (야간 운동 시 논카페인)", caution: "카페인 150mg+ 저녁 불면 주의" },
  { id: "w_bcaa", name: "BCAA·EAA", emoji: "🍋", slot: "intra", tip: "운동 중 물 500ml에 나눠 마시며 근피로 완화" },
  { id: "w_elec", name: "전해질·수분", emoji: "💧", slot: "intra", tip: "땀 많이 흘리는 유산소·러닝 중 수분 보충" },
  { id: "w_wpi", name: "WPI·유청 프로틴", emoji: "🥤", slot: "post", tip: "운동 직후 30분 내 물 200~250ml 혼합 (유당 민감 시 WPI)" },
  { id: "w_creatine", name: "크레아틴", emoji: "⚡", slot: "post", tip: "운동 직후 프로틴과 함께 매일 3~5g + 수분 2L+" },
  { id: "w_glut", name: "글루타민", emoji: "🛡", slot: "post", tip: "고강도 웨이트 후 근회복·장 컨디션 보조 5g" },
  { id: "w_bar", name: "프로틴바·RTD", emoji: "🍫", slot: "post", tip: "운동 직후 또는 출근길 간편 단백질 보충" },
  { id: "w_casein", name: "카제인 프로틴", emoji: "🌙", slot: "night", tip: "취침 전 1스쿱으로 수면 중 서방형 단백질 공급" },
];

export const DIET_SLOTS: RoutineSlotMeta<DietSlotKey>[] = [
  { key: "before_meal", label: "식전 15~30분", shortLabel: "식전 15분", timeHint: "탄수화물 식사 전", emoji: "🍎" },
  { key: "meal_replace", label: "한 끼 대용", shortLabel: "한 끼 대용", timeHint: "아침·저녁 대체", emoji: "🥤" },
  { key: "after_meal", label: "식후 직후", shortLabel: "식후 1포", timeHint: "식사 직후 섭취", emoji: "🌾" },
  { key: "night_diet", label: "취침 전", shortLabel: "취침 전", timeHint: "자기 전 1회", emoji: "🌙" },
];

export const DIET_ITEMS: RoutineItemDef<DietSlotKey>[] = [
  { id: "dt_acv", name: "애사비", emoji: "🍎", slot: "before_meal", tip: "식사 15분 전 물 250ml 희석 · 빨대 권장", caution: "원액 음용 금지 · 위장 약하면 식후" },
  { id: "dt_fiber", name: "차전자피·식이섬유", emoji: "🌿", slot: "before_meal", tip: "식전 20분 충분한 물(250ml+)과 함께 포만감·배변", caution: "다른 영양제·처방약과 2시간 간격" },
  { id: "dt_hca", name: "가르시니아", emoji: "💗", slot: "before_meal", tip: "탄수화물 식사 30분 전 섭취", caution: "간·신장 질환자 및 임산부 주의" },
  { id: "dt_probio", name: "다이어트 유산균", emoji: "🦠", slot: "before_meal", tip: "기상 직후·식전 공복 미지근한 물과 섭취" },
  { id: "dt_shake", name: "다이어트 쉐이크", emoji: "🥤", slot: "meal_replace", tip: "바쁜 아침 또는 저녁 150kcal 한 끼 대체" },
  { id: "dt_chicken", name: "닭가슴살·도시락", emoji: "🍗", slot: "meal_replace", tip: "점심·저녁 고단백 식단 메인으로 구성" },
  { id: "dt_snack", name: "저당 간식·붓기차", emoji: "💧", slot: "meal_replace", tip: "오후 입터짐 방지 및 수분 보충 대용" },
  { id: "dt_enzyme", name: "카무트·곡물 효소", emoji: "🌾", slot: "after_meal", tip: "외식·탄수화물 식사 직후 미지근한 물과 1포" },
  { id: "dt_catechin", name: "카테킨·체지방컷", emoji: "🔥", slot: "after_meal", tip: "점심 식후 섭취 (카페인 민감 시 저녁 피하기)", caution: "철분제와 2시간 간격 · 간 질환 주의" },
  { id: "dt_xanthigen", name: "잔티젠 나이트버닝", emoji: "🌙", slot: "night_diet", tip: "카페인 프리 · 취침 전 1캡슐 기초대사량 케어" },
];

export function inferWorkoutSlotFromItem(timing: string, subGroup: string): WorkoutSlotKey {
  const s = `${timing} ${subGroup}`;
  if (s.includes("프리워크아웃") || s.includes("아르기닌") || s.includes("운동 30분 전") || s.includes("운동 20")) return "pre";
  if (s.includes("BCAA") || s.includes("EAA") || s.includes("전해질") || s.includes("운동 중")) return "intra";
  if (s.includes("카제인") || s.includes("취침")) return "night";
  return "post";
}

export function inferDietSlotFromItem(timing: string, subGroup: string): DietSlotKey {
  const s = `${timing} ${subGroup}`;
  if (s.includes("취침") || s.includes("나이트")) return "night_diet";
  if (s.includes("애사비") || s.includes("식이섬유") || s.includes("차전자피") || s.includes("식전") || s.includes("유산균")) return "before_meal";
  if (s.includes("효소") || s.includes("카테킨") || s.includes("체지방 감소") || s.includes("식후")) return "after_meal";
  return "meal_replace";
}

export function formatRoutineKakaoReport(
  tab: RoutineTab,
  suppSlots: Record<
    TimeSlotKey,
    { id: string; name: string; emoji: string; tip: string; isDrug?: boolean; shiftedNote?: string }[]
  >,
  suppWarnings: ScheduleWarning[],
  workoutEntries: Record<WorkoutSlotKey, { name: string; emoji: string; tip: string }[]>,
  dietEntries: Record<DietSlotKey, { name: string; emoji: string; tip: string }[]>
): string {
  if (tab === "supplement") {
    return formatKakaoScheduleReport(suppSlots, suppWarnings);
  }
  const lines: string[] = [];
  if (tab === "workout") {
    lines.push("💪 [알린 ALIN] 내 운동 · 프로틴 섭취 시간표");
    lines.push("");
    WORKOUT_SLOTS.forEach((slot) => {
      const list = workoutEntries[slot.key] || [];
      if (list.length === 0) return;
      lines.push(`${slot.emoji} ${slot.label} (${slot.timeHint})`);
      list.forEach((it) => lines.push(` • ${it.name} — ${it.tip}`));
      lines.push("");
    });
  } else {
    lines.push("🔥 [알린 ALIN] 내 다이어트 · 식단 섭취 시간표");
    lines.push("");
    DIET_SLOTS.forEach((slot) => {
      const list = dietEntries[slot.key] || [];
      if (list.length === 0) return;
      lines.push(`${slot.emoji} ${slot.label} (${slot.timeHint})`);
      list.forEach((it) => lines.push(` • ${it.name} — ${it.tip}`));
      lines.push("");
    });
  }
  lines.push("※ 내 몸 상태에 맞게 섭취량과 수분 섭취를 함께 조절해 주세요.");
  return lines.join("\n");
}
