export function sanitizeQuery(raw: unknown, maxLen = 80): string {
  return String(raw ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[<>"{}`]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(req: Request, maxPerMin = 18): boolean {
  const fwd = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "anon";
  const ip = fwd.split(",")[0].trim();
  const now = Date.now();
  const entry = rateBuckets.get(ip);
  if (!entry || entry.resetAt <= now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= maxPerMin) return false;
  entry.count += 1;
  return true;
}

export function withTimeout<T>(promise: Promise<T>, ms: number, label = "요청 시간 초과"): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`TIMEOUT:${label}`)), ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

export function safeParseJson(text: string): Record<string, any> {
  const cleaned = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();
  const match = cleaned.match(/\{[\s\S]*\}/);
  const target = match ? match[0] : cleaned;
  try {
    const parsed = JSON.parse(target);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    try {
      const repaired = target
        .replace(/,\s*([}\]])/g, "$1")
        .replace(/[\u0000-\u0019]+/g, " ");
      const parsed = JSON.parse(repaired);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }
}

export function toStringArray(val: unknown, fallback: string[]): string[] {
  if (Array.isArray(val)) {
    const clean = val.map((x) => String(x ?? "").trim()).filter(Boolean);
    return clean.length > 0 ? clean : fallback;
  }
  if (typeof val === "string" && val.trim()) {
    return [val.trim()];
  }
  return fallback;
}

export function friendlyErrorMessage(err: unknown): string {
  const msg = String((err as any)?.message || err || "");
  if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
    return "지금 사용자가 잠시 몰렸어요. 10초 뒤에 다시 눌러주세요.";
  }
  if (msg.includes("TIMEOUT")) {
    return "응답이 평소보다 조금 늦어졌어요. 한 번만 다시 시도해 주세요.";
  }
  if (msg.includes("GEMINI_API_KEY")) {
    return "서버 API 키 설정을 확인해 주세요.";
  }
  return "분석을 불러오는 중 잠시 문제가 생겼어요. 다시 시도해 주세요.";
}
