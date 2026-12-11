import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import type { PersonaId } from "@/lib/types";
import {
  checkRateLimit,
  friendlyErrorMessage,
  safeParseJson,
  sanitizeQuery,
  withTimeout,
} from "@/lib/guard";

export const maxDuration = 30;

const FAST_FREE_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-3.8-flash",
  "gemini-3.6-flash",
];

const MOOD_LABELS: Record<PersonaId, string> = {
  save: "내돈내산 아끼기 (가성비·체감가 위주)",
  gift: "선물이라 실패금지 (실물·장단점 꼼꼼체크)",
  best: "귀찮으니 1등만 (긴 말 말고 바로 추천)",
};


async function fetchNaverThumb(keyword: string): Promise<string> {
  const id = process.env.NAVER_CLIENT_ID;
  const secret = process.env.NAVER_CLIENT_SECRET;
  if (!id || !secret) return "";
  const headers = {
    "X-NCP-APIGW-API-KEY-ID": id,
    "X-NCP-APIGW-API-KEY": secret,
    "X-Naver-Client-Id": id,
    "X-Naver-Client-Secret": secret,
  };
  const endpoints = [
    `https://naverapihub.apigw.ntruss.com/search/v1/image?query=${encodeURIComponent(keyword)}&display=1&sort=sim&format=json`,
    `https://openapi.naver.com/v1/search/image?query=${encodeURIComponent(keyword)}&display=1&sort=sim`,
  ];
  for (const url of endpoints) {
    try {
      const res = await withTimeout(fetch(url, { headers }), 2200, "rec-img");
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

const recCache = new Map<string, { data: any; expiresAt: number }>();
const pendingRec = new Map<string, Promise<any>>();

async function generateRecommendations(
  geminiKey: string,
  category: string,
  persona: PersonaId,
  answerText: string,
  excludeNames: string[]
) {
  const ai = new GoogleGenAI({ apiKey: geminiKey });
  const excludeClause =
    excludeNames.length > 0
      ? `\n이미 보여준 아래 모델은 절대 중복 추천하지 말고 다른 유명 정품 3개를 고르세요: ${excludeNames.join(", ")}`
      : "";

  const prompt = `알린(ALIN) 전담 영양 컨설턴트. 사용자를 정중하게 높여주는 깔끔한 해요체(과장·광고체 금지).
한국에서 실제로 많이 팔리는 유명 정품 베스트셀러 중에서만 정확히 3개 모델을 추천하세요(가짜·단종 모델 금지). 예산 범위가 숫자로 주어지면 반드시 그 가격대 안의 실제 모델만 고르세요.
품목: "${category}"
기준: ${MOOD_LABELS[persona] || MOOD_LABELS.save}
선택 조건: ${answerText || "기본 인기 기준"}${excludeClause}

순수 JSON만 출력:
{"summary":"조건 반영 한줄 코멘트(35자 이내)","items":[{"name":"실제 브랜드+모델명","brand":"브랜드","score":92,"tag":"핵심 강점 1단어","reason":"확실한 장점 1줄","caution":"살 때 알면 좋은 단점 1줄"}]}`;

  let lastError: unknown = null;
  const excludeLower = new Set(excludeNames.map((n) => n.toLowerCase()));

  for (const modelName of FAST_FREE_MODELS) {
    try {
      const res = await withTimeout(
        ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            temperature: excludeNames.length > 0 ? 0.5 : 0.35,
            maxOutputTokens: 1600,
          },
        }),
        6000,
        modelName
      );
      const rawText = (res.text || "").trim();
      if (!rawText) continue;

      const parsed = safeParseJson(rawText);
      const rawItems = Array.isArray(parsed.items) ? parsed.items : [];
      const items = rawItems
        .map((it: any) => ({
          name: sanitizeQuery(it?.name, 60),
          brand: sanitizeQuery(it?.brand, 30),
          price: "",
          score: Number(it?.score) || 88,
          tag: sanitizeQuery(it?.tag || "추천", 15),
          reason: sanitizeQuery(it?.reason || "실사용 만족도가 높은 모델이에요.", 90),
          caution: sanitizeQuery(it?.caution || "구매 전 상세 스펙을 확인해 주세요.", 90),
        }))
        .filter((it: any) => Boolean(it.name) && !excludeLower.has(it.name.toLowerCase()))
        .slice(0, 3);

      if (items.length === 0) continue;

      const thumbs = await Promise.all(items.map((it: any) => fetchNaverThumb(it.name)));
      const enriched = items.map((it: any, idx: number) => ({ ...it, imageUrl: thumbs[idx] || "" }));
      return {
        category,
        summary: sanitizeQuery(parsed.summary, 60) || `${category} 조건에 맞춰 딱 3개로 추렸습니다.`,
        items: enriched,
      };
    } catch (err: any) {
      lastError = err;
      continue;
    }
  }

  throw lastError || new Error("추천 모델을 불러오지 못했습니다.");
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
    const category = sanitizeQuery(body?.category, 60);
    const personaRaw = String(body?.persona || "save") as PersonaId;
    const persona: PersonaId = MOOD_LABELS[personaRaw] ? personaRaw : "save";
    const answers: { axis: string; answer: string }[] = Array.isArray(body?.answers)
      ? body.answers.slice(0, 10)
      : [];
    const healthProfile: string[] = Array.isArray(body?.healthProfile) ? body.healthProfile.map((x: unknown) => sanitizeQuery(x, 25)).filter(Boolean).slice(0, 6) : [];
    const excludeNames: string[] = Array.isArray(body?.excludeNames)
      ? body.excludeNames.map((n: unknown) => sanitizeQuery(n, 60)).filter(Boolean).slice(0, 15)
      : [];

    if (!category) {
      return NextResponse.json({ error: "품목을 입력해 주세요." }, { status: 400 });
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY가 설정되지 않았습니다." }, { status: 500 });
    }

    const profilePrefix = healthProfile.length > 0 ? `내 체질(${healthProfile.join(", ")}) / ` : "";
    const answerText = profilePrefix + answers
      .map((a) => `${sanitizeQuery(a?.axis, 20)}: ${sanitizeQuery(a?.answer, 30)}`)
      .join(" / ");
    const cacheKey = `${category.toLowerCase()}::${persona}::${answerText}::ex=${excludeNames.join("|").toLowerCase()}`;

    const cached = recCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return NextResponse.json(cached.data);
    }

    let job = pendingRec.get(cacheKey);
    if (!job) {
      job = generateRecommendations(geminiKey, category, persona, answerText, excludeNames)
        .then((data) => {
          recCache.set(cacheKey, { data, expiresAt: Date.now() + 1000 * 60 * 60 * 24 });
          return data;
        })
        .finally(() => {
          pendingRec.delete(cacheKey);
        });
      pendingRec.set(cacheKey, job);
    }

    const result = await job;
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: friendlyErrorMessage(err) }, { status: 500 });
  }
}
