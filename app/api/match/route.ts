import { NextResponse } from "next/server";
import { STANDARD_QUESTIONS, CATEGORY_MAP_1000 } from "@/lib/categories1000";
import { sanitizeQuery } from "@/lib/guard";
import { BRAND_500_MAP } from "@/lib/brands";
import { getBudgetPreset100 } from "@/lib/priceProfiles";

const BRAND_KEYS = Object.keys(BRAND_500_MAP).sort((a, b) => b.length - a.length);

const MASTER_KEYS = Object.keys(CATEGORY_MAP_1000).sort((a, b) => b.length - a.length);
const COMPACT_MAP = new Map<string, string>();
for (const key of MASTER_KEYS) {
  COMPACT_MAP.set(key.replace(/\s+/g, ""), key);
}

// 5-question precision sets for top everyday Korean search keywords
const DIRECT_QUIZ_MAP: Record<string, number[]> = {
  "컴퓨터": [
    1,
    2,
    14,
    17,
    3
  ],
  "데스크탑": [
    1,
    2,
    14,
    17,
    3
  ],
  "데스크톱": [
    1,
    2,
    14,
    17,
    3
  ],
  "조립컴퓨터": [
    1,
    2,
    14,
    17,
    3
  ],
  "피씨": [
    1,
    2,
    14,
    17,
    3
  ],
  "pc": [
    1,
    2,
    14,
    17,
    3
  ],
  "마우스": [
    1,
    10,
    18,
    7,
    8
  ],
  "키보드": [
    1,
    10,
    18,
    6,
    16
  ],
  "모니터": [
    1,
    6,
    9,
    16,
    14
  ],
  "노트북": [
    1,
    7,
    8,
    2,
    14
  ],
  "텀블러": [
    1,
    7,
    13,
    9,
    11
  ],
  "폰": [
    1,
    2,
    14,
    16,
    3
  ],
  "핸드폰": [
    1,
    2,
    14,
    16,
    3
  ],
  "휴대폰": [
    1,
    2,
    14,
    16,
    3
  ],
  "스마트폰": [
    1,
    2,
    14,
    16,
    3
  ],
  "에어팟": [
    1,
    10,
    18,
    3,
    14
  ],
  "버즈": [
    1,
    10,
    18,
    3,
    14
  ],
  "이어폰": [
    1,
    10,
    18,
    3,
    14
  ],
  "헤드폰": [
    1,
    10,
    18,
    8,
    16
  ],
  "의자": [
    1,
    6,
    18,
    15,
    2
  ],
  "휴지": [
    1,
    9,
    15,
    4,
    3
  ],
  "화장지": [
    1,
    9,
    15,
    4,
    3
  ],
  "휴지통": [
    1,
    6,
    9,
    11,
    16
  ],
  "칫솔": [
    1,
    11,
    18,
    10,
    3
  ],
  "티비": [
    1,
    6,
    9,
    14,
    3
  ],
  "tv": [
    1,
    6,
    9,
    14,
    3
  ],
  "텔레비전": [
    1,
    6,
    9,
    14,
    3
  ],
  "세탁기": [
    1,
    9,
    10,
    12,
    14
  ],
  "청소기": [
    1,
    8,
    10,
    11,
    14
  ],
  "로봇청소기": [
    1,
    11,
    14,
    10,
    12
  ],
  "로청": [
    1,
    11,
    14,
    10,
    12
  ],
  "선풍기": [
    1,
    10,
    11,
    6,
    16
  ],
  "가습기": [
    1,
    10,
    11,
    6,
    12
  ],
  "공청기": [
    1,
    6,
    10,
    11,
    12
  ],
  "공기청정기": [
    1,
    6,
    10,
    11,
    12
  ],
  "에어컨": [
    1,
    6,
    10,
    11,
    14
  ],
  "식세기": [
    1,
    6,
    9,
    10,
    14
  ],
  "에어프라이어": [
    1,
    9,
    11,
    6,
    17
  ],
  "물걸레": [
    1,
    8,
    11,
    10,
    14
  ],
  "왁스": [
    1,
    18,
    19,
    11,
    3
  ],
  "샴푸": [
    1,
    12,
    19,
    9,
    3
  ],
  "선크림": [
    1,
    18,
    19,
    12,
    3
  ],
  "매트리스": [
    1,
    9,
    18,
    2,
    12
  ],
  "침대": [
    1,
    6,
    9,
    15,
    16
  ],
  "갤럭시워치": [1, 16, 18, 13, 2],
  "애플워치": [1, 16, 18, 13, 2],
  "스마트워치": [1, 16, 18, 13, 2],
  "워치": [1, 16, 18, 13, 2],
  "갤럭시버즈": [1, 10, 18, 13, 14],
  "갤럭시탭": [1, 7, 9, 2, 14],
  "아이패드": [1, 7, 9, 2, 14],
  "태블릿": [1, 7, 9, 2, 14],
  "소파": [
    1,
    6,
    15,
    12,
    16
  ]
};

// Complementary axes to enrich any 3-axis master category into 5 distinct questions
const ENRICH_ORDER = [1, 2, 16, 3, 4, 14, 17];

const MODIFIER_REGEX =
  /^(가성비|프리미엄|미니|대용량|휴대용|자취생|사무실용|선물용|입문용|전문가용|1인용|가족용|신형|인기|초경량|고급형|컴팩트|실속형|데일리|여행용|캠핑용|차량용|원룸용|가정용|업소용|학생용|직장인|부모님\s*선물|신혼부부|출산\s*선물|집들이\s*선물|여름용|겨울용|사계절|저가형|추천|베스트|최고의|좋은|게이밍|사무용)\s*/gi;

function looksLikeSpecificModel(q: string): boolean {
  if (/^https?:\/\//i.test(q)) return true;
  if (q.split(/\s+/).length >= 4) return true;
  // Model/generation number present (e.g. S25, M4, G102, H2.0, 아이폰 16, 갤럭시 워치 7, 버즈3)
  if (/[A-Za-z][0-9]|[0-9][A-Za-z]|\d/.test(q) && q.length >= 4) return true;
  return false;
}

function expandToFive(baseIds: number[]): number[] {
  const unique: number[] = [];
  for (const id of baseIds) {
    if (STANDARD_QUESTIONS[id] && !unique.includes(id)) unique.push(id);
  }
  for (const id of ENRICH_ORDER) {
    if (unique.length >= 5) break;
    if (STANDARD_QUESTIONS[id] && !unique.includes(id)) unique.push(id);
  }
  return unique.slice(0, 5);
}

interface BudgetPreset {
  min: number;
  max: number;
  step: number;
  defaultMin: number;
  defaultMax: number;
}

function getBudgetPreset(category: string): BudgetPreset {
  const c = category.replace(/\s+/g, "").toLowerCase();
  // High-ticket tier (10만 ~ 300만, step 10만)
  if (/(컴퓨터|데스크탑|데스크톱|pc|노트북|맥북|아이폰|갤럭시폰|스마트폰|아이패드|갤럭시탭|태블릿|티비|tv|세탁기|건조기|냉장고|에어컨|로봇청소기|로청|식기세척기|식세기|안마의자|소파|침대|매트리스|유모차|카메라|자전거|골프|샤넬|에르메스|루이비통|롤렉스|명품|플레이스테이션|플스|허먼밀러|시몬스|에이스침대|템퍼|부가부|스토케)/.test(c)) {
    return { min: 100000, max: 3000000, step: 100000, defaultMin: 300000, defaultMax: 1500000 };
  }
  // Mid-ticket tier (2만 ~ 60만, step 1만)
  if (/(모니터|의자|청소기|공기청정기|공청기|가습기|제습기|에어프라이어|커피머신|드롱기|브레빌|네스프레소|다이슨|발뮤다|이어폰|에어팟|버즈|헤드폰|스피커|워치|키보드|운동화|신발|패딩|자켓|코트|가방|캐리어|텐트|향수|카시트|공구|닌텐도|스위치|선풍기|살로몬|호카|아크테릭스|나이키|뉴발란스|조말론|딥티크|시디즈)/.test(c)) {
    return { min: 20000, max: 600000, step: 10000, defaultMin: 50000, defaultMax: 250000 };
  }
  // Everyday tier (5천 ~ 15만, step 5천)
  return { min: 5000, max: 150000, step: 5000, defaultMin: 10000, defaultMax: 50000 };
}


// Dedicated Health / Vitamin / Protein specialized questions (IDs 101..109)
const HEALTH_QUESTIONS: Record<number, { id: number; axis: string; question: string; options: string[] }> = {
  101: { id: 101, axis: "섭취 목적", question: "어떤 효과를 가장 기대하시나요?", options: ["피로회복·활력", "장건강·소화", "체지방·다이어트", "면역·기본관리"] },
  102: { id: 102, axis: "위장·유당 민감도", question: "우유나 빈속 섭취 시 속이 불편한 편인가요?", options: ["네, 유당·위장 부담 적은 제품 필수", "보통이에요, 무난하면 OK", "전혀 예민하지 않아요"] },
  103: { id: 103, axis: "제형·목넘김", question: "선호하는 섭취 형태가 있으신가요?", options: ["목넘김 편한 작은 알약·캡슐", "맛있게 먹는 파우더·액상·젤리", "효과만 좋으면 제형 상관없음"] },
  104: { id: 104, axis: "당류·첨가물", question: "당류나 인공감미료에 민감하신가요?", options: ["당류 0g·첨가물 최소 필수", "적당히 맛있으면 괜찮아요", "가성비·함량이 더 중요해요"] },
  105: { id: 105, axis: "단백질 유형", question: "어떤 단백질 원료를 찾으시나요?", options: ["유당 0% WPI 분리유청", "가성비 좋은 WPC·복합", "식물성(완두·대두) 단백질", "잘 모르겠어요, 추천해 주세요"] },
  106: { id: 106, axis: "맛·비린내", question: "맛과 풀림은 얼마나 중요하신가요?", options: ["초코·곡물 등 맛있고 잘 풀려야 함", "무맛·담백한 게 좋아요", "맛보다 단백질 함량·성분 우선"] },
};

function getHealthQuestionsIfApplicable(q: string) {
  const c = q.replace(/\s+/g, "").toLowerCase();
  if (/(프로틴|단백질|wpi|wpc|쉐이크|프로틴바|닭가슴살|보충제|게이너|마이프로틴|옵티멈|셀렉스|신타|하이뮨|칼로바이)/.test(c)) {
    return [STANDARD_QUESTIONS[1], HEALTH_QUESTIONS[105], HEALTH_QUESTIONS[102], HEALTH_QUESTIONS[104], HEALTH_QUESTIONS[106]];
  }
  if (/(유산균|프로바이오틱스|오메가|비타민|마그네슘|밀크씨슬|루테인|홍삼|콜라겐|영양제|건기식|체지방|다이어트|효소|애사비|차전자피|철분|아연|테아닌|락토핏|드시모네|오쏘몰|쏜리서치|솔가|정관장|종근당)/.test(c)) {
    return [STANDARD_QUESTIONS[1], HEALTH_QUESTIONS[101], HEALTH_QUESTIONS[102], HEALTH_QUESTIONS[103], HEALTH_QUESTIONS[104]];
  }
  return null;
}

function buildFromIds(matchedCategory: string, ids: number[]) {
  const healthQs = getHealthQuestionsIfApplicable(matchedCategory);
  const fiveIds = expandToFive(ids);
  return NextResponse.json({
    matched: true,
    matchedCategory,
    budgetPreset: getBudgetPreset100(matchedCategory),
    questions: healthQs || fiveIds.map((id) => STANDARD_QUESTIONS[id]).filter(Boolean),
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const normalized = sanitizeQuery(body?.query, 80);
    if (!normalized || normalized.length < 2) {
      return NextResponse.json({ matched: false });
    }

    if (looksLikeSpecificModel(normalized)) {
      return NextResponse.json({ matched: false });
    }

    const compact = normalized.replace(/\s+/g, "");
    const lowerCompact = compact.toLowerCase();

    if (DIRECT_QUIZ_MAP[lowerCompact]) {
      return buildFromIds(normalized, DIRECT_QUIZ_MAP[lowerCompact]);
    }

    if (BRAND_500_MAP[lowerCompact]) {
      return buildFromIds(normalized, BRAND_500_MAP[lowerCompact]);
    }

    if (COMPACT_MAP.has(compact)) {
      return buildFromIds(normalized, CATEGORY_MAP_1000[COMPACT_MAP.get(compact)!]);
    }

    const stripped = normalized
      .replace(MODIFIER_REGEX, "")
      .replace(/\s*(추천|비교|순위|후기|리뷰)$/g, "")
      .trim();
    const strippedCompact = stripped.replace(/\s+/g, "");
    const strippedLower = strippedCompact.toLowerCase();

    if (DIRECT_QUIZ_MAP[strippedLower]) {
      return buildFromIds(normalized, DIRECT_QUIZ_MAP[strippedLower]);
    }
    if (COMPACT_MAP.has(strippedCompact)) {
      return buildFromIds(normalized, CATEGORY_MAP_1000[COMPACT_MAP.get(strippedCompact)!]);
    }

    for (const [dk, ids] of Object.entries(DIRECT_QUIZ_MAP)) {
      if (dk.length >= 2 && strippedLower.includes(dk)) {
        return buildFromIds(normalized, ids);
      }
    }
    for (const key of MASTER_KEYS) {
      const kc = key.replace(/\s+/g, "");
      if (kc.length >= 2 && strippedCompact.includes(kc)) {
        return buildFromIds(normalized, CATEGORY_MAP_1000[key]);
      }
    }

    // Brand prefix/substring match (e.g. "살로몬 운동화", "이솝 핸드크림", "로보락 청소기")
    for (const bk of BRAND_KEYS) {
      if (bk.length >= 2 && strippedLower.includes(bk)) {
        return buildFromIds(normalized, BRAND_500_MAP[bk]);
      }
    }

    // Universal fallback: ANY other general product noun gets 5 core questions
    return buildFromIds(normalized, [1, 2, 16, 3, 4]);
  } catch {
    return NextResponse.json({ matched: false }, { status: 200 });
  }
}
