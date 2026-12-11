import { NextResponse } from "next/server";
import crypto from "crypto";
import { GoogleGenAI } from "@google/genai";
import { getCachedReport, normalizeQueryKey, saveCachedReport } from "@/lib/cache";
import type { BeforeReport, PersonaId, ReviewItem, StoreItem } from "@/lib/types";
import {
  checkRateLimit,
  friendlyErrorMessage,
  safeParseJson,
  sanitizeQuery,
  toStringArray,
  withTimeout,
} from "@/lib/guard";

export const maxDuration = 30;

const FAST_FREE_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-3.8-flash",
  "gemini-3.6-flash",
];

const MOOD_GUIDES: Record<PersonaId, { label: string; focus: string; tone: string }> = {
  save: {
    label: "내돈내산 아끼기",
    focus: "가성비, 실속, 돈 값 하는지 여부, 더 합리적인 대안",
    tone: "알뜰하고 솔직한 해요체",
  },
  gift: {
    label: "선물이라 실패금지",
    focus: "실물 만족감, 호불호 갈리는 장단점, 마감·품질",
    tone: "센스 있고 꼼꼼한 해요체",
  },
  best: {
    label: "귀찮으니 1등만",
    focus: "결론 1줄, 가장 큰 장점과 꼭 볼 단점만",
    tone: "시원시원하고 핵심만 짚는 해요체",
  },
};

function stripHtml(s: unknown): string {
  return String(s ?? "")
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

function getNaverHeaders(): Record<string, string> | null {
  const id = process.env.NAVER_CLIENT_ID;
  const secret = process.env.NAVER_CLIENT_SECRET;
  if (!id || !secret) return null;
  return {
    "X-NCP-APIGW-API-KEY-ID": id,
    "X-NCP-APIGW-API-KEY": secret,
    "X-Naver-Client-Id": id,
    "X-Naver-Client-Secret": secret,
  };
}

// 1. Fetch real product photo via NCP NAVER API HUB Image Search
async function fetchNaverProductImage(keyword: string): Promise<string> {
  const headers = getNaverHeaders();
  if (!headers) return "";
  const endpoints = [
    `https://naverapihub.apigw.ntruss.com/search/v1/image?query=${encodeURIComponent(keyword)}&display=1&sort=sim&format=json`,
    `https://openapi.naver.com/v1/search/image?query=${encodeURIComponent(keyword)}&display=1&sort=sim`,
  ];
  for (const url of endpoints) {
    try {
      const res = await withTimeout(fetch(url, { headers }), 2500, "naver-img");
      if (!res.ok) continue;
      const json = await res.json();
      const first = Array.isArray(json?.items) ? json.items[0] : null;
      const img = String(first?.thumbnail || first?.link || "");
      if (img.startsWith("http")) return img;
    } catch {
      continue;
    }
  }
  return "";
}

// 2. Fetch real Naver Blog buyer reviews via NCP NAVER API HUB Blog Search
async function fetchNaverRealReviews(keyword: string): Promise<ReviewItem[]> {
  const headers = getNaverHeaders();
  if (!headers) return [];
  const q = encodeURIComponent(`${keyword} 내돈내산 후기 장단점`);
  const endpoints = [
    `https://naverapihub.apigw.ntruss.com/search/v1/blog?query=${q}&display=3&sort=sim&format=json`,
    `https://openapi.naver.com/v1/search/blog.json?query=${q}&display=3&sort=sim`,
  ];
  for (const url of endpoints) {
    try {
      const res = await withTimeout(fetch(url, { headers }), 2500, "naver-blog");
      if (!res.ok) continue;
      const json = await res.json();
      const items = Array.isArray(json?.items) ? json.items : [];
      if (items.length === 0) continue;
      return items.slice(0, 3).map((it: any) => ({
        sourceType: "naver" as const,
        sourceLabel: `네이버 블로그 · ${stripHtml(it?.bloggername || "실구매 후기").slice(0, 16)}`,
        sentiment: "장단점" as const,
        summary: `${stripHtml(it?.title)} — ${stripHtml(it?.description).slice(0, 95)}`,
        url: String(it?.link || `https://search.naver.com/search.naver?query=${q}`),
      }));
    } catch {
      continue;
    }
  }
  return [];
}


// 2b. Fetch real Naver Cafe reviews (less ad-heavy, honest pros & cons!)
async function fetchNaverCafeReviews(keyword: string): Promise<ReviewItem[]> {
  const headers = getNaverHeaders();
  if (!headers) return [];
  const q = encodeURIComponent(`${keyword} 후기 단점`);
  const endpoints = [
    `https://naverapihub.apigw.ntruss.com/search/v1/cafearticle?query=${q}&display=2&sort=sim&format=json`,
    `https://openapi.naver.com/v1/search/cafearticle.json?query=${q}&display=2&sort=sim`,
  ];
  for (const url of endpoints) {
    try {
      const res = await withTimeout(fetch(url, { headers }), 2500, "naver-cafe");
      if (!res.ok) continue;
      const json = await res.json();
      const items = Array.isArray(json?.items) ? json.items : [];
      if (items.length === 0) continue;
      return items.slice(0, 2).map((it: any) => ({
        sourceType: "community" as const,
        sourceLabel: `네이버 카페 · ${stripHtml(it?.cafename || "실사용 카페").slice(0, 14)}`,
        sentiment: "장단점" as const,
        summary: `${stripHtml(it?.title)} — ${stripHtml(it?.description).slice(0, 95)}`,
        url: String(it?.link || `https://search.naver.com/search.naver?query=${q}`),
      }));
    } catch {
      continue;
    }
  }
  return [];
}

// 2c. Fetch 90-day Naver Data Lab Search Trend badge
async function fetchNaverSearchTrend(keyword: string): Promise<string> {
  const headers = getNaverHeaders();
  if (!headers) return "";
  try {
    const end = new Date();
    const start = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
    const fmt = (d: Date) => d.toISOString().slice(0, 10);
    const body = JSON.stringify({
      startDate: fmt(start),
      endDate: fmt(end),
      timeUnit: "month",
      keywordGroups: [{ groupName: keyword.slice(0, 20), keywords: [keyword.slice(0, 20)] }],
    });
    const res = await withTimeout(
      fetch("https://naverapihub.apigw.ntruss.com/datalab/v1/search", {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body,
      }),
      2500,
      "naver-trend"
    );
    if (!res.ok) return "";
    const json = await res.json();
    const data = json?.results?.[0]?.data;
    if (!Array.isArray(data) || data.length < 2) return "";
    const first = Number(data[0]?.ratio) || 0;
    const last = Number(data[data.length - 1]?.ratio) || 0;
    if (first <= 0) return "";
    const diffPct = Math.round(((last - first) / first) * 100);
    if (diffPct >= 15) return `🔥 최근 3개월 네이버 검색량 상승 (+${diffPct}%)`;
    if (diffPct <= -15) return `📉 최근 3개월 네이버 검색량 완만 (${diffPct}%)`;
    return "📊 최근 3개월 네이버 검색량 꾸준함";
  } catch {
    return "";
  }
}

// 3. Optional Coupang Partners Live Price + Photo (activates automatically when keys exist)
async function fetchCoupangLiveOffer(
  keyword: string
): Promise<{ imageUrl: string; price: number; title: string; url: string } | null> {
  const accessKey = process.env.COUPANG_ACCESS_KEY;
  const secretKey = process.env.COUPANG_SECRET_KEY;
  if (!accessKey || !secretKey) return null;
  try {
    const path = "/v2/providers/affiliate_open_api/apis/openapi/products/search";
    const partnerId = process.env.COUPANG_PARTNER_ID || "AF2515825";
    const query = `keyword=${encodeURIComponent(keyword)}&limit=1&subId=${encodeURIComponent(partnerId)}`;
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const datetime =
      String(now.getUTCFullYear()).slice(2) +
      pad(now.getUTCMonth() + 1) +
      pad(now.getUTCDate()) +
      "T" +
      pad(now.getUTCHours()) +
      pad(now.getUTCMinutes()) +
      pad(now.getUTCSeconds()) +
      "Z";
    const message = datetime + "GET" + path + query;
    const signature = crypto.createHmac("sha256", secretKey).update(message).digest("hex");
    const auth = `CEA algorithm=HmacSHA256, access-key=${accessKey}, signed-date=${datetime}, signature=${signature}`;
    const res = await withTimeout(
      fetch(`https://api-gateway.coupang.com${path}?${query}`, {
        headers: { Authorization: auth, "Content-Type": "application/json" },
      }),
      3000,
      "coupang"
    );
    if (!res.ok) return null;
    const json = await res.json();
    const first = json?.data?.productData?.[0];
    if (!first) return null;
    return {
      imageUrl: String(first.productImage || ""),
      price: Number(first.productPrice) || 0,
      title: String(first.productName || keyword),
      url: String(first.productUrl || ""),
    };
  } catch {
    return null;
  }
}

const pendingAnalyze = new Map<string, Promise<BeforeReport>>();

async function generateReport(
  geminiKey: string,
  queryKey: string,
  rawQuery: string,
  persona: PersonaId,
  healthProfile: string[]
): Promise<BeforeReport> {
  const guide = MOOD_GUIDES[persona];
  const ai = new GoogleGenAI({ apiKey: geminiKey });

  const prompt = `알린(ALIN) 전담 영양 컨설턴트. 사용자를 정중하게 높여주는 깔끔한 해요체로 장점과 단점을 균형 있게 정리하세요.
주의: 가격 숫자는 절대 추측하지 마세요.
기준:${guide.label}(${guide.focus} / ${guide.tone})
내 체질·프로필:"${healthProfile.length > 0 ? healthProfile.join(", ") : "일반"}"
상품:"${rawQuery}"
순수 JSON만 출력:
{"category":"카테고리","brand":"브랜드","productName":"상품명","baseScore":88,"scores":{"ingredients":90,"satisfaction":88,"convenience":86},"ingredientNote":"핵심 성분·함량·주의 첨가물 1줄 요약","oneLineVerdict":"40자 이내 장단점 종합 한줄결론","pros":["확실한 장점 1 (구체적)","확실한 장점 2 (구체적)","확실한 장점 3 (구체적)"],"regrets":[{"level":"높음","title":"단점1","detail":"구체적 이유 1줄","tip":"해결 팁 1줄"},{"level":"주의","title":"단점2","detail":"구체적 이유 1줄","tip":"해결 팁 1줄"}],"youtube":[{"title":"실사용 영상 검색 키워드 제목","channel":"유튜브 실사용 요약","summary":"영상에서 공통으로 말하는 장단점 1줄"}],"reviews":[{"sourceLabel":"실구매 후기 요약","sentiment":"장점","summary":"실제 구매자 칭찬 포인트 1줄"},{"sourceLabel":"실구매 후기 요약","sentiment":"주의","summary":"실제 구매자 아쉬운 포인트 1줄"}]}`;

  const [naverImg, naverBlogReviews, naverCafeReviews, trendBadge, coupangOffer] = await Promise.all([
    fetchNaverProductImage(rawQuery),
    fetchNaverRealReviews(rawQuery),
    fetchNaverCafeReviews(rawQuery),
    fetchNaverSearchTrend(rawQuery),
    fetchCoupangLiveOffer(rawQuery),
  ]);
  const naverReviews = [...naverCafeReviews, ...naverBlogReviews.slice(0, 2)];

  let parsed: Record<string, any> = {};
  let lastError: unknown = null;

  for (const modelName of FAST_FREE_MODELS) {
    try {
      const res = await withTimeout(
        ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            temperature: 0.3,
            maxOutputTokens: 2048,
          },
        }),
        6500,
        modelName
      );
      const rawText = (res.text || "").trim();
      if (!rawText) continue;
      const candidate = safeParseJson(rawText);
      if (candidate.oneLineVerdict || candidate.pros || candidate.regrets) {
        parsed = candidate;
        break;
      }
    } catch (err) {
      lastError = err;
      continue;
    }
  }

  if (!parsed.oneLineVerdict && !parsed.pros && !parsed.regrets) {
    throw lastError || new Error("상품 분석을 불러오지 못했습니다.");
  }

  const productName = sanitizeQuery(parsed.productName || rawQuery, 70);
  const enc = encodeURIComponent(productName);

  const stores: StoreItem[] = [
    {
      name: "네이버 쇼핑",
      basePrice: 0,
      supportsNaver: true,
      supportsCard: true,
      supportsPayback: true,
      note: "1개·묶음 구성별 실시간 최저가 및 멤버십 적립 확인",
      url: `https://search.shopping.naver.com/search/all?query=${enc}`,
    },
    {
      name: "쿠팡",
      basePrice: coupangOffer?.price || 0,
      supportsNaver: false,
      supportsCard: true,
      supportsPayback: true,
      note: coupangOffer
        ? `실시간 조회 기준 · ${coupangOffer.title.slice(0, 34)}`
        : "로켓배송 실시간 최저가 및 카드 즉시할인 확인",
      url: coupangOffer?.url || `https://www.coupang.com/np/search?q=${enc}`,
    },
    {
      name: "다나와 가격비교",
      basePrice: 0,
      supportsNaver: false,
      supportsCard: true,
      supportsPayback: false,
      note: "배송비 포함 전체 쇼핑몰 최저가·옵션별 비교",
      url: `https://search.danawa.com/dsearch.php?k1=${enc}`,
    },
  ];

  const rawRegrets = Array.isArray(parsed.regrets) ? parsed.regrets : [];
  const regrets = rawRegrets
    .map((r: any) => ({
      level: (r?.level === "높음" ? "높음" : "주의") as "높음" | "주의",
      title: sanitizeQuery(r?.title, 40) || "구매 전 확인 포인트",
      detail: sanitizeQuery(r?.detail, 120) || "사용 환경에 맞는지 확인해 주세요.",
      tip: sanitizeQuery(r?.tip, 80),
    }))
    .slice(0, 4);

  const rawYoutube =
    Array.isArray(parsed.youtube) && parsed.youtube.length > 0
      ? parsed.youtube
      : [
          {
            title: `${productName} 실사용 장단점 후기`,
            channel: "YouTube",
            summary: "실사용 영상으로 크기와 마감을 확인해 보세요.",
          },
        ];

  const fallbackReviews: ReviewItem[] = (
    Array.isArray(parsed.reviews) && parsed.reviews.length > 0
      ? parsed.reviews
      : [{ sourceLabel: "실구매 후기", sentiment: "장단점", summary: "실구매자 후기를 직접 비교해 보세요." }]
  )
    .slice(0, 3)
    .map((r: any) => ({
      sourceType: "naver" as const,
      sourceLabel: sanitizeQuery(r?.sourceLabel, 30) || "실구매 후기",
      sentiment: r?.sentiment === "장점" ? "장점" : r?.sentiment === "주의" ? "주의" : "장단점",
      summary: sanitizeQuery(r?.summary, 130),
      url: `https://search.naver.com/search.naver?query=${encodeURIComponent(
        productName + " 내돈내산 후기 장단점"
      )}`,
    }));

  const report: BeforeReport = {
    queryKey,
    persona,
    personaLabel: guide.label,
    oneLineVerdict:
      sanitizeQuery(parsed.oneLineVerdict, 90) ||
      "장점과 단점을 먼저 확인하고 결정하시면 후회가 확 줄어듭니다.",
    cached: false,
    category: sanitizeQuery(parsed.category, 30) || "생활/쇼핑",
    brand: sanitizeQuery(parsed.brand, 30),
    productName,
    price: coupangOffer?.price || 0,
    imageUrl: coupangOffer?.imageUrl || naverImg || "",
    officialUrl: `https://search.shopping.naver.com/search/all?query=${enc}`,
    baseScore: Number(parsed.baseScore) || 85,
    scores: {
      ingredients: Math.min(99, Math.max(50, Number(parsed.scores?.ingredients) || 88)),
      satisfaction: Math.min(99, Math.max(50, Number(parsed.scores?.satisfaction) || 86)),
      convenience: Math.min(99, Math.max(50, Number(parsed.scores?.convenience) || 84)),
    },
    ingredientNote: sanitizeQuery(parsed.ingredientNote, 110) || "핵심 성분 구성과 실구매자 후기를 종합해 정리했습니다.",
    trendBadge: trendBadge || "",
    conditions: [],
    pros: toStringArray(parsed.pros, ["실사용 만족도가 꾸준히 높은 편입니다."]).slice(0, 4),
    regrets:
      regrets.length > 0
        ? regrets
        : [
            {
              level: "주의",
              title: "구매 전 사이즈·스펙 확인",
              detail: "내 사용 환경과 맞는지 체크해 주세요.",
              tip: "상세페이지 치수 확인",
            },
          ],
    alternatives: [],
    youtube: rawYoutube.slice(0, 3).map((y: any) => ({
      title: sanitizeQuery(y?.title, 70) || `${productName} 실사용 후기`,
      channel: sanitizeQuery(y?.channel, 30) || "YouTube",
      thumbnail: "",
      summary: sanitizeQuery(y?.summary, 120),
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(
        productName + " 실사용 후기 장단점"
      )}`,
    })),
    reviews: naverReviews.length > 0 ? naverReviews : fallbackReviews,
    stores,
    analyzedAt: new Date().toISOString(),
  };

  await saveCachedReport(report);
  return report;
}

export async function POST(req: Request) {
  try {
    if (!checkRateLimit(req)) {
      return NextResponse.json(
        { error: "요청이 너무 빠릅니다. 잠시 후 다시 시도해 주세요." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const rawQuery = sanitizeQuery(body?.query, 80);
    const personaRaw = String(body?.persona || "save") as PersonaId;
    const persona: PersonaId = MOOD_GUIDES[personaRaw] ? personaRaw : "save";
    const healthProfile: string[] = Array.isArray(body?.healthProfile) ? body.healthProfile.map((x: unknown) => sanitizeQuery(x, 25)).filter(Boolean).slice(0, 6) : [];

    if (!rawQuery) {
      return NextResponse.json({ error: "상품명 또는 품목을 입력해 주세요." }, { status: 400 });
    }

    const queryKey = `${normalizeQueryKey(rawQuery)}::${persona}::${healthProfile.join(",")}::v30`;
    const cached = await getCachedReport(queryKey);
    if (cached) {
      return NextResponse.json(cached);
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) {
      return NextResponse.json(
        { error: "Vercel Environment Variables에 GEMINI_API_KEY를 먼저 입력해 주세요." },
        { status: 500 }
      );
    }

    let job = pendingAnalyze.get(queryKey);
    if (!job) {
      job = generateReport(geminiKey, queryKey, rawQuery, persona, healthProfile).finally(() => {
        pendingAnalyze.delete(queryKey);
      });
      pendingAnalyze.set(queryKey, job);
    }

    const report = await job;
    return NextResponse.json(report);
  } catch (err) {
    return NextResponse.json({ error: friendlyErrorMessage(err) }, { status: 500 });
  }
}
