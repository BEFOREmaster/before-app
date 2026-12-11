import { HEALTH_ITEMS, HEALTH_SUBGROUPS } from "./catalogHealth";
import { VITAMIN_ITEMS, VITAMIN_SUBGROUPS } from "./catalogVitamin";
import { PROTEIN_ITEMS, PROTEIN_SUBGROUPS } from "./catalogProtein";
import { DIET_ITEMS, DIET_SUBGROUPS } from "./catalogDiet";

export type CatKey = "health" | "vitamin" | "protein" | "diet";
export type FoodType = "건강기능식품" | "일반식품" | "일반의약품" | "관리용품";

export interface SurveyOption {
  label: string;
  sub: string;
  key: string;
  short: string;
  emoji: string;
  feedback?: string;
}

export interface SurveyQuestion {
  part: string;
  q: string;
  grid?: boolean;
  multi?: boolean;
  maxSelect?: number;
  options: SurveyOption[];
}

export interface ComboStep {
  time: string;
  name: string;
  role: string;
  id: string;
  icon: string;
}

export interface HealthItem {
  id: string;
  subGroup: string;
  extraSubGroups?: string[];
  foodType: FoodType;
  brand: string;
  name: string;
  score: string;
  reviews: string;
  badge: string;
  icon: string;
  traits: string[];
  excludeIf: string[];
  excludeReason: string;
  specs: string[];
  summary: string;
  timing: string;
  cautionPair: string;
}

export interface CatConfig {
  title: string;
  shortTab: string;
  sub: string;
  emoji: string;
  subGroups: string[];
  questions: SurveyQuestion[];
  combo: {
    title: string;
    desc: string;
    steps: ComboStep[];
  };
  specLabels: string[];
  items: HealthItem[];
  aiConclusion: string;
}

export interface AnswerObj {
  key: string;
  short: string;
  keys?: string[];
  shorts?: string[];
}

export interface ScoredItem extends HealthItem {
  matchPct: number;
  excluded: boolean;
  reason: string;
}

export interface NeededGroup {
  id: string;
  label: string;
  emoji: string;
  why: string;
  scheduleIngId?: string;
  items: ScoredItem[];
}

export const COMMON_QUESTIONS: SurveyQuestion[] = [
  {
    part: "Part 1 · 기본 프로필",
    q: "성별을 선택해 주세요",
    grid: true,
    options: [
      { label: "여성", sub: "여성 맞춤 권장량 반영", key: "gender_f", short: "여성", emoji: "👩" },
      { label: "남성", sub: "남성 맞춤 권장량 반영", key: "gender_m", short: "남성", emoji: "👨" },
    ],
  },
  {
    part: "Part 1 · 기본 프로필",
    q: "연령대를 선택해 주세요",
    grid: true,
    options: [
      { label: "10대", sub: "성장·학업 집중", key: "age_10", short: "10대", emoji: "🌱" },
      { label: "20대", sub: "활력·운동·식단", key: "age_20", short: "20대", emoji: "⚡" },
      { label: "30대", sub: "피로·장·간 케어", key: "age_30", short: "30대", emoji: "💼" },
      { label: "40대", sub: "대사·혈행·눈 관리", key: "age_40", short: "40대", emoji: "🔥" },
      { label: "50대", sub: "활력·관절·항산화", key: "age_50", short: "50대", emoji: "✨" },
      { label: "60대", sub: "혈행·근력·면역", key: "age_60", short: "60대", emoji: "💪" },
      { label: "70대 이상", sub: "소화·뼈·기초체력", key: "age_70", short: "70대+", emoji: "🌿" },
    ],
  },
  {
    part: "Part 1 · 기본 체질",
    q: "평소 위장이 예민한 편인가요?",
    options: [
      {
        label: "네, 빈속에 먹으면 속쓰려요",
        sub: "위장 자극 적은 원료·제형 우선",
        key: "sensitive_gut",
        short: "위장보호",
        emoji: "🫧",
        feedback: "✓ 위장 자극이 큰 빈속 부담 제품은 자동 감점할게요",
      },
      {
        label: "가끔 더부룩하거나 설사해요",
        sub: "소화·흡수율 높은 형태 선호",
        key: "mild_gut",
        short: "소화편함",
        emoji: "🌿",
        feedback: "✓ 소화 흡수가 부드러운 원료 위주로 점수를 높일게요",
      },
      { label: "튼튼해서 아무거나 잘 먹어요", sub: "함량·효능 중심으로 추천", key: "strong_gut", short: "고함량 OK", emoji: "⚡" },
    ],
  },
  {
    part: "Part 1 · 기본 체질",
    q: "피해야 할 알레르기·민감 성분이 있나요?",
    options: [
      {
        label: "우유·유제품 (유당불내증)",
        sub: "유당 0%·분리원료 필수",
        key: "no_lactose",
        short: "유당제외",
        emoji: "🥛",
        feedback: "✓ 유당 포함 제품은 추천 순위에서 자동 감점할게요",
      },
      {
        label: "카페인에 민감해요",
        sub: "두근거림·수면 방해 방지",
        key: "no_caffeine",
        short: "카페인프리",
        emoji: "🌙",
        feedback: "✓ 카페인·녹차추출물 과다 제품은 자동 제외할게요",
      },
      {
        label: "갑각류·대두·견과 알레르기",
        sub: "알레르기 유발 원료 제외",
        key: "allergy_care",
        short: "알레르기주의",
        emoji: "🛡",
        feedback: "✓ 해당 알레르기 원료 표시 제품을 필터링할게요",
      },
      { label: "특별히 피하는 성분 없어요", sub: "전체 후보군에서 폭넓게 추천", key: "no_allergy", short: "제한없음", emoji: "✅" },
    ],
  },
  {
    part: "Part 1 · 기본 체질",
    q: "큰 알약(캡슐·정제) 삼키는 건 어떠세요?",
    options: [
      {
        label: "큰 알약은 목에 걸려 힘들어요",
        sub: "초소형 캡슐·분말·액상 선호",
        key: "small_pill",
        short: "목넘김편함",
        emoji: "✨",
        feedback: "✓ 크기가 큰 정제는 제외하고 소형·분말 위주로 볼게요",
      },
      { label: "보통 크기까지는 괜찮아요", sub: "일반 캡슐·정제 무난", key: "mid_pill", short: "일반정제 OK", emoji: "💊" },
      { label: "크기 상관없이 효과만 좋으면 돼요", sub: "고함량 캡슐 포함", key: "any_pill", short: "크기무관", emoji: "🔥" },
    ],
  },
  {
    part: "Part 1 · 기본 체질",
    q: "현재 복용 중인 약이나 주의 질환이 있나요?",
    options: [
      {
        label: "혈압·당뇨·갑상선 등 처방약 복용",
        sub: "상호작용 주의 성분 알림",
        key: "rx_care",
        short: "복용약주의",
        emoji: "🩺",
        feedback: "✓ 처방약과 겹칠 수 있는 성분은 주의 안내를 꼭 띄울게요",
      },
      {
        label: "임신·수유 중이거나 준비 중",
        sub: "안전성 검증 원료만 선별",
        key: "preg_care",
        short: "임신·수유안전",
        emoji: "💛",
        feedback: "✓ 임신·수유 중 주의 성분을 자동 제외할게요",
      },
      { label: "해당 사항 없어요", sub: "일반 성인 기준 추천", key: "no_rx", short: "일반성인", emoji: "👌" },
    ],
  },
  {
    part: "Part 1 · 기본 체질",
    q: "평소 한 달 헬스·영양 예산 기준은?",
    options: [
      { label: "월 1~2만원대 실속형", sub: "매일 부담 없이 챙길 가성비", key: "budget_low", short: "1~2만원대", emoji: "🪙" },
      { label: "월 3~5만원대 균형형", sub: "원료 등급·가성비 밸런스", key: "budget_mid", short: "3~5만원대", emoji: "⚖️" },
      { label: "월 6만원 이상 프리미엄 OK", sub: "특허 원료·최고 함량 우선", key: "budget_high", short: "프리미엄 OK", emoji: "💎" },
      { label: "가격 무관 · 내 몸에 맞으면 OK", sub: "성분·체감 최우선", key: "budget_any", short: "성분최우선", emoji: "🔬" },
    ],
  },
];

export const CATS: Record<CatKey, CatConfig> = {
  health: {
    title: "건강기능식품",
    shortTab: "건기식",
    sub: "(유산균 · 오메가3 · 밀크씨슬 · 루테인 · 관절 · 홍삼)",
    emoji: "🌿",
    subGroups: HEALTH_SUBGROUPS,
    questions: [
      {
        part: "Part 2 · 핵심 고민 (복수 선택)",
        q: "지금 해결하고 싶은 건강 고민을 골라주세요 (최대 3개)",
        grid: true,
        multi: true,
        maxSelect: 3,
        options: [
          { label: "장 건강", sub: "유산균·배변", key: "focus_gut", short: "유산균", emoji: "🦠" },
          { label: "눈 건강", sub: "루테인·지아잔틴", key: "focus_eye", short: "루테인", emoji: "👁" },
          { label: "혈행·혈압", sub: "오메가3·코큐텐", key: "focus_omega", short: "혈행·코큐텐", emoji: "🐟" },
          { label: "간 피로", sub: "밀크씨슬", key: "focus_liver_eye", short: "밀크씨슬", emoji: "🌿" },
          { label: "관절·뼈", sub: "MSM·콘드로이친", key: "focus_joint", short: "관절·뼈", emoji: "🦴" },
          { label: "면역·피로", sub: "홍삼·활력", key: "focus_immune", short: "면역·홍삼", emoji: "🍯" },
          { label: "수면·긴장", sub: "락티움·테아닌", key: "focus_sleep", short: "수면·테아닌", emoji: "🌙" },
          { label: "피부·항산화", sub: "콜라겐·항산화", key: "focus_skin", short: "콜라겐", emoji: "🌸" },
        ],
      },
      {
        part: "Part 2 · 핵심 고민",
        q: "장 컨디션이나 배변 패턴은 어떤 편인가요?",
        options: [
          { label: "자주 묽거나 예민해서 화장실 자주 감", sub: "고함량 특허 균주 추천", key: "gut_diarrhea", short: "예민한장", emoji: "⚡" },
          { label: "변비·더부룩함이 잦은 편", sub: "신바이오틱스·보장균수 균형", key: "gut_constip", short: "더부룩함", emoji: "🌀" },
          { label: "무난하고 예방 차원으로 챙김", sub: "가성비 데일리 관리", key: "gut_normal", short: "데일리예방", emoji: "✨" },
        ],
      },
      {
        part: "Part 2 · 핵심 고민",
        q: "주 평균 음주나 야근 빈도는 어느 정도인가요?",
        options: [
          { label: "주 3회 이상 잦은 편", sub: "간·항산화 케어 가중치↑", key: "habit_heavy", short: "잦은야근·음주", emoji: "🌙" },
          { label: "주 1~2회 보통", sub: "균형 배합 추천", key: "habit_mid", short: "보통패턴", emoji: "🗓" },
          { label: "거의 안 해요", sub: "기초 기능성 집중", key: "habit_light", short: "규칙생활", emoji: "☀️" },
        ],
      },
      {
        part: "Part 3 · 생활·식습관",
        q: "하루 스마트폰·모니터 보는 시간은?",
        options: [
          { label: "8시간 이상 (눈 뻑뻑함 심함)", sub: "루테인·오메가3 시너지", key: "screen_high", short: "눈피로심함", emoji: "👁" },
          { label: "4~7시간 보통", sub: "기초 관리 수준", key: "screen_mid", short: "보통화면", emoji: "💻" },
          { label: "4시간 미만", sub: "눈 관련 가중치 낮춤", key: "screen_low", short: "적은화면", emoji: "🌿" },
        ],
      },
      {
        part: "Part 3 · 생활·식습관",
        q: "등푸른 생선이나 채소를 주 몇 회 드시나요?",
        options: [
          { label: "주 1회 미만 (거의 못 챙김)", sub: "오메가3·식이섬유 보충 필요↑", key: "diet_poor", short: "식단불균형", emoji: "🍔" },
          { label: "주 2~3회 정도", sub: "부족분만 깔끔히 보충", key: "diet_mid", short: "보통식단", emoji: "🥗" },
          { label: "거의 매일 챙겨 먹어요", sub: "고순도 단일 성분 위주", key: "diet_good", short: "균형식단", emoji: "🥑" },
        ],
      },
      {
        part: "Part 3 · 생활·식습관",
        q: "현재 이미 챙겨 먹고 있는 건기식이 있나요?",
        options: [
          { label: "아직 아무것도 안 먹어요", sub: "입문 1순위부터 깔끔히 추천", key: "curr_none", short: "첫입문", emoji: "🌱" },
          {
            label: "유산균·비타민 1~2종 복용 중",
            sub: "중복 성분 제외하고 시너지 조합",
            key: "curr_some",
            short: "중복체크",
            emoji: "🔗",
            feedback: "✓ 기존 복용 제품과 과잉 중복되지 않게 조합할게요",
          },
          { label: "3종 이상 먹고 있어 정리 필요", sub: "핵심 고함량으로 압축", key: "curr_many", short: "핵심압축", emoji: "📦" },
        ],
      },
      {
        part: "Part 3 · 생활·식습관",
        q: "어유 비린내나 특유의 한방·허브 향에 민감한가요?",
        options: [
          {
            label: "네, 비린내·쓴맛 절대 못 먹어요",
            sub: "무향 초소형·맛있는 분말 우선",
            key: "smell_no",
            short: "비린내불가",
            emoji: "🍋",
            feedback: "✓ 비린 트림이나 특유 향이 강한 제품은 제외할게요",
          },
          { label: "약간은 참고 먹을 수 있어요", sub: "효능·가성비 균형", key: "smell_mid", short: "보통향 OK", emoji: "👌" },
          { label: "전혀 상관없어요", sub: "원료 함량 최우선", key: "smell_ok", short: "향무관", emoji: "💪" },
        ],
      },
      {
        part: "Part 4 · 제형·구매 기준",
        q: "냉장 보관이 필요한 제품도 괜찮으신가요?",
        options: [
          {
            label: "실온 보관이 훨씬 편해요",
            sub: "책상·가방 휴대 가능 제품만",
            key: "room_temp",
            short: "실온보관",
            emoji: "🎒",
            feedback: "✓ 냉장 필수 제품은 제외하고 실온 안정 제품만 추릴게요",
          },
          { label: "냉장 보관도 괜찮아요", sub: "드시모네 등 고함량 포함", key: "cold_ok", short: "냉장 OK", emoji: "❄️" },
        ],
      },
      {
        part: "Part 4 · 제형·구매 기준",
        q: "가장 편하게 챙길 수 있는 제형은?",
        options: [
          { label: "분말 스틱·구강필름", sub: "물 없이 톡 털어먹기", key: "form_powder", short: "분말·필름", emoji: "✨" },
          { label: "작은 캡슐·소프트젤", sub: "하루 1알 깔끔하게", key: "form_cap", short: "소형캡슐", emoji: "💊" },
          { label: "액상 스틱·앰플", sub: "빠른 흡수·선물용", key: "form_liq", short: "액상스틱", emoji: "🍯" },
        ],
      },
      {
        part: "Part 4 · 제형·구매 기준",
        q: "해외 직구 제품(배송 4~7일)도 괜찮으신가요?",
        options: [
          { label: "국내 정식수입·빠른 배송 선호", sub: "식약처 인증·빠른 배송", key: "dom_only", short: "국내정품", emoji: "🚀" },
          { label: "가성비 좋으면 해외 직구도 OK", sub: "고함량 직구 제품 포함", key: "global_ok", short: "직구 OK", emoji: "✈️" },
        ],
      },
      {
        part: "Part 4 · 제형·구매 기준",
        q: "마지막! 건기식 2~3종 시너지 조합 추천도 받으실래요?",
        options: [
          { label: "네, 같이 먹으면 좋은 조합까지 추천!", sub: "아침·점심·저녁 섭취 타이밍 포함", key: "combo_yes", short: "조합추천", emoji: "✨" },
          { label: "일단 핵심 1종부터 비교해볼게요", sub: "단일 제품 집중 비교", key: "combo_one", short: "단일집중", emoji: "🎯" },
        ],
      },
    ],
    combo: {
      title: "장 · 혈행 · 간 시너지 조합",
      desc: "성분 중복 없이 흡수율을 높이는 3종 루틴",
      steps: [
        { time: "기상 공복", name: "덴마크 유산균이야기", role: "장 내 유익균 정착", id: "h2", icon: "✨" },
        { time: "점심 식후", name: "스포츠리서치 rTG 오메가3", role: "지용성 혈행·눈 케어", id: "h12", icon: "🐟" },
        { time: "저녁 식후", name: "나우푸드 실리마린 밀크씨슬", role: "간 피로 회복·항산화", id: "h6", icon: "🌿" },
      ],
    },
    specLabels: ["핵심 함량", "원료·등급", "1일 체감가", "목넘김·보관", "꼭 볼 단점"],
    items: HEALTH_ITEMS,
    aiConclusion:
      "심층 응답 기준으로 지금 필요한 핵심 성분과 각 성분의 추천 제품을 정리했습니다. 마음에 드는 2~3개를 직접 담아 객관 비교해 보세요.",
  },
  vitamin: {
    title: "기초 비타민 · 미네랄",
    shortTab: "비타민",
    sub: "종합비타민 · 비타민B/C/D · 마그네슘 · 철분",
    emoji: "🍊",
    subGroups: VITAMIN_SUBGROUPS,
    questions: [
      {
        part: "Part 2 · 보충 목표 (복수 선택)",
        q: "지금 가장 보충하고 싶은 기초 영양을 골라주세요 (최대 3개)",
        grid: true,
        multi: true,
        maxSelect: 3,
        options: [
          { label: "종합비타민", sub: "기초 올인원", key: "vf_multi", short: "종합비타민", emoji: "💊" },
          { label: "비타민B군", sub: "아침 피로·활력", key: "tired_am", short: "비타민B", emoji: "⚡" },
          { label: "비타민C", sub: "항산화·면역", key: "vf_vitc", short: "비타민C", emoji: "🍊" },
          { label: "비타민D", sub: "실내 생활·뼈", key: "sun_low", short: "비타민D", emoji: "☀️" },
          { label: "마그네슘", sub: "수면·눈떨림", key: "tired_sleep", short: "마그네슘", emoji: "🌙" },
          { label: "철분·엽산", sub: "빈혈·임신준비", key: "anemia_yes", short: "철분·엽산", emoji: "🩸" },
          { label: "아연·셀레늄", sub: "면역·항산화", key: "vf_zinc", short: "아연·셀레늄", emoji: "🛡" },
          { label: "칼슘·비오틴", sub: "뼈·모발·미네랄", key: "vf_calc", short: "칼슘·비오틴", emoji: "🦴" },
        ],
      },
      {
        part: "Part 2 · 피로·컨디션",
        q: "하루 중 가장 피곤하거나 처지는 시간대는?",
        options: [
          {
            label: "아침에 일어나기 너무 힘들어요",
            sub: "활성 비타민B군 고함량 추천",
            key: "tired_am",
            short: "아침피로",
            emoji: "⚡",
            feedback: "✓ 체감이 빠른 활성형 비타민B군 위주로 점수를 높일게요",
          },
          { label: "오후 3~4시 급격히 방전돼요", sub: "지속 방출·멀티비타민 균형", key: "tired_pm", short: "오후방전", emoji: "🔋" },
          {
            label: "밤에 잠이 얕거나 눈밑이 떨려요",
            sub: "킬레이트 마그네슘 추천",
            key: "tired_sleep",
            short: "수면·눈떨림",
            emoji: "🌙",
            feedback: "✓ 설사 적은 글리시네이트 마그네슘을 우선 추천할게요",
          },
        ],
      },
      {
        part: "Part 2 · 피로·컨디션",
        q: "하루 야외 햇빛 쬐는 시간은 어느 정도인가요?",
        options: [
          { label: "30분 미만 (실내 근무 위주)", sub: "비타민D3 2000IU 보충 필수", key: "sun_low", short: "실내위주", emoji: "🏢" },
          { label: "30분~1시간 보통", sub: "종합비타민 포함량으로 충분", key: "sun_mid", short: "보통야외", emoji: "🌤" },
          { label: "1시간 이상 야외활동 많음", sub: "항산화 비타민C 중심", key: "sun_high", short: "야외많음", emoji: "☀️" },
        ],
      },
      {
        part: "Part 2 · 피로·컨디션",
        q: "하루 커피·에너지드링크 섭취량은?",
        options: [
          { label: "2잔 이상 매일 마셔요", sub: "비타민B·마그네슘 소모↑", key: "coffee_high", short: "카페인다량", emoji: "☕" },
          { label: "하루 1잔 정도", sub: "균형 보충 추천", key: "coffee_mid", short: "커피1잔", emoji: "🥤" },
          { label: "거의 안 마셔요", sub: "기초 대사 유지", key: "coffee_low", short: "노카페인", emoji: "🍵" },
        ],
      },
      {
        part: "Part 3 · 섭취 습관",
        q: "영양제를 주로 언제 챙겨 드시나요?",
        options: [
          {
            label: "아침 빈속에 물과 함께",
            sub: "빈속 속쓰림 없는 원료 필수",
            key: "take_empty",
            short: "빈속섭취",
            emoji: "🫧",
            feedback: "✓ 빈속 속쓰림이 잦은 고함량 멀티비타민은 제외할게요",
          },
          { label: "점심·저녁 식사 직후", sub: "지용성·고함량 흡수 최적", key: "take_meal", short: "식후섭취", emoji: "🍱" },
          { label: "자기 전 저녁 루틴", sub: "수면 방해 없는 마그네슘 중심", key: "take_night", short: "저녁루틴", emoji: "🌙" },
        ],
      },
      {
        part: "Part 3 · 섭취 습관",
        q: "하루에 영양제 챙겨 먹는 횟수 허용치는?",
        options: [
          { label: "무조건 하루 1번 끝내야 해요", sub: "1일 1정·액상 원샷", key: "freq_1", short: "하루1회", emoji: "1️⃣" },
          { label: "아침·저녁 2번 나눠 먹기 OK", sub: "투퍼데이 고함량 포함", key: "freq_2", short: "하루2회 OK", emoji: "2️⃣" },
        ],
      },
      {
        part: "Part 3 · 섭취 습관",
        q: "비타민B 특유의 냄새나 형광색 소변 괜찮으세요?",
        options: [
          { label: "냄새·향에 예민해서 싫어요", sub: "코팅 정제·단일 성분 추천", key: "vit_smell_no", short: "무취선호", emoji: "🌿" },
          { label: "효과만 좋으면 상관없어요", sub: "고함량 활성 B군 포함", key: "vit_smell_ok", short: "고함량 OK", emoji: "⚡" },
        ],
      },
      {
        part: "Part 3 · 섭취 습관",
        q: "평소 어지럼증·빈혈 기운이 있으신가요?",
        options: [
          { label: "자주 어지럽고 기운 없어요", sub: "변비 적은 킬레이트 철분 추천", key: "anemia_yes", short: "철분필요", emoji: "🩸" },
          { label: "특별히 없어요", sub: "철분 무함유 제품도 OK", key: "anemia_no", short: "철분무관", emoji: "✅" },
        ],
      },
      {
        part: "Part 4 · 금액·원료 기준",
        q: "영양제 한 달 금액 구간은 어느 정도가 편하세요?",
        options: [
          { label: "1만원 이하 초가성비 (1일 ~300원)", sub: "비타민C·D·마그네슘 실속", key: "v_price_1", short: "월1만원이하", emoji: "🪙" },
          { label: "2~4만원대 데일리 정착 (1일 ~1,000원)", sub: "쏜리서치·라이프익스텐션·센트룸", key: "v_price_2", short: "월2~4만원", emoji: "⚖️" },
          { label: "5~10만원대 프리미엄 이뮨샷 OK", sub: "오쏘몰·액상 이중제형", key: "v_price_3", short: "프리미엄 OK", emoji: "🧪" },
        ],
      },
      {
        part: "Part 4 · 금액·원료 기준",
        q: "활성형(킬레이트) 프리미엄 원료에 투자할 의향은?",
        options: [
          { label: "네, 흡수율 좋은 활성형 원해요", sub: "쏜리서치·닥터스베스트 우선", key: "raw_active", short: "활성형선호", emoji: "🔬" },
          { label: "무난한 국내 브랜드 가성비가 좋아요", sub: "고려은단·센트룸 등", key: "raw_basic", short: "실속가성비", emoji: "💰" },
        ],
      },
      {
        part: "Part 4 · 금액·원료 기준",
        q: "해외 직구(아이허브·쿠팡직구) 괜찮으세요?",
        options: [
          { label: "국내 정품·약국 제품 선호", sub: "빠른 배송·국내 인증", key: "v_dom", short: "국내정품", emoji: "🚀" },
          { label: "성분 좋으면 직구도 OK", sub: "글로벌 직구 제품 포함", key: "v_global", short: "직구 OK", emoji: "✈️" },
        ],
      },
    ],
    combo: {
      title: "활력 · 면역 · 수면 비타민 조합",
      desc: "피로·면역·수면을 하루에 채우는 3종 루틴",
      steps: [
        { time: "아침 식후", name: "쏜리서치 투퍼데이 베이직", role: "활성형 비타민B군 활력", id: "v2", icon: "💊" },
        { time: "점심 식후", name: "나우푸드 비타민D3 2000IU", role: "실내 부족 비타민D 보충", id: "v18", icon: "☀️" },
        { time: "취침 전", name: "닥터스베스트 킬레이트 마그네슘", role: "긴장 완화·수면·눈떨림", id: "v28", icon: "🌙" },
      ],
    },
    specLabels: ["핵심 성분", "흡수 형태", "1일 체감가", "위장 부담", "꼭 볼 단점"],
    items: VITAMIN_ITEMS,
    aiConclusion:
      "설정한 금액 구간과 피로 시간대·위장 민감도를 반영해 필요한 비타민·미네랄별로 정리했습니다.",
  },
  protein: {
    title: "프로틴",
    shortTab: "프로틴",
    sub: "WPI · WPC · 크레아틴 · BCAA · 프로틴바",
    emoji: "💪",
    subGroups: PROTEIN_SUBGROUPS,
    questions: [
      {
        part: "Part 2 · 필요 구성 (복수 선택)",
        q: "지금 필요한 프로틴·운동 보충 구성을 골라주세요 (최대 3개)",
        grid: true,
        multi: true,
        maxSelect: 3,
        options: [
          { label: "WPI·유청 파우더", sub: "근성장·기본 단백질", key: "pf_whey", short: "WPI·유청", emoji: "🥤" },
          { label: "RTD 프로틴 음료", sub: "간편 마시는 팩", key: "p_rtd", short: "RTD음료", emoji: "🧃" },
          { label: "크레아틴", sub: "근력·중량 보강", key: "pf_creatine", short: "크레아틴", emoji: "⚡" },
          { label: "BCAA·EAA", sub: "운동중 근회복", key: "pf_bcaa", short: "BCAA·EAA", emoji: "🍋" },
          { label: "아르기닌·부스터", sub: "운동전 펌핑·집중", key: "pf_pre", short: "부스터", emoji: "🚀" },
          { label: "프로틴바·간식", sub: "씹는 식간 보충", key: "p_bar", short: "프로틴바", emoji: "🍫" },
          { label: "식물성·클리어", sub: "비건·주스형", key: "pf_plant", short: "식물성·클리어", emoji: "🌱" },
          { label: "전해질·쉐이커", sub: "수분·보충 용품", key: "pf_elec", short: "전해질·용품", emoji: "💧" },
        ],
      },
      {
        part: "Part 2 · 소화·체질",
        q: "우유나 라떼 마시면 배가 꾸르륵거리나요?",
        options: [
          {
            label: "네, 배 아프고 가스 차요 (심함)",
            sub: "유당 0% WPI 분리유청 필수",
            key: "p_wpi",
            short: "유당0% WPI",
            emoji: "🫧",
            feedback: "✓ WPC 혼합 제품은 감점하고 100% WPI·저유당만 최우선 배치할게요",
          },
          { label: "가끔 속이 더부룩해요", sub: "WPI·산양유·식물성 우선", key: "p_mild", short: "소화편한단백", emoji: "🥛" },
          { label: "전혀 상관없어요", sub: "가성비 WPC·블렌드 포함", key: "p_ok", short: "유당무관", emoji: "💪" },
        ],
      },
      {
        part: "Part 2 · 소화·체질",
        q: "단백질을 챙기는 주된 목적은 무엇인가요?",
        options: [
          { label: "헬스·웨이트 근성장·수행능력", sub: "프로틴 + 크레아틴·BCAA 시너지", key: "p_muscle", short: "근성장", emoji: "🏋️" },
          { label: "바쁜 출근길·식단 한 끼 대용", sub: "포만감·간편 섭취 중시", key: "p_meal", short: "식사대용", emoji: "⚖️" },
          { label: "운동 안 하지만 부족한 단백질 채우기", sub: "부담 없는 맛·소용량", key: "p_light", short: "일상보충", emoji: "✨" },
        ],
      },
      {
        part: "Part 2 · 소화·체질",
        q: "주당 운동 빈도는 어느 정도인가요?",
        options: [
          { label: "주 4회 이상 (매일 섭취)", sub: "1스쿱 단성비 + 크레아틴 조합 추천", key: "ex_high", short: "주4회+운동", emoji: "🔥" },
          { label: "주 2~3회 꾸준함", sub: "맛·성분 밸런스", key: "ex_mid", short: "주2~3회", emoji: "🏃" },
          { label: "주 1회 이하", sub: "RTD 음료·간편형 추천", key: "ex_low", short: "가벼운활동", emoji: "🚶" },
        ],
      },
      {
        part: "Part 3 · 형태·맛 기준",
        q: "1회 당류 함량 기준은 얼마나 엄격하세요?",
        options: [
          {
            label: "당류 0~1g 이하로 엄격하게",
            sub: "체지방·혈당 관리 철저",
            key: "sugar_0",
            short: "당류0~1g",
            emoji: "🎯",
            feedback: "✓ 당류 2g 초과 제품은 순위에서 자동 낮출게요",
          },
          { label: "2~3g 정도는 맛있으면 OK", sub: "초코우유급 맛 밸런스", key: "sugar_ok", short: "맛밸런스", emoji: "🍫" },
        ],
      },
      {
        part: "Part 3 · 형태·맛 기준",
        q: "선호하는 맛 취향은 어떤 쪽인가요?",
        options: [
          { label: "진한 초코맛", sub: "가장 호불호 적은 스테디", key: "taste_choco", short: "초코맛", emoji: "🍫" },
          { label: "안 달고 고소한 곡물·미숫가루", sub: "단맛 질릴 때 추천", key: "taste_grain", short: "고소한맛", emoji: "🌾" },
          { label: "상큼한 과일·클리어·BCAA 맛", sub: "우유맛 싫을 때", key: "taste_clear", short: "깔끔한맛", emoji: "🍋" },
        ],
      },
      {
        part: "Part 3 · 형태·맛 기준",
        q: "크레아틴·BCAA·부스터 등 운동 보조제 조합도 관심 있으세요?",
        options: [
          {
            label: "네! 프로틴+크레아틴+BCAA 조합 추천",
            sub: "근력·근회복 풀스택 루틴",
            key: "stack_yes",
            short: "운동조합OK",
            emoji: "🔥",
            feedback: "✓ 결과 화면에 크레아틴·BCAA 추천 구성을 함께 보여드릴게요",
          },
          { label: "단백질 제품만 깔끔하게 볼게요", sub: "프로틴 단일 집중", key: "stack_no", short: "프로틴집중", emoji: "🥤" },
        ],
      },
      {
        part: "Part 4 · 구매 기준",
        q: "찬물 풀림과 거품 정도가 중요한가요?",
        options: [
          { label: "찬물에 덩어리·거품 없어야 해요", sub: "풀림 검증 WPI 우선", key: "mix_good", short: "찬물풀림", emoji: "✨" },
          { label: "조금 흔들면 돼서 가격만 싸면 OK", sub: "직구 가성비 포함", key: "mix_ok", short: "단성비우선", emoji: "💰" },
        ],
      },
      {
        part: "Part 4 · 구매 기준",
        q: "식물성(비건) 단백질도 고려하시나요?",
        options: [
          { label: "유청(WPI)이 흡수·맛이 좋아요", sub: "동물성 유청 중심", key: "src_whey", short: "유청선호", emoji: "🥛" },
          { label: "소화 편한 식물성·산양유도 좋아요", sub: "비건·산양유 포함", key: "src_plant", short: "식물성OK", emoji: "🌱" },
        ],
      },
      {
        part: "Part 4 · 구매 기준",
        q: "해외 직구(배송 5~7일) 기다릴 수 있나요?",
        options: [
          { label: "국내 빠른 배송만 원해요", sub: "셀렉스·더단백·테이크핏", key: "p_dom", short: "국내배송", emoji: "🚀" },
          { label: "싸다면 해외 직구도 OK", sub: "옵티멈·마이프로틴·크레아틴 포함", key: "p_global", short: "직구 OK", emoji: "✈️" },
        ],
      },
      {
        part: "Part 4 · 구매 기준",
        q: "마지막! 프로틴 고를 때 절대 포기 못 하는 1가지는?",
        options: [
          { label: "먹고 나서 속 편함 (유당·소화)", sub: "WPI 100% 최우선", key: "p_top_gut", short: "속편함1위", emoji: "🫧" },
          { label: "1스쿱당 압도적 단성비", sub: "1,000원대 초반 이하", key: "p_top_price", short: "단성비1위", emoji: "🪙" },
          { label: "매일 질리지 않는 맛과 간편함", sub: "맛·RTD 만족도 최우선", key: "p_top_taste", short: "맛·간편1위", emoji: "🏆" },
        ],
      },
    ],
    combo: {
      title: "프로틴 · 크레아틴 · BCAA 조합",
      desc: "근력·근합성·회복을 채우는 스포츠 뉴트리션 3종 루틴",
      steps: [
        { time: "운동 중", name: "엑스텐드 BCAA 망고", role: "근손실 방지·수분·전해질 보충", id: "p28", icon: "🍋" },
        { time: "운동 직후", name: "셀렉스 프로핏 WPI 초코", role: "유당 0% 빠른 단백질 20g 흡수", id: "p1", icon: "🥤" },
        { time: "매일 5g", name: "나우푸드 크레아틴", role: "중량·근파워·볼륨감 보강", id: "p25", icon: "⚡" },
      ],
    },
    specLabels: ["1회 핵심 함량", "당류", "유당·소화", "1회 단가", "꼭 볼 단점"],
    items: PROTEIN_ITEMS,
    aiConclusion:
      "유당 민감도와 운동 목적, 필요한 보충제 구성을 반영해 카테고리별 추천 제품을 정리했습니다.",
  },
  diet: {
    title: "다이어트",
    shortTab: "다이어트",
    sub: "체지방컷 · 애사비 · 효소 · 쉐이크 · 저당간식",
    emoji: "🔥",
    subGroups: DIET_SUBGROUPS,
    questions: [
      {
        part: "Part 2 · 식단 구성 (복수 선택)",
        q: "지금 가장 필요한 다이어트·식단 항목을 골라주세요 (최대 3개)",
        grid: true,
        multi: true,
        maxSelect: 3,
        options: [
          { label: "체지방 감소", sub: "카테킨·잔티젠·HCA", key: "df_cut", short: "체지방컷", emoji: "🔥" },
          { label: "애사비", sub: "식후 혈당 관리", key: "d_sugar", short: "애사비", emoji: "🍎" },
          { label: "효소·식이섬유", sub: "소화·배변 케어", key: "d_gut", short: "효소·섬유", emoji: "🌾" },
          { label: "다이어트 유산균", sub: "체지방+장 케어", key: "df_probio", short: "유산균", emoji: "🦠" },
          { label: "쉐이크·도시락", sub: "간편 한 끼 대용", key: "d_meal", short: "쉐이크·도시락", emoji: "🥤" },
          { label: "닭가슴살·곤약", sub: "식단 메인 대체", key: "df_chicken", short: "닭가슴살", emoji: "🍗" },
          { label: "저당·고단백 간식", sub: "입터짐 방지", key: "d_snack", short: "저당간식", emoji: "🍫" },
          { label: "대체당·소스·차", sub: "알룰로스·붓기차", key: "df_sub", short: "대체당·차", emoji: "🍯" },
        ],
      },
      {
        part: "Part 2 · 식단 고민",
        q: "다이어트할 때 가장 무너지는 순간은 언제인가요?",
        options: [
          { label: "밥·빵·면 탄수화물·야식", sub: "체지방컷·탄수화물 분해 효소", key: "d_carb", short: "탄수화물·야식", emoji: "🍜" },
          {
            label: "식후 혈당 스파이크·졸림·군것질",
            sub: "애사비·0kcal 대체당·저당간식",
            key: "d_sugar",
            short: "혈당·단것",
            emoji: "🍎",
            feedback: "✓ 식후 혈당 관리에 도움이 되는 애사비·무당군을 우선 배치할게요",
          },
          { label: "바쁜 한 끼 해결·아침 붓기", sub: "저칼로리 쉐이크·붓기차", key: "d_meal", short: "한끼·붓기", emoji: "💧" },
        ],
      },
      {
        part: "Part 2 · 식단 고민",
        q: "녹차 카테킨·카페인 성분에 민감하신가요?",
        options: [
          {
            label: "카페인 프리 필수 (두근거림·불면)",
            sub: "카페인 0% 제품만 엄선",
            key: "d_nocaf",
            short: "카페인0%",
            emoji: "🌙",
            feedback: "✓ 카테킨·카페인 함유 컷팅제는 추천에서 자동 제외할게요",
          },
          { label: "소량 카페인은 괜찮아요", sub: "체지방 컷 기능성 포함", key: "d_cafok", short: "카페인 OK", emoji: "🔥" },
        ],
      },
      {
        part: "Part 2 · 식단 고민",
        q: "식단 조절 중 변비나 소화 더부룩함이 있나요?",
        options: [
          { label: "네, 배변·더부룩함이 제일 고민", sub: "차전자피·고역가 효소 우선", key: "d_gut", short: "배변·소화", emoji: "🌾" },
          { label: "소화는 괜찮은 편이에요", sub: "체지방·혈당 집중", key: "d_gutok", short: "소화무난", emoji: "✅" },
        ],
      },
      {
        part: "Part 3 · 생활 패턴",
        q: "하루 물 섭취량은 어느 정도인가요?",
        options: [
          { label: "1L 미만 (물 잘 안 마심)", sub: "붓기차·링티·애사비 추천", key: "w_low", short: "수분부족", emoji: "💧" },
          { label: "1.5L 이상 충분히 마셔요", sub: "차전자피·컷팅제 흡수 최적", key: "w_high", short: "수분충분", emoji: "🌊" },
        ],
      },
      {
        part: "Part 3 · 생활 패턴",
        q: "외식이나 배달 음식 빈도는 주 몇 회인가요?",
        options: [
          { label: "주 4회 이상 잦음", sub: "식후 효소·컷팅 보조 필요↑", key: "out_high", short: "외식잦음", emoji: "🍱" },
          { label: "주 1~3회 보통", sub: "균형 관리", key: "out_mid", short: "외식보통", emoji: "🥗" },
          { label: "거의 집밥·도시락 위주", sub: "알룰로스·식단 재료 추천", key: "out_low", short: "집밥위주", emoji: "🍳" },
        ],
      },
      {
        part: "Part 3 · 생활 패턴",
        q: "아침 식사는 주로 어떻게 하시나요?",
        options: [
          { label: "거르거나 커피로 때워요", sub: "포만감 쉐이크 한 끼 추천", key: "bf_skip", short: "아침거름", emoji: "🥤" },
          { label: "간단히 챙겨 먹어요", sub: "식전·식후 보조제 중심", key: "bf_eat", short: "아침섭취", emoji: "🥪" },
        ],
      },
      {
        part: "Part 3 · 생활 패턴",
        q: "신맛(식초·레몬)이나 한방차 맛에 거부감이 있나요?",
        options: [
          {
            label: "신맛·식초향은 힘들어요",
            sub: "쉐이크·효소·구미 중심",
            key: "sour_no",
            short: "신맛불가",
            emoji: "😣",
            feedback: "✓ 산도가 강한 액상 애사비는 순위에서 제외할게요",
          },
          { label: "상큼하게 물에 타 마시기 OK", sub: "유기농 애사비·붓기차 포함", key: "sour_ok", short: "애사비 OK", emoji: "🍎" },
        ],
      },
      {
        part: "Part 4 · 선호 방식",
        q: "목표 감량·관리 기간은 어느 정도 생각하세요?",
        options: [
          { label: "2~4주 단기 집중 관리", sub: "체지방 컷·식사대용 집중", key: "term_short", short: "단기집중", emoji: "⚡" },
          { label: "3개월 이상 지속 가능한 습관", sub: "혈당·대체당·효소 루틴", key: "term_long", short: "장기습관", emoji: "🌿" },
        ],
      },
      {
        part: "Part 4 · 선호 방식",
        q: "대체당(알룰로스·에리스리톨) 섭취 시 복통 경험이 있나요?",
        options: [
          { label: "네, 배가 좀 꾸르륵해요", sub: "대체당 적은 자연원료 우선", key: "alt_no", short: "대체당주의", emoji: "🫧" },
          { label: "괜찮아요, 당류만 낮으면 돼요", sub: "0kcal 대체당·저당간식 포함", key: "alt_ok", short: "대체당 OK", emoji: "🍯" },
        ],
      },
    ],
    combo: {
      title: "혈당 · 소화 · 포만감 다이어트 조합",
      desc: "혈당과 포만감을 함께 잡는 식단 3종 루틴",
      steps: [
        { time: "식전 15분", name: "데니그리스 유기농 애사비", role: "식후 혈당 관리 보조", id: "d8", icon: "🍎" },
        { time: "식후 1포", name: "효소처방 카무트 효소", role: "탄수화물 분해·더부룩함 해소", id: "d11", icon: "🌾" },
        { time: "한끼 대용", name: "비브리브 꼬박꼬밥 쉐이크", role: "150kcal 포만감·입터짐 방지", id: "d20", icon: "🥤" },
      ],
    },
    specLabels: ["핵심 기능", "당류·카페인", "1일 체감가", "섭취 방식", "꼭 볼 단점"],
    items: DIET_ITEMS,
    aiConclusion:
      "식단 무너짐 패턴과 카페인·위장 민감도를 반영해 지금 필요한 다이어트 항목별 추천 제품을 정리했습니다.",
  },
};

export const TOTAL_CATALOG_COUNT =
  CATS.health.items.length +
  CATS.vitamin.items.length +
  CATS.protein.items.length +
  CATS.diet.items.length;

interface GroupRule {
  id: string;
  label: string;
  emoji: string;
  subGroups: string[];
  triggerKeys: string[];
  why: string;
  scheduleIngId?: string;
}

const NEEDED_GROUP_RULES: Record<CatKey, GroupRule[]> = {
  health: [
    {
      id: "ng_probiotics",
      label: "유산균",
      emoji: "🦠",
      subGroups: ["장 건강"],
      triggerKeys: ["focus_gut", "gut_diarrhea", "gut_constip"],
      why: "장 컨디션·배변 관리 응답 반영",
      scheduleIngId: "probiotics",
    },
    {
      id: "ng_lutein",
      label: "루테인",
      emoji: "👁",
      subGroups: ["눈 건강"],
      triggerKeys: ["focus_eye", "screen_high"],
      why: "장시간 모니터·눈 피로 응답 반영",
      scheduleIngId: "lutein",
    },
    {
      id: "ng_omega3",
      label: "오메가3",
      emoji: "🐟",
      subGroups: ["혈행 건강"],
      triggerKeys: ["focus_omega", "diet_poor"],
      why: "혈행 관리·등푸른 생선 부족 반영",
      scheduleIngId: "omega3",
    },
    {
      id: "ng_coq10",
      label: "코엔자임Q10",
      emoji: "❤️",
      subGroups: ["혈압 관리", "콜레스테롤 관리"],
      triggerKeys: ["focus_omega", "age_40", "age_50", "age_60", "age_70"],
      why: "혈압·항산화·중장년 혈행 케어 반영",
      scheduleIngId: "coq10",
    },
    {
      id: "ng_milkthistle",
      label: "밀크씨슬",
      emoji: "🌿",
      subGroups: ["간 건강"],
      triggerKeys: ["focus_liver_eye", "habit_heavy"],
      why: "잦은 야근·음주 간 피로 응답 반영",
      scheduleIngId: "milkthistle",
    },
    {
      id: "ng_joint",
      label: "관절·뼈",
      emoji: "🦴",
      subGroups: ["관절·연골 건강", "뼈 건강"],
      triggerKeys: ["focus_joint", "age_50", "age_60", "age_70"],
      why: "관절·연골 및 뼈 건강 관리 반영",
      scheduleIngId: "msm",
    },
    {
      id: "ng_immune",
      label: "홍삼·면역",
      emoji: "🍯",
      subGroups: ["면역 건강", "피로·활력"],
      triggerKeys: ["focus_immune", "focus_liver_eye"],
      why: "면역·활력 보강 니즈 반영",
      scheduleIngId: "redginseng",
    },
    {
      id: "ng_sleep",
      label: "수면·테아닌",
      emoji: "🌙",
      subGroups: ["수면 건강", "스트레스 관리"],
      triggerKeys: ["focus_sleep"],
      why: "수면 질·스트레스 완화 니즈 반영",
      scheduleIngId: "theanine",
    },
    {
      id: "ng_skin",
      label: "콜라겐·항산화",
      emoji: "🌸",
      subGroups: ["피부 건강", "항산화"],
      triggerKeys: ["focus_skin"],
      why: "피부 탄력·항산화 케어 반영",
      scheduleIngId: "collagen",
    },
  ],
  vitamin: [
    {
      id: "ng_multi",
      label: "종합비타민",
      emoji: "💊",
      subGroups: ["종합비타민"],
      triggerKeys: ["vf_multi", "tired_pm", "pack_all"],
      why: "기초 영양 올인원 보충 니즈 반영",
      scheduleIngId: "multivitamin",
    },
    {
      id: "ng_vitb",
      label: "비타민B군",
      emoji: "⚡",
      subGroups: ["비타민B"],
      triggerKeys: ["tired_am", "coffee_high"],
      why: "아침 피로·카페인 소모량 반영",
      scheduleIngId: "vitb",
    },
    {
      id: "ng_vitd",
      label: "비타민D",
      emoji: "☀️",
      subGroups: ["비타민D"],
      triggerKeys: ["sun_low"],
      why: "실내 생활·햇빛 부족 응답 반영",
      scheduleIngId: "vitd",
    },
    {
      id: "ng_mag",
      label: "마그네슘",
      emoji: "🌙",
      subGroups: ["마그네슘"],
      triggerKeys: ["tired_sleep", "take_night", "coffee_high"],
      why: "수면·눈떨림·근육 이완 니즈 반영",
      scheduleIngId: "magnesium",
    },
    {
      id: "ng_vitc",
      label: "비타민C",
      emoji: "🍊",
      subGroups: ["비타민C"],
      triggerKeys: ["vf_vitc", "sun_high"],
      why: "항산화·면역 기초 보충 반영",
      scheduleIngId: "vitc",
    },
    {
      id: "ng_iron",
      label: "철분·엽산",
      emoji: "🩸",
      subGroups: ["철분", "엽산", "임산부 비타민"],
      triggerKeys: ["anemia_yes", "preg_care"],
      why: "어지럼증·빈혈·임신 준비 응답 반영",
      scheduleIngId: "iron",
    },
    {
      id: "ng_zinc",
      label: "아연·셀레늄",
      emoji: "🛡",
      subGroups: ["아연", "셀레늄"],
      triggerKeys: ["vf_zinc", "gender_m"],
      why: "면역·항산화 미네랄 보강 반영",
      scheduleIngId: "zinc",
    },
    {
      id: "ng_calc",
      label: "칼슘·비오틴",
      emoji: "🦴",
      subGroups: ["칼슘", "미네랄 복합제", "비오틴"],
      triggerKeys: ["vf_calc", "age_50", "age_60", "age_70"],
      why: "뼈 건강·미네랄·모발 대사 반영",
      scheduleIngId: "calcium",
    },
  ],
  protein: [
    {
      id: "ng_wpi",
      label: "WPI·유청",
      emoji: "🥤",
      subGroups: ["WPI", "복합 프로틴", "WPC", "WPH"],
      triggerKeys: ["pf_whey", "p_wpi", "p_muscle"],
      why: "유당 민감도·근성장 단백질 보충 반영",
      scheduleIngId: "creatine",
    },
    {
      id: "ng_rtd",
      label: "RTD 음료",
      emoji: "🧃",
      subGroups: ["프로틴 음료"],
      triggerKeys: ["p_rtd", "p_meal", "p_light", "ex_low"],
      why: "설거지 없는 간편 섭취 니즈 반영",
    },
    {
      id: "ng_creatine",
      label: "크레아틴",
      emoji: "⚡",
      subGroups: ["크레아틴"],
      triggerKeys: ["pf_creatine", "stack_yes", "ex_high"],
      why: "근력·중량·운동 수행능력 보강 반영",
      scheduleIngId: "creatine",
    },
    {
      id: "ng_bcaa",
      label: "BCAA·EAA",
      emoji: "🍋",
      subGroups: ["BCAA", "EAA", "글루타민"],
      triggerKeys: ["pf_bcaa", "stack_yes", "taste_clear"],
      why: "운동 중 근피로 완화·수분 보충 반영",
    },
    {
      id: "ng_pre",
      label: "아르기닌·부스터",
      emoji: "🚀",
      subGroups: ["아르기닌", "프리워크아웃"],
      triggerKeys: ["pf_pre"],
      why: "운동 전 펌핑·집중력 보강 반영",
    },
    {
      id: "ng_bar",
      label: "프로틴바·간식",
      emoji: "🍫",
      subGroups: ["프로틴바", "프로틴 간식"],
      triggerKeys: ["p_bar"],
      why: "씹는 포만감·식간 단백질 보충 반영",
    },
    {
      id: "ng_plant",
      label: "식물성·클리어",
      emoji: "🌱",
      subGroups: ["식물성 프로틴", "클리어 프로틴"],
      triggerKeys: ["pf_plant", "src_plant", "taste_clear"],
      why: "유당 0% 비건·상큼한 주스형 선호 반영",
    },
    {
      id: "ng_elec",
      label: "전해질·쉐이커",
      emoji: "💧",
      subGroups: ["전해질·수분 보충", "쉐이커·보틀"],
      triggerKeys: ["pf_elec"],
      why: "운동 중 전해질·쉐이커 구성 반영",
    },
  ],
  diet: [
    {
      id: "ng_cut",
      label: "체지방 감소",
      emoji: "🔥",
      subGroups: ["체지방 감소", "다이어트 보조제"],
      triggerKeys: ["df_cut", "d_carb", "term_short"],
      why: "탄수화물·체지방 집중 관리 응답 반영",
      scheduleIngId: "catechin",
    },
    {
      id: "ng_acv",
      label: "애사비",
      emoji: "🍎",
      subGroups: ["애사비"],
      triggerKeys: ["d_sugar", "sour_ok"],
      why: "식후 혈당 스파이크 관리 응답 반영",
      scheduleIngId: "acv",
    },
    {
      id: "ng_enzyme",
      label: "효소·식이섬유",
      emoji: "🌾",
      subGroups: ["효소", "식이섬유"],
      triggerKeys: ["d_gut", "out_high"],
      why: "외식·더부룩함·배변 관리 응답 반영",
      scheduleIngId: "fiber",
    },
    {
      id: "ng_dprobio",
      label: "다이어트 유산균",
      emoji: "🦠",
      subGroups: ["다이어트 유산균"],
      triggerKeys: ["df_probio"],
      why: "장 건강+체지방 이중 관리 반영",
      scheduleIngId: "probiotics",
    },
    {
      id: "ng_shake",
      label: "쉐이크·도시락",
      emoji: "🥤",
      subGroups: ["다이어트 쉐이크", "다이어트 도시락"],
      triggerKeys: ["d_meal", "bf_skip"],
      why: "아침 대용·칼로리 조절 한 끼 반영",
    },
    {
      id: "ng_chicken",
      label: "닭가슴살·곤약",
      emoji: "🍗",
      subGroups: ["닭가슴살", "곤약·대체식품", "건강 간편식"],
      triggerKeys: ["df_chicken", "out_low"],
      why: "집밥·고단백 저탄수 식단 메인 반영",
    },
    {
      id: "ng_snack",
      label: "저당·고단백 간식",
      emoji: "🍫",
      subGroups: ["저당·무설탕 간식", "저칼로리 간식", "고단백 간식"],
      triggerKeys: ["d_snack", "alt_ok"],
      why: "군것질·야식 입터짐 방지 반영",
    },
    {
      id: "ng_sub",
      label: "대체당·붓기차",
      emoji: "🍯",
      subGroups: ["대체당", "저당 소스·드레싱", "다이어트 음료·차"],
      triggerKeys: ["df_sub", "w_low"],
      why: "수분 보충·요리 당류 절감 반영",
    },
  ],
};

export function computeReport(
  cat: CatKey,
  commonAnswers: AnswerObj[],
  catAnswers: AnswerObj[]
) {
  const c = CATS[cat];
  const allAns = [...commonAnswers, ...catAnswers];

  // Expand multi-select keys & shorts
  const expandedKeys: string[] = [];
  const primaryGoalKeys: string[] = [];
  const badgeShorts: string[] = [];

  allAns.forEach((a, idx) => {
    const kList = Array.isArray(a.keys) && a.keys.length > 0 ? a.keys : a.key ? [a.key] : [];
    const sList = Array.isArray(a.shorts) && a.shorts.length > 0 ? a.shorts : a.short ? [a.short] : [];
    kList.forEach((k) => expandedKeys.push(k));
    if (idx === COMMON_QUESTIONS.length) {
      kList.forEach((k) => primaryGoalKeys.push(k));
    }
    sList.forEach((s) => {
      if (s && !badgeShorts.includes(s)) badgeShorts.push(s);
    });
  });

  const keySet = new Set(expandedKeys);
  const primarySet = new Set(primaryGoalKeys);

  let excludedItem: (HealthItem & { finalExcludeReason: string }) | null = null;
  const scored: ScoredItem[] = c.items.map((it, origIdx) => {
    const hitExclude = (it.excludeIf || []).find((k) => keySet.has(k));
    if (hitExclude && !excludedItem && it.excludeReason) {
      excludedItem = { ...it, finalExcludeReason: it.excludeReason };
    }
    let pts = 0;
    const matchedLabels: string[] = [];
    allAns.forEach((a, i) => {
      const kList = Array.isArray(a.keys) && a.keys.length > 0 ? a.keys : [a.key];
      const sList = Array.isArray(a.shorts) && a.shorts.length > 0 ? a.shorts : [a.short];
      kList.forEach((k, kIdx) => {
        if (it.traits.includes(k)) {
          pts += i >= COMMON_QUESTIONS.length ? 16 : 10;
          const lbl = sList[kIdx] || a.short;
          if (lbl && matchedLabels.length < 2 && !matchedLabels.includes(lbl)) {
            matchedLabels.push(lbl);
          }
        }
      });
    });
    const penalty = hitExclude ? -25 : 0;
    const pct = Math.max(
      58,
      Math.min(99, 70 + Math.round(pts * 0.42) + penalty - Math.floor(origIdx * 0.14))
    );
    return {
      ...it,
      matchPct: pct,
      excluded: Boolean(hitExclude),
      reason:
        matchedLabels.length > 0
          ? `${matchedLabels.join(" · ")} 조건 일치`
          : `${c.title} 기준 스펙 부합`,
    };
  });

  const sorted = [...scored].sort(
    (a, b) => Number(a.excluded) - Number(b.excluded) || b.matchPct - a.matchPct
  );

  // Build "neededGroups" (only truly needed ingredients/items based on survey answers)
  const rules = NEEDED_GROUP_RULES[cat];
  const scoredRules = rules.map((r, rIdx) => {
    let score = 0;
    let primaryHit = false;
    r.triggerKeys.forEach((tk) => {
      if (primarySet.has(tk)) {
        score += 30;
        primaryHit = true;
      } else if (keySet.has(tk)) {
        score += 12;
      }
    });
    return { rule: r, score, primaryHit, rIdx };
  });

  scoredRules.sort((a, b) => b.score - a.score || a.rIdx - b.rIdx);

  // Pick groups with score > 0 (up to 4), ensuring at least 3 groups if user skipped via quick preview
  let chosen = scoredRules.filter((x) => x.score > 0).slice(0, 4);
  if (chosen.length < 3) {
    const usedIds = new Set(chosen.map((x) => x.rule.id));
    for (const sr of scoredRules) {
      if (!usedIds.has(sr.rule.id)) {
        chosen.push(sr);
        usedIds.add(sr.rule.id);
      }
      if (chosen.length >= 3) break;
    }
  }

  const neededGroups: NeededGroup[] = chosen
    .map(({ rule }) => {
      const groupItems = sorted
        .filter(
          (it) =>
            rule.subGroups.includes(it.subGroup) ||
            Boolean(it.extraSubGroups && it.extraSubGroups.some((sg) => rule.subGroups.includes(sg)))
        )
        .slice(0, 3);
      return {
        id: rule.id,
        label: rule.label,
        emoji: rule.emoji,
        why: rule.why,
        scheduleIngId: rule.scheduleIngId,
        items: groupItems,
      };
    })
    .filter((g) => g.items.length > 0);

  const top5 = sorted.slice(0, 5);

  if (!excludedItem) {
    const fallback = c.items.find(
      (it) => it.excludeReason && !neededGroups.some((g) => g.items[0]?.id === it.id)
    );
    if (fallback) {
      excludedItem = { ...fallback, finalExcludeReason: fallback.excludeReason };
    }
  }

  const genderTag = commonAnswers[0]?.short || "여성";
  const ageTag = commonAnswers[1]?.short || "30대";
  const catTag = catAnswers[0]?.short || c.title;
  const typeName = `${ageTag} ${genderTag} · ${catTag} 맞춤`;
  const badges = badgeShorts.slice(0, 6);

  return { neededGroups, top5, allItems: sorted, excludedItem, typeName, badges };
}
