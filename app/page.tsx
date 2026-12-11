"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlarmClock,
  AlertTriangle,
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  ChevronRight,
  Dumbbell,
  Eye,
  Home,
  Leaf,
  MessageCircle,
  Pill,
  Scale,
  Search,
  Sparkles,
  Zap,
} from "lucide-react";
import {
  AiPill,
  CompleteBadge,
  FactBadge,
  HeroClipboard,
  KakaoShareRow,
  RoutineRow,
  SectionTitle,
  WarningCard,
} from "@/components/AlinUi";
import {
  AnswerObj,
  CATS,
  CatKey,
  COMMON_QUESTIONS,
  computeReport,
  FoodType,
  HealthItem,
  TOTAL_CATALOG_COUNT,
} from "@/lib/healthCatalog";
import {
  buildDailySchedule,
  DIET_ITEMS as DIET_ROUTINE_ITEMS,
  DIET_SLOTS,
  DietSlotKey,
  formatRoutineKakaoReport,
  getTimeSlotMeta,
  inferDietSlotFromItem,
  inferTimeSlotFromTiming,
  inferWorkoutSlotFromItem,
  PRESCRIPTION_DRUGS,
  RoutineTab,
  SCHEDULE_INGREDIENTS,
  TIME_SLOTS,
  TimeSlotKey,
  WORKOUT_ITEMS,
  WORKOUT_SLOTS,
  WorkoutSlotKey,
} from "@/lib/scheduleData";

type Screen =
  | "home"
  | "consult"
  | "survey"
  | "analyzing"
  | "result"
  | "detail"
  | "compare"
  | "schedule";

interface CabinetEntry {
  cat: CatKey;
  id: string;
}

const STORAGE_KEY = "before_health_state_v35";
const SCHEDULE_GUIDE_HIDE_KEY = "before_schedule_guide_hide_date";
const COUPANG_TAG = "AF2515825";

// Curated featured top-selling picks per category for Hwahae-style Home feed
const FEATURED_IDS: Record<CatKey, string[]> = {
  health: ["h2", "h12", "h6", "h9", "h16", "h31", "h1", "h25", "h46", "h14"],
  vitamin: ["v2", "v1", "v14", "v18", "v28", "v32", "v4", "v10", "v3", "v40"],
  protein: ["p1", "p11", "p47", "p25", "p28", "p44", "p48", "p20", "p2", "p34"],
  diet: ["d1", "d8", "d20", "d11", "d17", "d26", "d29", "d41", "d2", "d47"],
};

const HERO_BANNERS: {
  id: string;
  tag: string;
  title: string;
  sub: string;
  cta: string;
  cat: CatKey;
  itemId?: string;
  gradient: string;
}[] = [
  {
    id: "b1",
    tag: "건강기능식품 추천",
    title: "장·혈행·눈\n매일 챙기는 핵심 건기식",
    sub: "덴마크 유산균 · 초임계 rTG 오메가3",
    cta: "제품 스펙 보기 >",
    cat: "health",
    itemId: "h2",
    gradient: "from-sky-600 to-cyan-500",
  },
  {
    id: "b2",
    tag: "기초 비타민 · 미네랄",
    title: "아침 피로·실내 생활\n활성형 비타민 & 마그네슘",
    sub: "쏜리서치 투퍼데이 · 킬레이트 마그네슘",
    cta: "제품 스펙 보기 >",
    cat: "vitamin",
    itemId: "v2",
    gradient: "from-blue-600 to-sky-500",
  },
  {
    id: "b3",
    tag: "프로틴 · 스포츠",
    title: "유당 0% WPI부터\n간편 RTD·크레아틴까지",
    sub: "셀렉스 프로핏 · 더단백 · 나우푸드 크레아틴",
    cta: "제품 스펙 보기 >",
    cat: "protein",
    itemId: "p1",
    gradient: "from-slate-800 to-sky-700",
  },
  {
    id: "b4",
    tag: "다이어트 · 식단관리",
    title: "혈당·효소·포만감\n꾸준한 식단 관리 루틴",
    sub: "데니그리스 애사비 · 꼬박꼬밥 · 카무트 효소",
    cta: "제품 스펙 보기 >",
    cat: "diet",
    itemId: "d8",
    gradient: "from-teal-600 to-sky-500",
  },
];

// Client-side memory cache for Naver /api/thumb product photos
const clientThumbCache = new Map<string, string>();
const clientThumbInFlight = new Map<string, Promise<string>>();

async function fetchProductThumb(query: string): Promise<string> {
  if (clientThumbCache.has(query)) return clientThumbCache.get(query) || "";
  const existing = clientThumbInFlight.get(query);
  if (existing) return existing;

  const p = fetch(`/api/thumb?q=${encodeURIComponent(query)}`)
    .then((r) => (r.ok ? r.json() : { imageUrl: "" }))
    .then((d) => {
      const url = typeof d?.imageUrl === "string" ? d.imageUrl : "";
      clientThumbCache.set(query, url);
      clientThumbInFlight.delete(query);
      return url;
    })
    .catch(() => {
      clientThumbInFlight.delete(query);
      return "";
    });

  clientThumbInFlight.set(query, p);
  return p;
}

function ProductThumb({
  brand,
  name,
  icon,
  sizeClass = "h-14 w-14 rounded-2xl text-2xl",
}: {
  brand: string;
  name: string;
  icon: string;
  sizeClass?: string;
}) {
  const query = `${brand} ${name}`.trim();
  const [src, setSrc] = useState<string>(() => clientThumbCache.get(query) || "");
  const [failed, setFailed] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setFailed(false);
    if (clientThumbCache.has(query)) {
      setSrc(clientThumbCache.get(query) || "");
      return;
    }
    setSrc("");

    let cancelled = false;
    const el = boxRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      fetchProductThumb(query).then((u) => {
        if (!cancelled && u) setSrc(u);
      });
      return () => {
        cancelled = true;
      };
    }

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          obs.disconnect();
          fetchProductThumb(query).then((u) => {
            if (!cancelled && u) setSrc(u);
          });
        }
      },
      { rootMargin: "160px" }
    );
    obs.observe(el);

    return () => {
      cancelled = true;
      obs.disconnect();
    };
  }, [query]);

  return (
    <div
      ref={boxRef}
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-slate-100 bg-slate-50 ${sizeClass}`}
    >
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={`${brand} ${name}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full bg-white object-cover"
        />
      ) : (
        <span aria-hidden="true">{icon}</span>
      )}
    </div>
  );
}

function foodTypeBadgeClass(ft: FoodType) {
  if (ft === "건강기능식품") return "bg-sky-50 text-sky-700 border-sky-200";
  if (ft === "일반의약품") return "bg-indigo-50 text-indigo-700 border-indigo-200";
  if (ft === "관리용품") return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-slate-100 text-slate-600 border-slate-200";
}

type PillStyle = {
  shape: "capsule" | "softgel" | "drop" | "tablet";
  c1: string;
  c2: string;
  slotLabel: string;
};

const ING_PILL_STYLES: Record<string, PillStyle> = {
  probiotics: { shape: "capsule", c1: "#38bdf8", c2: "#e0f2fe", slotLabel: "아침 공복" },
  iron: { shape: "drop", c1: "#ef4444", c2: "#991b1b", slotLabel: "아침 공복" },
  collagen: { shape: "capsule", c1: "#f472b6", c2: "#fce7f3", slotLabel: "아침 공복" },
  multivitamin: { shape: "capsule", c1: "#fb923c", c2: "#fef3c7", slotLabel: "아침 식후" },
  vitb: { shape: "tablet", c1: "#facc15", c2: "#eab308", slotLabel: "아침 식후" },
  vitc: { shape: "drop", c1: "#fb923c", c2: "#ea580c", slotLabel: "아침 식후" },
  redginseng: { shape: "drop", c1: "#b45309", c2: "#78350f", slotLabel: "아침 식후" },
  folate: { shape: "tablet", c1: "#fde047", c2: "#ca8a04", slotLabel: "아침 식후" },
  omega3: { shape: "softgel", c1: "#fde047", c2: "#d97706", slotLabel: "점심 식후" },
  vitd: { shape: "drop", c1: "#fbbf24", c2: "#f59e0b", slotLabel: "점심 식후" },
  lutein: { shape: "softgel", c1: "#f97316", c2: "#c2410c", slotLabel: "점심 식후" },
  coq10: { shape: "softgel", c1: "#fb7185", c2: "#be123c", slotLabel: "점심 식후" },
  acv: { shape: "drop", c1: "#f43f5e", c2: "#be123c", slotLabel: "점심 식전" },
  catechin: { shape: "capsule", c1: "#22c55e", c2: "#dcfce7", slotLabel: "점심 식후" },
  milkthistle: { shape: "capsule", c1: "#4ade80", c2: "#15803d", slotLabel: "저녁 식후" },
  zinc: { shape: "tablet", c1: "#60a5fa", c2: "#2563eb", slotLabel: "저녁 식후" },
  calcium: { shape: "tablet", c1: "#e2e8f0", c2: "#94a3b8", slotLabel: "저녁 식후" },
  msm: { shape: "capsule", c1: "#38bdf8", c2: "#0369a1", slotLabel: "저녁 식후" },
  creatine: { shape: "capsule", c1: "#0ea5e9", c2: "#0c4a6e", slotLabel: "저녁·운동" },
  fiber: { shape: "capsule", c1: "#a3e635", c2: "#4d7c0f", slotLabel: "저녁 식후" },
  magnesium: { shape: "capsule", c1: "#a78bfa", c2: "#6d28d9", slotLabel: "취침 전" },
  theanine: { shape: "capsule", c1: "#818cf8", c2: "#e0e7ff", slotLabel: "취침 전" },
};

function PillGraphic({
  ingId,
  size = "md",
}: {
  ingId: string;
  size?: "sm" | "md";
}) {
  const st = ING_PILL_STYLES[ingId] || {
    shape: "capsule",
    c1: "#38bdf8",
    c2: "#e0f2fe",
    slotLabel: "식후",
  };
  const dim = size === "sm" ? 24 : 46;
  const uid = `${ingId}_${size}`;

  if (st.shape === "softgel") {
    return (
      <svg width={dim} height={dim} viewBox="0 0 48 48" className="drop-shadow-sm">
        <defs>
          <radialGradient id={`sg_${uid}`} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="35%" stopColor={st.c1} />
            <stop offset="100%" stopColor={st.c2} />
          </radialGradient>
        </defs>
        <ellipse
          cx="24"
          cy="24"
          rx="18"
          ry="11"
          transform="rotate(-32 24 24)"
          fill={`url(#sg_${uid})`}
        />
        <ellipse
          cx="19"
          cy="18"
          rx="6"
          ry="2.5"
          transform="rotate(-32 19 18)"
          fill="rgba(255,255,255,0.65)"
        />
      </svg>
    );
  }

  if (st.shape === "drop") {
    return (
      <svg width={dim} height={dim} viewBox="0 0 48 48" className="drop-shadow-sm">
        <defs>
          <radialGradient id={`dr_${uid}`} cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
            <stop offset="35%" stopColor={st.c1} />
            <stop offset="100%" stopColor={st.c2} />
          </radialGradient>
        </defs>
        <path
          d="M24 6 C24 6 38 22 38 31 C38 38.7 31.7 44 24 44 C16.3 44 10 38.7 10 31 C10 22 24 6 24 6 Z"
          fill={`url(#dr_${uid})`}
        />
        <ellipse
          cx="19"
          cy="28"
          rx="3"
          ry="6"
          transform="rotate(-15 19 28)"
          fill="rgba(255,255,255,0.55)"
        />
      </svg>
    );
  }

  if (st.shape === "tablet") {
    return (
      <svg width={dim} height={dim} viewBox="0 0 48 48" className="drop-shadow-sm">
        <defs>
          <radialGradient id={`tb_${uid}`} cx="32%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="40%" stopColor={st.c1} />
            <stop offset="100%" stopColor={st.c2} />
          </radialGradient>
        </defs>
        <circle cx="24" cy="24" r="16" fill={`url(#tb_${uid})`} />
        <line
          x1="13"
          y1="24"
          x2="35"
          y2="24"
          stroke="rgba(255,255,255,0.55)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <ellipse cx="18" cy="16" rx="4.5" ry="2.5" transform="rotate(-25 18 16)" fill="rgba(255,255,255,0.6)" />
      </svg>
    );
  }

  // Default 2-tone glossy 3D capsule
  return (
    <svg width={dim} height={dim} viewBox="0 0 48 48" className="drop-shadow-sm">
      <defs>
        <linearGradient id={`cp1_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={st.c1} />
          <stop offset="100%" stopColor={st.c1} stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id={`cp2_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={st.c2} />
          <stop offset="100%" stopColor={st.c2} stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <g transform="rotate(-38 24 24)">
        <rect x="6" y="14" width="18" height="20" rx="10" fill={`url(#cp1_${uid})`} />
        <rect x="16" y="14" width="8" height="20" fill={`url(#cp1_${uid})`} />
        <rect x="24" y="14" width="18" height="20" rx="10" fill={`url(#cp2_${uid})`} />
        <rect x="24" y="14" width="8" height="20" fill={`url(#cp2_${uid})`} />
        <rect x="11" y="17" width="24" height="4" rx="2" fill="rgba(255,255,255,0.45)" />
      </g>
    </svg>
  );
}


interface LiveAiResult {
  summary?: string;
  pros?: string[];
  cons?: string[];
  verdict?: string;
}

export default function AlinHealthPage() {
  const [screen, setScreen] = useState<Screen>("home");
  const [homeTab, setHomeTab] = useState<"feed" | "ranking">("feed");
  const [homeFeedCat, setHomeFeedCat] = useState<CatKey>("health");
  const [homeFeedLimit, setHomeFeedLimit] = useState<number>(6);
  const [homeSearch, setHomeSearch] = useState<string>("");
  const [homeSearchOpen, setHomeSearchOpen] = useState<boolean>(false);

  const [detailReturnTo, setDetailReturnTo] = useState<Screen>("home");
  const [compareReturnTo, setCompareReturnTo] = useState<Screen>("home");
  const [scheduleReturnTo, setScheduleReturnTo] = useState<Screen>("home");

  const [cat, setCat] = useState<CatKey>("health");
  const [browseCat, setBrowseCat] = useState<CatKey>("health");
  const [subGroup, setSubGroup] = useState<string>("전체");
  const [search, setSearch] = useState<string>("");

  const [commonDone, setCommonDone] = useState<boolean>(false);
  const [surveyIncludesCommon, setSurveyIncludesCommon] = useState<boolean>(true);
  const [commonAnswers, setCommonAnswers] = useState<AnswerObj[]>([]);
  const [catAnswers, setCatAnswers] = useState<Partial<Record<CatKey, AnswerObj[]>>>({});
  const [completedCats, setCompletedCats] = useState<Record<CatKey, boolean>>({
    health: false,
    vitamin: false,
    protein: false,
    diet: false,
  });
  const [qIdx, setQIdx] = useState<number>(0);
  const [multiSelected, setMultiSelected] = useState<number[]>([]);
  const [activeNeededTab, setActiveNeededTab] = useState<string>("all");
  const [browseLimit, setBrowseLimit] = useState<number>(5);
  const [toast, setToast] = useState<string>("");

  const [detailCat, setDetailCat] = useState<CatKey>("health");
  const [detailId, setDetailId] = useState<string>("h2");

  const [compareCat, setCompareCat] = useState<CatKey>("health");
  const [compareIds, setCompareIds] = useState<Record<CatKey, string[]>>({
    health: [],
    vitamin: [],
    protein: [],
    diet: [],
  });

  // User's saved cabinet products + schedule ingredients/drugs
  const [myCabinet, setMyCabinet] = useState<CabinetEntry[]>([]);
  const [scheduleIngs, setScheduleIngs] = useState<string[]>([
    "probiotics",
    "vitb",
    "omega3",
    "magnesium",
  ]);
  const [scheduleDrugs, setScheduleDrugs] = useState<string[]>([]);
  const [routineTab, setRoutineTab] = useState<RoutineTab>("supplement");
  const [activeClockSlot, setActiveClockSlot] = useState<TimeSlotKey | "all">("all");
  const [activeWorkoutSlot, setActiveWorkoutSlot] = useState<WorkoutSlotKey | "all">("all");
  const [activeDietSlot, setActiveDietSlot] = useState<DietSlotKey | "all">("all");
  const [workoutSelected, setWorkoutSelected] = useState<string[]>(["w_arg", "w_bcaa", "w_wpi", "w_creatine"]);
  const [dietSelected, setDietSelected] = useState<string[]>(["dt_acv", "dt_shake", "dt_enzyme", "dt_xanthigen"]);
  const [showScheduleEditor, setShowScheduleEditor] = useState<boolean>(false);
  const [showDrugDrawer, setShowDrugDrawer] = useState<boolean>(false);
  const [shareToast, setShareToast] = useState<string>("");
  const [checkedTodayIds, setCheckedTodayIds] = useState<string[]>([]);
  const [showScheduleGuide, setShowScheduleGuide] = useState<boolean>(false);
  const [guideSlide, setGuideSlide] = useState<number>(0);
  const guideTouchX = useRef<number>(0);
  const [alarmEnabled, setAlarmEnabled] = useState<boolean>(false);
  const [alarmStatusMsg, setAlarmStatusMsg] = useState<string>("");
  const [alarmTimes, setAlarmTimes] = useState<Record<"morning" | "lunch" | "dinner" | "bedtime", string>>({
    morning: "08:30",
    lunch: "12:30",
    dinner: "19:30",
    bedtime: "22:30",
  });

  // Popups (진입 팝업은 제거 — 앱을 열면 바로 홈이 보입니다)
  const [timingPopupItem, setTimingPopupItem] = useState<{ cat: CatKey; item: HealthItem } | null>(
    null
  );

  const [aiLoading, setAiLoading] = useState(false);
  const [aiData, setAiData] = useState<LiveAiResult | null>(null);
  const [aiError, setAiError] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [showExitSheet, setShowExitSheet] = useState(false);

  const savedScrollY = useRef<number>(0);

  // 1. Load saved state from localStorage
  useEffect(() => {
    try {
      const raw =
        localStorage.getItem(STORAGE_KEY) || localStorage.getItem("before_health_profile_v31");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          Array.isArray(parsed?.commonAnswers) &&
          parsed.commonAnswers.length >= COMMON_QUESTIONS.length
        ) {
          setCommonAnswers(parsed.commonAnswers);
          setCommonDone(true);
        }
        if (parsed?.catAnswers && typeof parsed.catAnswers === "object") {
          setCatAnswers(parsed.catAnswers);
        }
        if (parsed?.completedCats && typeof parsed.completedCats === "object") {
          setCompletedCats({
            health: Boolean(parsed.completedCats.health),
            vitamin: Boolean(parsed.completedCats.vitamin),
            protein: Boolean(parsed.completedCats.protein),
            diet: Boolean(parsed.completedCats.diet),
          });
        }
        if (parsed?.compareIds && typeof parsed.compareIds === "object") {
          setCompareIds({
            health: Array.isArray(parsed.compareIds.health) ? parsed.compareIds.health : [],
            vitamin: Array.isArray(parsed.compareIds.vitamin) ? parsed.compareIds.vitamin : [],
            protein: Array.isArray(parsed.compareIds.protein) ? parsed.compareIds.protein : [],
            diet: Array.isArray(parsed.compareIds.diet) ? parsed.compareIds.diet : [],
          });
        }
        if (Array.isArray(parsed?.myCabinet)) {
          setMyCabinet(parsed.myCabinet);
        }
        if (Array.isArray(parsed?.scheduleIngs)) {
          setScheduleIngs(parsed.scheduleIngs);
        }
        if (Array.isArray(parsed?.scheduleDrugs)) {
          setScheduleDrugs(parsed.scheduleDrugs);
        }
        if (Array.isArray(parsed?.workoutSelected)) {
          setWorkoutSelected(parsed.workoutSelected);
        }
        if (Array.isArray(parsed?.dietSelected)) {
          setDietSelected(parsed.dietSelected);
        }
        if (typeof parsed?.alarmEnabled === "boolean") {
          setAlarmEnabled(parsed.alarmEnabled);
        }
        if (parsed?.alarmTimes && typeof parsed.alarmTimes === "object") {
          setAlarmTimes((prev) => ({ ...prev, ...parsed.alarmTimes }));
        }
      }
    } catch {}
    setHydrated(true);
  }, []);

  // 2. Auto-persist all state to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          commonAnswers,
          catAnswers,
          completedCats,
          compareIds,
          myCabinet,
          scheduleIngs,
          scheduleDrugs,
          workoutSelected,
          dietSelected,
          alarmEnabled,
          alarmTimes,
        })
      );
    } catch {}
  }, [
    hydrated,
    commonAnswers,
    catAnswers,
    completedCats,
    compareIds,
    myCabinet,
    scheduleIngs,
    scheduleDrugs,
    workoutSelected,
    dietSelected,
    alarmEnabled,
    alarmTimes,
  ]);

  // 3. Android hardware/gesture Back Button support + Option 2 Exit Confirmation Sheet
  const navRef = useRef({
    screen: "home" as Screen,
    qIdx: 0,
    showExitSheet: false,
    showScheduleGuide: false,
    hasTimingPopup: false,
    detailReturnTo: "home" as Screen,
    compareReturnTo: "home" as Screen,
    scheduleReturnTo: "home" as Screen,
  });
  useEffect(() => {
    navRef.current = {
      screen,
      qIdx,
      showExitSheet,
      showScheduleGuide,
      hasTimingPopup: Boolean(timingPopupItem),
      detailReturnTo,
      compareReturnTo,
      scheduleReturnTo,
    };
  }, [
    screen,
    qIdx,
    showExitSheet,
    showScheduleGuide,
    timingPopupItem,
    detailReturnTo,
    compareReturnTo,
    scheduleReturnTo,
  ]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.history.replaceState({ beforeGuard: "base" }, "");
    window.history.pushState({ beforeGuard: "active" }, "");

    const onPopState = () => {
      const cur = navRef.current;
      if (cur.showExitSheet) return;
      if (cur.showScheduleGuide) {
        setShowScheduleGuide(false);
        window.history.pushState({ beforeGuard: "active" }, "");
        return;
      }
      if (cur.hasTimingPopup) {
        setTimingPopupItem(null);
        window.history.pushState({ beforeGuard: "active" }, "");
        return;
      }
      if (cur.screen === "detail") {
        setScreen(cur.detailReturnTo);
        window.history.pushState({ beforeGuard: "active" }, "");
        requestAnimationFrame(() => {
          window.scrollTo({ top: savedScrollY.current, behavior: "instant" as ScrollBehavior });
        });
        return;
      }
      if (cur.screen === "compare") {
        setScreen(cur.compareReturnTo);
        window.history.pushState({ beforeGuard: "active" }, "");
        return;
      }
      if (cur.screen === "schedule") {
        setScreen(cur.scheduleReturnTo);
        window.history.pushState({ beforeGuard: "active" }, "");
        return;
      }
      if (cur.screen === "result") {
        setScreen("consult");
        window.history.pushState({ beforeGuard: "active" }, "");
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
        return;
      }
      if (cur.screen === "consult") {
        setScreen("home");
        window.history.pushState({ beforeGuard: "active" }, "");
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
        return;
      }
      if (cur.screen === "survey") {
        setToast("");
        setMultiSelected([]);
        if (cur.qIdx > 0) setQIdx(cur.qIdx - 1);
        else setScreen("consult");
        window.history.pushState({ beforeGuard: "active" }, "");
        return;
      }
      // On Home -> show Option 2 Exit Confirmation Bottom Sheet
      setShowExitSheet(true);
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const goBack = () => {
    setToast("");
    setMultiSelected([]);
    if (screen === "detail") {
      setScreen(detailReturnTo);
      requestAnimationFrame(() => {
        window.scrollTo({ top: savedScrollY.current, behavior: "instant" as ScrollBehavior });
      });
    } else if (screen === "compare") {
      setScreen(compareReturnTo);
    } else if (screen === "schedule") {
      setScreen(scheduleReturnTo);
    } else if (screen === "result") {
      setScreen("consult");
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    } else if (screen === "survey") {
      if (qIdx > 0) setQIdx(qIdx - 1);
      else setScreen("consult");
    } else {
      setScreen("home");
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  };

  const openScheduleScreen = (from: Screen, targetTab?: RoutineTab) => {
    if (from === "home" || from === "result") {
      savedScrollY.current = window.scrollY;
    }
    setScheduleReturnTo(from);
    setActiveClockSlot("all");
    setActiveWorkoutSlot("all");
    setActiveDietSlot("all");
    if (targetTab) {
      setRoutineTab(targetTab);
    }
    setScreen("schedule");
    try {
      const today = new Date().toISOString().slice(0, 10);
      if (localStorage.getItem(SCHEDULE_GUIDE_HIDE_KEY) !== today) {
        setGuideSlide(0);
        setShowScheduleGuide(true);
      }
    } catch {
      setGuideSlide(0);
      setShowScheduleGuide(true);
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const dismissScheduleGuideToday = () => {
    try {
      localStorage.setItem(SCHEDULE_GUIDE_HIDE_KEY, new Date().toISOString().slice(0, 10));
    } catch {}
    setShowScheduleGuide(false);
  };

  const handleEnableNotifications = async () => {
    if (typeof window === "undefined") return;
    if (!("Notification" in window)) {
      setAlarmEnabled(true);
      setAlarmStatusMsg("✓ 복용 알림 시간이 저장됐어요! (현재 브라우저는 푸시 알림을 지원하지 않아 화면 알림으로 안내해 드려요)");
      return;
    }
    try {
      let perm = Notification.permission;
      if (perm === "default") {
        perm = await Notification.requestPermission();
      }
      if (perm === "granted") {
        setAlarmEnabled(true);
        setAlarmStatusMsg("✓ 복용 알림이 켜졌어요! 설정한 시간에 맞춰 복용 팝업으로 알려드릴게요.");
        try {
          new Notification("알린 복용 알림 설정 완료 ⏰", {
            body: `아침 ${alarmTimes.morning} · 점심 ${alarmTimes.lunch} · 저녁 ${alarmTimes.dinner} · 취침 ${alarmTimes.bedtime}에 챙겨드릴게요.`,
            icon: "/icons/icon-192.png",
          });
        } catch {}
      } else {
        setAlarmEnabled(false);
        setAlarmStatusMsg("브라우저 알림 권한이 차단돼 있어요. 휴대폰 설정 > 알림에서 알린 알림을 허용해 주세요.");
      }
    } catch {
      setAlarmEnabled(true);
      setAlarmStatusMsg("✓ 복용 알림 시간이 저장됐어요!");
    }
  };

  const toggleCabinetItem = (targetCat: CatKey, item: HealthItem, showPopup = true) => {
    const exists = myCabinet.some((c) => c.cat === targetCat && c.id === item.id);
    if (exists) {
      setMyCabinet((prev) => prev.filter((c) => !(c.cat === targetCat && c.id === item.id)));
      return;
    }
    setMyCabinet((prev) => [...prev, { cat: targetCat, id: item.id }]);
    if (showPopup) {
      setTimingPopupItem({ cat: targetCat, item });
    }
  };

  const isInCabinet = (targetCat: CatKey, id: string) =>
    myCabinet.some((c) => c.cat === targetCat && c.id === id);

  const resetProfile = () => {
    setCommonDone(false);
    setCommonAnswers([]);
    setCatAnswers({});
    setCompletedCats({ health: false, vitamin: false, protein: false, diet: false });
    setCompareIds({ health: [], vitamin: [], protein: [], diet: [] });
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem("before_health_profile_v31");
    } catch {}
  };

  const activeQuestions = useMemo(() => {
    return surveyIncludesCommon
      ? [...COMMON_QUESTIONS, ...CATS[cat].questions]
      : CATS[cat].questions;
  }, [cat, surveyIncludesCommon]);

  const openSavedResult = (targetCat: CatKey) => {
    setCat(targetCat);
    setBrowseCat(targetCat);
    setSubGroup("전체");
    setSearch("");
    setBrowseLimit(5);
    setActiveNeededTab("all");
    setScreen("result");
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const startCategorySurvey = (targetCat: CatKey, forceRetake = false) => {
    if (!forceRetake && completedCats[targetCat] && (catAnswers[targetCat]?.length || 0) > 0) {
      openSavedResult(targetCat);
      return;
    }
    setCat(targetCat);
    setBrowseCat(targetCat);
    setSubGroup("전체");
    setSearch("");
    setSurveyIncludesCommon(!commonDone);
    setQIdx(0);
    setMultiSelected([]);
    setActiveNeededTab("all");
    setToast("");
    setCatAnswers((prev) => ({ ...prev, [targetCat]: [] }));
    setScreen("survey");
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const finishSurvey = (
    targetCat: CatKey,
    finalCommon: AnswerObj[],
    finalCatAns: AnswerObj[]
  ) => {
    if (finalCommon.length >= COMMON_QUESTIONS.length) {
      setCommonDone(true);
    }
    setCatAnswers((prev) => ({ ...prev, [targetCat]: finalCatAns }));
    setCompletedCats((prev) => ({ ...prev, [targetCat]: true }));
    setScreen("analyzing");
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    setTimeout(() => {
      setScreen("result");
    }, 550);
  };

  const commitAnswer = (ansObj: AnswerObj, feedbackMsg = "") => {
    let nextCommon = commonAnswers;
    let nextCatAns = [...(catAnswers[cat] || [])];

    if (surveyIncludesCommon && qIdx < COMMON_QUESTIONS.length) {
      nextCommon = [...commonAnswers];
      nextCommon[qIdx] = ansObj;
      setCommonAnswers(nextCommon);
    } else {
      const cIdx = surveyIncludesCommon ? qIdx - COMMON_QUESTIONS.length : qIdx;
      nextCatAns[cIdx] = ansObj;
      setCatAnswers((prev) => ({ ...prev, [cat]: nextCatAns }));
    }

    setMultiSelected([]);
    setToast(feedbackMsg);
    if (qIdx + 1 < activeQuestions.length) {
      setQIdx(qIdx + 1);
    } else {
      setActiveNeededTab("all");
      finishSurvey(cat, nextCommon, nextCatAns);
    }
  };

  const handlePickOption = (optIdx: number) => {
    const qObj = activeQuestions[qIdx];
    if (qObj.multi) {
      const maxSel = qObj.maxSelect || 3;
      setMultiSelected((prev) => {
        if (prev.includes(optIdx)) return prev.filter((x) => x !== optIdx);
        if (prev.length >= maxSel) return prev;
        return [...prev, optIdx];
      });
      return;
    }
    const opt = qObj.options[optIdx];
    commitAnswer({ key: opt.key, short: opt.short }, opt.feedback || "");
  };

  const handleConfirmMulti = () => {
    const qObj = activeQuestions[qIdx];
    if (multiSelected.length === 0) return;
    const picked = multiSelected.map((i) => qObj.options[i]).filter(Boolean);
    const ansObj: AnswerObj = {
      key: picked[0].key,
      short: picked.map((p) => p.short).join("·"),
      keys: picked.map((p) => p.key),
      shorts: picked.map((p) => p.short),
    };
    commitAnswer(ansObj, `✓ ${picked.map((p) => p.label).join(", ")} 중심으로 추천을 구성할게요`);
  };

  const handleQuickPreview = () => {
    const filledCommon =
      commonAnswers.length >= COMMON_QUESTIONS.length
        ? commonAnswers
        : COMMON_QUESTIONS.map((q) => ({ key: q.options[0].key, short: q.options[0].short }));
    const filledCat =
      catAnswers[cat] && catAnswers[cat]!.length > 0
        ? catAnswers[cat]!
        : CATS[cat].questions.map((q) =>
            q.multi
              ? {
                  key: q.options[0].key,
                  short: q.options
                    .slice(0, 3)
                    .map((o) => o.short)
                    .join("·"),
                  keys: q.options.slice(0, 3).map((o) => o.key),
                  shorts: q.options.slice(0, 3).map((o) => o.short),
                }
              : { key: q.options[0].key, short: q.options[0].short }
          );
    setCommonAnswers(filledCommon);
    finishSurvey(cat, filledCommon, filledCat);
  };

  const toggleCompare = (targetCat: CatKey, id: string) => {
    setCompareCat(targetCat);
    setCompareIds((prev) => {
      const cur = prev[targetCat] || [];
      if (cur.includes(id)) {
        return { ...prev, [targetCat]: cur.filter((x) => x !== id) };
      }
      if (cur.length >= 3) return prev;
      return { ...prev, [targetCat]: [...cur, id] };
    });
  };

  const openDetail = (targetCat: CatKey, id: string) => {
    savedScrollY.current = window.scrollY;
    setDetailReturnTo(screen === "detail" ? detailReturnTo : screen);
    setDetailCat(targetCat);
    setDetailId(id);
    setAiData(null);
    setAiError("");
    setScreen("detail");
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const openCompareScreen = (targetCat: CatKey) => {
    savedScrollY.current = window.scrollY;
    setCompareReturnTo(screen === "compare" ? compareReturnTo : screen);
    setCompareCat(targetCat);
    setScreen("compare");
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const runLiveAiAnalysis = async (item: HealthItem) => {
    setAiLoading(true);
    setAiError("");
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: `${item.brand} ${item.name}` }),
      });
      if (!res.ok) throw new Error("분석 요청에 실패했습니다.");
      const data = await res.json();
      setAiData({
        summary: data?.oneLineVerdict || data?.summary || "",
        pros: Array.isArray(data?.pros) ? data.pros.slice(0, 3) : [],
        cons: Array.isArray(data?.cons) ? data.cons.slice(0, 3) : [],
        verdict: data?.whoShouldBuy || "",
      });
    } catch {
      setAiError("지금은 AI 심층 분석 서버 응답이 지연되고 있어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setAiLoading(false);
    }
  };

  const toggleScheduleIng = (id: string) => {
    setScheduleIngs((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleScheduleDrug = (id: string) => {
    setScheduleDrugs((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // Combine user's cabinet items + ingredient/drug schedule into unified 5-slot clock
  const combinedClock = useMemo(() => {
    const base = buildDailySchedule(scheduleIngs, scheduleDrugs);
    const mergedSlots: Record<
      TimeSlotKey,
      {
        id: string;
        name: string;
        emoji: string;
        tip: string;
        caution?: string;
        isDrug?: boolean;
        isCabinet?: boolean;
        cat?: CatKey;
        itemId?: string;
        shiftedNote?: string;
      }[]
    > = {
      wake: [...base.slots.wake],
      morning: [...base.slots.morning],
      lunch: [...base.slots.lunch],
      dinner: [...base.slots.dinner],
      bedtime: [...base.slots.bedtime],
    };

    myCabinet.forEach((entry) => {
      if (entry.cat === "protein" || entry.cat === "diet") return;
      const found = CATS[entry.cat]?.items.find((x) => x.id === entry.id);
      if (!found) return;
      const slotKey = inferTimeSlotFromTiming(found.timing);
      mergedSlots[slotKey].unshift({
        id: `cab_${entry.cat}_${entry.id}`,
        name: `${found.brand} ${found.name}`,
        emoji: found.icon,
        tip: found.timing,
        caution: found.cautionPair,
        isCabinet: true,
        cat: entry.cat,
        itemId: entry.id,
      });
    });

    return { slots: mergedSlots, warnings: base.warnings };
  }, [scheduleIngs, scheduleDrugs, myCabinet]);

  const combinedWorkout = useMemo(() => {
    const slots: Record<
      WorkoutSlotKey,
      { id: string; name: string; emoji: string; tip: string; caution?: string; isCabinet?: boolean; cat?: CatKey; itemId?: string }[]
    > = { pre: [], intra: [], post: [], night: [] };

    myCabinet.forEach((entry) => {
      if (entry.cat !== "protein") return;
      const found = CATS.protein.items.find((x) => x.id === entry.id);
      if (!found) return;
      const sk = inferWorkoutSlotFromItem(found.timing, found.subGroup);
      slots[sk].push({
        id: `cab_p_${found.id}`,
        name: `${found.brand} ${found.name}`,
        emoji: found.icon,
        tip: found.timing,
        caution: found.cautionPair,
        isCabinet: true,
        cat: "protein",
        itemId: found.id,
      });
    });

    WORKOUT_ITEMS.forEach((it) => {
      if (!workoutSelected.includes(it.id)) return;
      slots[it.slot].push({
        id: it.id,
        name: it.name,
        emoji: it.emoji,
        tip: it.tip,
        caution: it.caution,
      });
    });
    return slots;
  }, [myCabinet, workoutSelected]);

  const combinedDiet = useMemo(() => {
    const slots: Record<
      DietSlotKey,
      { id: string; name: string; emoji: string; tip: string; caution?: string; isCabinet?: boolean; cat?: CatKey; itemId?: string }[]
    > = { before_meal: [], meal_replace: [], after_meal: [], night_diet: [] };

    myCabinet.forEach((entry) => {
      if (entry.cat !== "diet") return;
      const found = CATS.diet.items.find((x) => x.id === entry.id);
      if (!found) return;
      const sk = inferDietSlotFromItem(found.timing, found.subGroup);
      slots[sk].push({
        id: `cab_d_${found.id}`,
        name: `${found.brand} ${found.name}`,
        emoji: found.icon,
        tip: found.timing,
        caution: found.cautionPair,
        isCabinet: true,
        cat: "diet",
        itemId: found.id,
      });
    });

    DIET_ROUTINE_ITEMS.forEach((it) => {
      if (!dietSelected.includes(it.id)) return;
      slots[it.slot].push({
        id: it.id,
        name: it.name,
        emoji: it.emoji,
        tip: it.tip,
        caution: it.caution,
      });
    });
    return slots;
  }, [myCabinet, dietSelected]);

  const handleShareKakaoReport = async () => {
    const text = formatRoutineKakaoReport(
      routineTab,
      combinedClock.slots,
      combinedClock.warnings,
      combinedWorkout,
      combinedDiet
    );
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({
          title: "알린 내 하루 영양제 복용 방법",
          text,
        });
        setShareToast("✓ 공유 창이 열렸어요! 카카오톡 '나와의 채팅'을 선택해 보내세요.");
        setTimeout(() => setShareToast(""), 3500);
        return;
      }
    } catch {
      // User cancelled share or unsupported -> fallback to clipboard
    }
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        setShareToast("✓ 복용 방법이 복사됐어요! 카카오톡 '나와의 채팅'에 붙여넣기 하세요.");
        setTimeout(() => setShareToast(""), 4000);
        return;
      }
    } catch {}
    setShareToast("복용 방법을 길게 눌러 복사하거나 스크린샷으로 저장해 보세요.");
    setTimeout(() => setShareToast(""), 3500);
  };

  const mainReport = useMemo(
    () => computeReport(cat, commonAnswers, catAnswers[cat] || []),
    [cat, commonAnswers, catAnswers]
  );

  const browseReport = useMemo(
    () => computeReport(browseCat, commonAnswers, catAnswers[browseCat] || []),
    [browseCat, commonAnswers, catAnswers]
  );

  const subGroups = useMemo(() => {
    return ["전체", ...CATS[browseCat].subGroups];
  }, [browseCat]);

  const filteredBrowse = useMemo(() => {
    const activeSub = subGroups.includes(subGroup) ? subGroup : "전체";
    const q = search.trim().toLowerCase();
    return browseReport.allItems.filter((it) => {
      const matchSub =
        activeSub === "전체" ||
        it.subGroup === activeSub ||
        Boolean(it.extraSubGroups && it.extraSubGroups.includes(activeSub));
      const matchQ =
        !q ||
        it.name.toLowerCase().includes(q) ||
        it.brand.toLowerCase().includes(q) ||
        it.badge.toLowerCase().includes(q) ||
        it.subGroup.toLowerCase().includes(q) ||
        (it.extraSubGroups || []).some((sg) => sg.toLowerCase().includes(q));
      return matchSub && matchQ;
    });
  }, [browseReport.allItems, subGroups, subGroup, search]);

  // Global search on Home screen
  const globalSearchResults = useMemo(() => {
    const q = homeSearch.trim().toLowerCase();
    if (!q) return [];
    const out: { cat: CatKey; item: HealthItem }[] = [];
    (["health", "vitamin", "protein", "diet"] as CatKey[]).forEach((k) => {
      CATS[k].items.forEach((it) => {
        if (
          it.name.toLowerCase().includes(q) ||
          it.brand.toLowerCase().includes(q) ||
          it.subGroup.toLowerCase().includes(q) ||
          it.badge.toLowerCase().includes(q) ||
          (it.extraSubGroups || []).some((sg) => sg.toLowerCase().includes(q))
        ) {
          out.push({ cat: k, item: it });
        }
      });
    });
    return out.slice(0, 30);
  }, [homeSearch]);

  // Curated Home feed products for selected category
  const homeFeedItems = useMemo(() => {
    const ids = FEATURED_IDS[homeFeedCat];
    const picked = ids
      .map((id) => CATS[homeFeedCat].items.find((x) => x.id === id))
      .filter((x): x is HealthItem => Boolean(x));
    const pickedSet = new Set(picked.map((x) => x.id));
    const rest = CATS[homeFeedCat].items.filter((x) => !pickedSet.has(x.id));
    return [...picked, ...rest];
  }, [homeFeedCat]);

  const totalCompareCount =
    (compareIds.health?.length || 0) +
    (compareIds.vitamin?.length || 0) +
    (compareIds.protein?.length || 0) +
    (compareIds.diet?.length || 0);

  const activeFloatingCmpCat: CatKey =
    (compareIds[compareCat] || []).length > 0
      ? compareCat
      : (["health", "vitamin", "protein", "diet"] as CatKey[]).find(
          (k) => (compareIds[k] || []).length > 0
        ) || browseCat;

  const coupangUrl = (brand: string, name: string) =>
    `https://m.coupang.com/nm/search?q=${encodeURIComponent(`${brand} ${name}`)}&lptag=${COUPANG_TAG}`;

  const naverUrl = (brand: string, name: string) =>
    `https://msearch.shopping.naver.com/search/all?query=${encodeURIComponent(`${brand} ${name}`)}`;

  const hasAnySaved = commonDone || Object.values(completedCats).some(Boolean);
  const showBottomNav =
    screen === "home" ||
    screen === "consult" ||
    screen === "result" ||
    screen === "schedule" ||
    screen === "compare";

  const totalClockItems = TIME_SLOTS.reduce(
    (sum, s) => sum + (combinedClock.slots[s.key]?.length || 0),
    0
  );

  const doneClockCount = TIME_SLOTS.reduce(
    (sum, s) =>
      sum + combinedClock.slots[s.key].filter((e) => checkedTodayIds.includes(e.id)).length,
    0
  );

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-white text-[#111827]">
      {/* 1. HWAHAE-STYLE COMMERCE HOME */}
      {/* 1. ALIN HOME (Toss / Apple Health minimal) */}
      {screen === "home" && (
        <div className="flex flex-1 flex-col bg-[#F4F6F9] pb-28">
          {/* Sticky Wordmark Header */}
          <header className="sticky top-0 z-20 bg-[#F4F6F9]/95 px-5 pb-2 pt-4 backdrop-blur">
            <div className="flex items-center justify-between">
              <div className="flex items-end gap-2">
                <span className="text-[26px] font-black leading-none tracking-[0.14em] text-[#111827]">
                  ALIN
                </span>
                <span className="mb-[1px] rounded-full bg-white px-2 py-[3px] text-[11px] font-extrabold text-[#0284C7] shadow-[0_1px_4px_rgba(15,23,42,0.06)]">
                  알린
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setHomeSearchOpen((v) => !v);
                    if (homeSearchOpen) setHomeSearch("");
                  }}
                  aria-label="제품 검색"
                  className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                    homeSearchOpen ? "bg-[#0284C7] text-white" : "bg-white text-[#374151]"
                  }`}
                >
                  <Search className="h-[18px] w-[18px]" strokeWidth={2.3} />
                </button>
                <button
                  type="button"
                  onClick={() => openScheduleScreen("home")}
                  aria-label="복용 알림"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#374151]"
                >
                  <Bell className="h-[18px] w-[18px]" strokeWidth={2.2} />
                </button>
                <button
                  type="button"
                  onClick={() => openScheduleScreen("home")}
                  aria-label="내 약통"
                  className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#374151]"
                >
                  <Pill className="h-[18px] w-[18px]" strokeWidth={2.2} />
                  {myCabinet.length > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#0284C7] px-1 text-[10px] font-black text-white">
                      {myCabinet.length}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Expandable Search */}
            {homeSearchOpen && (
              <div className="mt-3 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
                <Search className="h-[17px] w-[17px] shrink-0 text-[#9CA3AF]" strokeWidth={2.3} />
                <input
                  type="text"
                  value={homeSearch}
                  onChange={(e) => setHomeSearch(e.target.value)}
                  placeholder="유산균, 오메가3 검색"
                  className="w-full bg-transparent text-[14.5px] font-semibold text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none"
                />
                {homeSearch && (
                  <button
                    type="button"
                    onClick={() => setHomeSearch("")}
                    className="text-[13px] font-black text-[#9CA3AF]"
                    aria-label="검색어 지우기"
                  >
                    ✕
                  </button>
                )}
              </div>
            )}
          </header>

          {/* A. Search Results */}
          {homeSearch.trim() ? (
            <div className="px-5 pt-3">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[14px] font-black text-[#111827]">
                  검색 결과 {globalSearchResults.length}건
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setHomeSearch("");
                    setHomeSearchOpen(false);
                  }}
                  className="text-[12.5px] font-bold text-[#6B7280]"
                >
                  닫기
                </button>
              </div>

              {globalSearchResults.length === 0 ? (
                <div className="rounded-[24px] bg-white py-12 text-center text-[13.5px] font-bold text-[#9CA3AF] shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
                  일치하는 제품이 없어요.
                  <br />
                  다른 성분명으로 검색해 보세요.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {globalSearchResults.map(({ cat: k, item: it }) => {
                    const inCab = isInCabinet(k, it.id);
                    return (
                      <div
                        key={`${k}_${it.id}`}
                        className="rounded-[24px] border border-white bg-white p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.05)]"
                      >
                        <button
                          type="button"
                          onClick={() => openDetail(k, it.id)}
                          className="flex w-full items-center gap-3 text-left"
                        >
                          <ProductThumb
                            brand={it.brand}
                            name={it.name}
                            icon={it.icon}
                            sizeClass="h-16 w-16 rounded-2xl text-2xl bg-[#F7F9FC]"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="rounded-full bg-[#EEF6FF] px-2 py-0.5 text-[10.5px] font-extrabold text-[#0284C7]">
                                {it.subGroup}
                              </span>
                              <span className="truncate text-[11.5px] font-bold text-[#9CA3AF]">
                                {it.brand}
                              </span>
                            </div>
                            <div className="mt-1 truncate text-[14.5px] font-black text-[#111827]">
                              {it.name}
                            </div>
                            <div className="mt-0.5 truncate text-[12px] font-bold text-[#6B7280]">
                              {it.badge}
                            </div>
                          </div>
                        </button>
                        <div className="mt-2.5 flex gap-2">
                          <button
                            type="button"
                            onClick={() => toggleCabinetItem(k, it, true)}
                            className={`flex-1 rounded-xl py-2.5 text-[12.5px] font-black transition ${
                              inCab ? "bg-[#111827] text-white" : "bg-[#EEF6FF] text-[#0284C7]"
                            }`}
                          >
                            {inCab ? "✓ 약통 담김" : "약통 담기"}
                          </button>
                          <button
                            type="button"
                            onClick={() => openDetail(k, it.id)}
                            className="rounded-xl border border-[#E5E7EB] px-4 py-2.5 text-[12.5px] font-extrabold text-[#374151]"
                          >
                            상세
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : homeTab === "feed" ? (
            /* B. HOME FEED */
            <div className="px-5 pt-2">
              {/* Hero Card */}
              <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#EAF4FF] via-[#EFF7FF] to-[#F6FBFF] p-5 shadow-[0_8px_24px_rgba(2,132,199,0.08)]">
                <div className="relative z-10 max-w-[64%]">
                  <AiPill label="1분 AI 영양제 정리" />
                  <h1 className="mt-3 text-[24px] font-black leading-[1.32] tracking-tight text-[#111827]">
                    지금 먹는 영양제,
                    <br />
                    같이 먹어도 될까요?
                  </h1>
                  <p className="mt-2 text-[12px] font-semibold leading-relaxed text-[#4B5563]">
                    섭취 시간표와 병용 주의를
                    <br />
                    바로 확인하세요
                  </p>
                  <button
                    type="button"
                    onClick={() => openScheduleScreen("home")}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-2xl bg-[#0284C7] px-4 py-3 text-[13.5px] font-black text-white shadow-[0_8px_18px_rgba(2,132,199,0.28)] transition active:scale-[0.98]"
                  >
                    내 맞춤 시간표 만들기
                    <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
                  </button>
                </div>
                <div className="absolute -bottom-2 -right-2 opacity-95">
                  <HeroClipboard />
                </div>
              </section>

              {/* 4 Category Filter Chips */}
              <div className="mt-4 grid grid-cols-4 gap-2">
                {(
                  [
                    { key: "health" as CatKey, label: "건강기능식품", Icon: Zap },
                    { key: "vitamin" as CatKey, label: "기초 비타민", Icon: Eye },
                    { key: "protein" as CatKey, label: "프로틴", Icon: Dumbbell },
                    { key: "diet" as CatKey, label: "다이어트", Icon: Leaf },
                  ] as const
                ).map(({ key, label, Icon }) => {
                  const active = homeFeedCat === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setHomeFeedCat(key);
                        setHomeFeedLimit(4);
                      }}
                      className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border py-3 transition active:scale-[0.97] ${
                        active
                          ? "border-[#0284C7] bg-[#0284C7] shadow-[0_6px_16px_rgba(2,132,199,0.24)]"
                          : "border-white bg-white shadow-[0_2px_8px_rgba(15,23,42,0.04)]"
                      }`}
                    >
                      <Icon
                        className={`h-[18px] w-[18px] ${active ? "text-white" : "text-[#0284C7]"}`}
                        strokeWidth={2.3}
                      />
                      <span
                        className={`text-[10.5px] font-extrabold leading-none ${
                          active ? "text-white" : "text-[#374151]"
                        }`}
                      >
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Product Feed */}
              <div className="mt-6">
                <SectionTitle
                  title="오늘 많이 찾는 영양제 TOP"
                  actionLabel="더보기"
                  onAction={() => {
                    setBrowseCat(homeFeedCat);
                    setSubGroup("전체");
                    setBrowseLimit(5);
                    setHomeTab("ranking");
                    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
                  }}
                />

                <div className="mt-3 grid grid-cols-2 gap-3">
                  {homeFeedItems.slice(0, homeFeedLimit).map((it, idx) => {
                    const inCab = isInCabinet(homeFeedCat, it.id);
                    const inCmp = (compareIds[homeFeedCat] || []).includes(it.id);
                    return (
                      <div
                        key={it.id}
                        className="relative flex flex-col rounded-[24px] border border-white bg-white p-2.5 shadow-[0_4px_14px_rgba(15,23,42,0.05)]"
                      >
                        <button
                          type="button"
                          onClick={() => toggleCompare(homeFeedCat, it.id)}
                          aria-label="비교함 담기"
                          className={`absolute right-3.5 top-3.5 z-10 flex h-7 w-7 items-center justify-center rounded-full transition ${
                            inCmp
                              ? "bg-[#111827] text-white"
                              : "bg-white/90 text-[#9CA3AF] shadow-sm"
                          }`}
                        >
                          <Scale className="h-3.5 w-3.5" strokeWidth={2.4} />
                        </button>

                        <button
                          type="button"
                          onClick={() => openDetail(homeFeedCat, it.id)}
                          className="flex w-full flex-1 flex-col text-left"
                        >
                          <div className="relative flex h-[124px] w-full items-center justify-center rounded-[18px] bg-[#F7F9FC]">
                            <span className="absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-lg bg-[#0284C7] text-[11.5px] font-black text-white">
                              {idx + 1}
                            </span>
                            <ProductThumb
                              brand={it.brand}
                              name={it.name}
                              icon={it.icon}
                              sizeClass="h-[92px] w-[92px] rounded-xl text-3xl"
                            />
                          </div>

                          <div className="mt-2.5 flex items-center justify-between gap-1">
                            <span className="truncate rounded-full bg-[#EEF6FF] px-2 py-0.5 text-[10px] font-extrabold text-[#0284C7]">
                              {it.subGroup}
                            </span>
                            <span className="flex shrink-0 items-baseline gap-1 text-[11px] font-extrabold text-[#F59E0B]">
                              ★ {it.score}
                              <span className="text-[9px] font-bold text-[#C0C6CF]">
                                ({it.reviews})
                              </span>
                            </span>
                          </div>
                          <div className="mt-1.5 line-clamp-2 min-h-[34px] text-[13px] font-black leading-snug text-[#111827]">
                            {it.name}
                          </div>
                          <div className="mt-0.5 line-clamp-1 text-[10.5px] font-semibold text-[#9CA3AF]">
                            {it.badge}
                          </div>

                          {/* 성분·함량 팩트 뱃지 */}
                          <div className="mt-auto flex h-[42px] items-stretch gap-1.5 overflow-hidden border-t border-[#F1F5F9] pt-2">
                            <FactBadge label={it.specs[0] || it.subGroup} />
                            <FactBadge label={it.specs[1] || it.foodType} />
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleCabinetItem(homeFeedCat, it, true)}
                          className={`mt-2 w-full rounded-xl py-2.5 text-[12.5px] font-black transition active:scale-[0.98] ${
                            inCab
                              ? "bg-[#111827] text-white"
                              : "bg-[#EEF6FF] text-[#0284C7] hover:bg-[#E0F0FF]"
                          }`}
                        >
                          {inCab ? "✓ 약통 담김" : "약통 담기"}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {homeFeedItems.length > homeFeedLimit && (
                  <button
                    type="button"
                    onClick={() => setHomeFeedLimit((prev) => prev + 4)}
                    className="mt-3 w-full rounded-2xl border border-white bg-white py-3 text-[13px] font-extrabold text-[#374151] shadow-[0_2px_8px_rgba(15,23,42,0.04)]"
                  >
                    추천 제품 더보기 ↓
                  </button>
                )}
              </div>

              {/* Full Catalog Entry */}
              <button
                type="button"
                onClick={() => {
                  setBrowseCat(homeFeedCat);
                  setSubGroup("전체");
                  setBrowseLimit(5);
                  setHomeTab("ranking");
                  window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
                }}
                className="mt-4 flex w-full items-center justify-between rounded-[22px] border border-white bg-white px-4 py-4 text-left shadow-[0_2px_10px_rgba(15,23,42,0.05)] transition active:scale-[0.99]"
              >
                <span className="min-w-0">
                  <span className="block text-[13.5px] font-black text-[#111827]">
                    {TOTAL_CATALOG_COUNT}종 전체 제품 랭킹
                  </span>
                  <span className="mt-0.5 block text-[11.5px] font-semibold text-[#6B7280]">
                    성분·함량·후기까지 한 번에 비교해요
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#9CA3AF]" strokeWidth={2.4} />
              </button>
            </div>
          ) : (
            /* C. FULL RANKING */
            <div className="px-5 pt-2">
              <div className="flex items-center justify-between">
                <h1 className="text-[21px] font-black tracking-tight text-[#111827]">전체 제품 랭킹</h1>
                <button
                  type="button"
                  onClick={() => {
                    setHomeTab("feed");
                    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
                  }}
                  className="rounded-full bg-white px-3 py-1.5 text-[11.5px] font-extrabold text-[#374151] shadow-sm"
                >
                  ← 홈
                </button>
              </div>

              <div className="mt-3 grid grid-cols-4 gap-1.5">
                {(["health", "vitamin", "protein", "diet"] as CatKey[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      setBrowseCat(k);
                      setSubGroup("전체");
                      setSearch("");
                      setBrowseLimit(5);
                    }}
                    className={`rounded-xl py-2 text-[11.5px] font-black transition ${
                      browseCat === k
                        ? "bg-[#111827] text-white shadow-sm"
                        : "bg-white text-[#6B7280]"
                    }`}
                  >
                    {CATS[k].shortTab}
                  </button>
                ))}
              </div>

              <div className="no-scrollbar mt-2.5 flex gap-1.5 overflow-x-auto pb-1">
                {subGroups.map((sg) => (
                  <button
                    key={sg}
                    type="button"
                    onClick={() => {
                      setSubGroup(sg);
                      setBrowseLimit(5);
                    }}
                    className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12px] font-extrabold transition ${
                      subGroup === sg
                        ? "bg-[#0284C7] text-white shadow-sm"
                        : "bg-white text-[#6B7280]"
                    }`}
                  >
                    {sg}
                  </button>
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-[13.5px] font-black text-[#111827]">내 몸에 꼭 맞는 제품 랭킹</span>
                <span className="text-[11px] font-extrabold text-[#0284C7]">
                  {CATS[browseCat].shortTab} · {subGroup}
                </span>
              </div>

              <div className="mt-2.5 space-y-2.5">
                {filteredBrowse.slice(0, browseLimit).map((it, idx) => {
                  const inCab = isInCabinet(browseCat, it.id);
                  const inCmp = (compareIds[browseCat] || []).includes(it.id);
                  return (
                    <div
                      key={it.id}
                      className="rounded-[22px] border border-white bg-white p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.05)]"
                    >
                      <button
                        type="button"
                        onClick={() => openDetail(browseCat, it.id)}
                        className="flex w-full items-center gap-3 text-left"
                      >
                        <span
                          className={`w-5 shrink-0 text-center text-[14px] font-black ${
                            idx < 3 ? "text-[#0284C7]" : "text-[#C7CDD6]"
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <ProductThumb
                          brand={it.brand}
                          name={it.name}
                          icon={it.icon}
                          sizeClass="h-14 w-14 rounded-2xl text-2xl bg-[#F7F9FC]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="rounded-full bg-[#EEF6FF] px-2 py-0.5 text-[10px] font-extrabold text-[#0284C7]">
                              {it.subGroup}
                            </span>
                            <span className="rounded-full bg-[#F4F7FB] px-2 py-0.5 text-[10px] font-extrabold text-[#6B7280]">
                              {it.foodType}
                            </span>
                          </div>
                          <div className="mt-1 truncate text-[14px] font-black text-[#111827]">
                            <span className="mr-1 text-[11.5px] font-bold text-[#9CA3AF]">
                              {it.brand}
                            </span>
                            {it.name}
                          </div>
                          <div className="mt-0.5 flex items-center gap-2 text-[11px]">
                            <span className="font-black text-[#F59E0B]">★ {it.score}</span>
                            <span className="truncate font-bold text-[#6B7280]">{it.badge}</span>
                          </div>
                        </div>
                      </button>
                      <div className="mt-2.5 flex gap-2 border-t border-[#F1F5F9] pt-2.5">
                        <button
                          type="button"
                          onClick={() => toggleCabinetItem(browseCat, it, true)}
                          className={`flex-1 rounded-xl py-2 text-[12px] font-extrabold transition ${
                            inCab ? "bg-[#111827] text-white" : "bg-[#EEF6FF] text-[#0284C7]"
                          }`}
                        >
                          {inCab ? "✓ 약통 담김" : "약통 담기"}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleCompare(browseCat, it.id)}
                          className={`rounded-xl px-3.5 py-2 text-[12px] font-extrabold transition ${
                            inCmp ? "bg-[#111827] text-white" : "bg-[#F4F7FB] text-[#6B7280]"
                          }`}
                        >
                          {inCmp ? "✓ 담김" : "+비교"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredBrowse.length > browseLimit && (
                <button
                  type="button"
                  onClick={() => setBrowseLimit((prev) => prev + 10)}
                  className="mt-3 w-full rounded-2xl bg-white py-3.5 text-[13px] font-extrabold text-[#374151] shadow-sm"
                >
                  더보기 ↓
                </button>
              )}
              {browseLimit > 5 && (
                <button
                  type="button"
                  onClick={() => setBrowseLimit(5)}
                  className="mt-1.5 w-full py-2 text-[12px] font-bold text-[#9CA3AF]"
                >
                  5개만 보기 ↑
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* 2. CONSULTING HUB (Existing 4-Category Deep Research Entry) */}
      {screen === "consult" && (
        <div className="flex flex-1 flex-col bg-[#F4F6F9] px-5 pb-28 pt-6">
          <header className="flex items-center justify-between pb-5">
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-black tracking-[0.18em] text-[#111827]">ALIN</span>
              <span className="rounded-full bg-[#EAF4FF] px-2 py-[3px] text-[11px] font-extrabold text-[#0284C7]">
                알린
              </span>
              <span className="text-[12px] font-extrabold text-[#0284c7]">
                결제하기 전, 똑똑하게.
              </span>
            </div>
            {hasAnySaved && (
              <button
                type="button"
                onClick={resetProfile}
                className="rounded-full border border-slate-200 px-3 py-1.5 text-[12px] font-bold text-slate-500 hover:bg-slate-50"
              >
                프로필 초기화
              </button>
            )}
          </header>

          <div className="mb-6 mt-1">
            <div className="mb-2 text-[13px] font-extrabold tracking-tight text-[#0284c7]">
              1 : 1 밀착 맞춤형 영양 컨설팅
            </div>
            <h1 className="text-[25px] font-black leading-[1.35] text-[#111827]">
              언제? 뭘? 먹는지
              <br />
              알려주는 영양제 컨설팅
            </h1>
          </div>

          <div className="space-y-3.5">
            {(["health", "vitamin", "protein", "diet"] as CatKey[]).map((k) => {
              const c = CATS[k];
              const isDone = Boolean(completedCats[k] && (catAnswers[k]?.length || 0) > 0);
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => startCategorySurvey(k, false)}
                  className={`group flex w-full items-center justify-between rounded-[22px] border p-4 text-left shadow-[0_2px_10px_rgba(15,23,42,0.05)] transition active:scale-[0.99] ${
                    isDone
                      ? "border-[#BAE6FD] bg-[#EAF4FF]"
                      : "border-white bg-white"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#F4F7FB] text-2xl">
                      {c.emoji}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[18px] font-black text-slate-900">{c.title}</div>
                      {k === "health" && (
                        <div className="mt-1 text-[13px] font-medium text-slate-500">{c.sub}</div>
                      )}
                      {isDone && (
                        <div className="mt-1 text-[12px] font-extrabold text-[#0284C7]">
                          ✓ 진단 완료 · 결과 바로보기
                        </div>
                      )}
                    </div>
                  </div>
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-base font-black transition ${
                      isDone
                        ? "bg-[#0284C7] text-white"
                        : "bg-slate-100 text-[#0284C7] group-hover:bg-[#0284C7] group-hover:text-white"
                    }`}
                  >
                    {isDone ? "✓" : "→"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. DEEP SURVEY (All 18 existing questions preserved, bigger readable mobile UI) */}
      {screen === "survey" && (
        <div className="flex flex-1 flex-col bg-white">
          <div className="sticky top-0 z-20 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
              <button
                type="button"
                onClick={() => {
                  setToast("");
                  setMultiSelected([]);
                  if (qIdx > 0) setQIdx(qIdx - 1);
                  else goBack();
                }}
                className="text-[14px] font-extrabold text-slate-500"
              >
                ← {qIdx === 0 ? "뒤로" : "이전"}
              </button>
              <span className="text-[15px] font-black text-slate-900">
                {CATS[cat].emoji} {CATS[cat].title} 진단
              </span>
              <button
                type="button"
                onClick={handleQuickPreview}
                className="text-[13px] font-extrabold text-[#0284C7] hover:underline"
              >
                빠른 결과
              </button>
            </div>
            <div className="h-1.5 w-full bg-slate-100">
              <div
                className="h-full bg-[#0284C7] transition-all duration-300"
                style={{ width: `${Math.round(((qIdx + 1) / activeQuestions.length) * 100)}%` }}
              />
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between px-5 pb-8 pt-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-sky-50 px-3 py-1 text-[12px] font-extrabold text-sky-700">
                  {activeQuestions[qIdx].part}
                </span>
                <span className="text-[14px] font-black text-slate-400">
                  <strong className="text-[#0284C7]">{qIdx + 1}</strong> / {activeQuestions.length}
                </span>
              </div>

              <h2 className="mt-4 text-[22px] font-black leading-[1.38] text-slate-900">
                {activeQuestions[qIdx].q}
              </h2>

              {toast && (
                <div className="mt-3 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-[13px] font-extrabold text-sky-800">
                  {toast}
                </div>
              )}

              <div
                className={
                  activeQuestions[qIdx].grid ? "mt-5 grid grid-cols-2 gap-3" : "mt-5 space-y-3"
                }
              >
                {activeQuestions[qIdx].options.map((opt, idx) => {
                  const isPicked = Boolean(
                    activeQuestions[qIdx].multi && multiSelected.includes(idx)
                  );
                  return activeQuestions[qIdx].grid ? (
                    <button
                      key={`${opt.key}_${idx}`}
                      type="button"
                      onClick={() => handlePickOption(idx)}
                      className={`group relative flex flex-col items-start rounded-2xl border p-4 text-left shadow-sm transition active:scale-[0.98] ${
                        isPicked
                          ? "border-[#0284C7] bg-sky-50 ring-2 ring-[#0284C7]"
                          : "border-slate-200 bg-white hover:border-[#0284C7] hover:bg-sky-50/40"
                      }`}
                    >
                      {isPicked && (
                        <span className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#0284C7] text-[12px] font-black text-white">
                          ✓
                        </span>
                      )}
                      <span className="text-2xl">{opt.emoji}</span>
                      <div
                        className={`mt-2 text-[15px] font-black ${
                          isPicked ? "text-sky-800" : "text-slate-900 group-hover:text-sky-700"
                        }`}
                      >
                        {opt.label}
                      </div>
                      <div className="mt-1 text-[12px] font-medium text-slate-500">{opt.sub}</div>
                    </button>
                  ) : (
                    <button
                      key={`${opt.key}_${idx}`}
                      type="button"
                      onClick={() => handlePickOption(idx)}
                      className="group flex w-full items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-[#0284C7] hover:bg-sky-50/40 active:scale-[0.98]"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-xl">
                        {opt.emoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-[15px] font-black text-slate-900 group-hover:text-sky-700">
                          {opt.label}
                        </div>
                        <div className="mt-0.5 text-[13px] font-medium text-slate-500">
                          {opt.sub}
                        </div>
                      </div>
                      <span className="text-sm font-black text-slate-300 group-hover:text-[#0284C7]">
                        →
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {activeQuestions[qIdx].multi ? (
              <div className="mt-6">
                <button
                  type="button"
                  disabled={multiSelected.length === 0}
                  onClick={handleConfirmMulti}
                  className={`w-full rounded-2xl py-4 text-[15px] font-black text-white shadow-md transition ${
                    multiSelected.length > 0 ? "bg-[#0284C7] hover:bg-sky-700" : "bg-slate-300"
                  }`}
                >
                  {multiSelected.length > 0
                    ? `${multiSelected.length}개 선택 완료 · 다음으로 →`
                    : `최소 1개 이상 선택해 주세요 (최대 ${activeQuestions[qIdx].maxSelect || 3}개)`}
                </button>
              </div>
            ) : (
              <div className="mt-6 text-center text-[12px] font-semibold text-slate-400">
                원하는 항목을 누르면 자동으로 다음 질문으로 넘어갑니다
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. ANALYZING */}
      {screen === "analyzing" && (
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <div className="flex h-20 w-20 animate-pulse items-center justify-center rounded-3xl bg-sky-50 text-4xl shadow-sm">
            {CATS[cat].emoji}
          </div>
          <div className="mt-5 text-[14px] font-extrabold text-[#0284C7]">
            알린 AI 심층 분석 중
          </div>
          <h2 className="mt-2 text-[20px] font-black text-slate-900">
            응답과 {TOTAL_CATALOG_COUNT}종 스펙을 교차 분석하고 있어요
          </h2>
          <p className="mt-2 text-[14px] font-medium text-slate-500">
            내게 필요한 항목별 추천 · 시너지 조합 · 전 제품군 매칭률을 정리 중입니다
          </p>
        </div>
      )}

      {/* 5. RESULT REPORT (Option A: Sky-Blue Hero Card + Clean White Cards) */}
      {screen === "result" && (
        <div className="flex flex-1 flex-col bg-white pb-28">
          <div className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-100 bg-white/95 px-4 py-3.5 backdrop-blur">
            <button
              type="button"
              onClick={goBack}
              className="text-[14px] font-extrabold text-slate-600 hover:text-slate-900"
            >
              ← 뒤로가기
            </button>
            <span className="text-[16px] font-black text-slate-900">내 맞춤 리포트</span>
            <button
              type="button"
              onClick={() => startCategorySurvey(cat, true)}
              className="rounded-full bg-sky-50 px-3 py-1.5 text-[12px] font-extrabold text-[#0284C7]"
            >
              다시 진단
            </button>
          </div>

          <div className="px-4 pt-4">
            {/* Option A: Bright Sky-Blue Hero Summary Card (Matches Home Banner) */}
            <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#28aef7] via-[#46c2fa] to-[#7dd3fc] p-5 text-white shadow-[0_10px_28px_rgba(2,132,199,0.22)]">
              <div className="inline-flex items-center rounded-full bg-white/25 px-3 py-1 text-[12px] font-extrabold text-white backdrop-blur-sm">
                {mainReport.typeName}
              </div>
              <h2 className="mt-3 text-[22px] font-black leading-[1.32] tracking-tight drop-shadow-sm">
                나를 위한 오늘의
                <br />
                맞춤 리포트가 나왔어요
              </h2>
              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {mainReport.badges.map((b) => (
                  <span
                    key={b}
                    className="rounded-full bg-white/25 px-3 py-1 text-[12px] font-bold text-white backdrop-blur-sm"
                  >
                    #{b}
                  </span>
                ))}
              </div>
            </div>

            {/* 1. 내게 필요한 성분별 맞춤 추천 */}
            <div className="mt-6 flex items-center justify-between">
              <h3 className="text-[18px] font-black text-slate-900">
                내게 필요한 {CATS[cat].shortTab}
              </h3>
              <button
                type="button"
                onClick={() => openScheduleScreen("result")}
                className="text-[13px] font-extrabold text-[#0284C7]"
              >
                복용 방법 &gt;
              </button>
            </div>

            {/* Clean Rounded Pill Tabs (한눈에 보기 / 관절·뼈 / 홍삼·면역 ...) */}
            <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setActiveNeededTab("all")}
                className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-extrabold transition ${
                  activeNeededTab === "all"
                    ? "border border-[#0284C7] bg-[#eef7fd] text-[#0284C7]"
                    : "border border-transparent bg-slate-100 text-slate-600"
                }`}
              >
                한눈에 보기
              </button>
              {mainReport.neededGroups.map((grp) => (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => setActiveNeededTab(grp.id)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-extrabold transition ${
                    activeNeededTab === grp.id
                      ? "border border-[#0284C7] bg-[#eef7fd] text-[#0284C7]"
                      : "border border-transparent bg-slate-100 text-slate-600"
                  }`}
                >
                  {grp.label}
                </button>
              ))}
            </div>

            {/* Clean White Elevated Product Cards (Option A Mockup Style) */}
            {activeNeededTab === "all" ? (
              <div className="mt-3.5 space-y-3">
                {mainReport.neededGroups.map((grp) => {
                  const it = grp.items[0];
                  if (!it) return null;
                  const inCab = isInCabinet(cat, it.id);
                  return (
                    <div
                      key={grp.id}
                      className="flex items-center gap-3 rounded-[22px] border border-slate-100 bg-white p-3.5 shadow-[0_4px_16px_rgba(15,23,42,0.06)]"
                    >
                      <button
                        type="button"
                        onClick={() => openDetail(cat, it.id)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <ProductThumb
                          brand={it.brand}
                          name={it.name}
                          icon={it.icon}
                          sizeClass="h-16 w-16 rounded-2xl text-2xl"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="shrink-0 rounded-full bg-[#0284C7] px-2 py-0.5 text-[11px] font-black text-white">
                              {it.matchPct}%
                            </span>
                            <span className="truncate text-[12px] font-extrabold text-[#0284C7]">
                              {grp.label}
                            </span>
                          </div>
                          <div className="mt-1 truncate text-[15px] font-black text-slate-900">
                            {it.brand} {it.name}
                          </div>
                          <div className="mt-0.5 truncate text-[12px] font-semibold text-slate-400">
                            {it.badge} · {it.specs[2]}
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleCabinetItem(cat, it, true)}
                        className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2.5 text-[13px] font-black transition active:scale-[0.97] ${
                          inCab
                            ? "bg-slate-900 text-white"
                            : "bg-[#0284C7] text-white hover:bg-sky-700"
                        }`}
                      >
                        {inCab ? "✓ 담김" : "약통 담기"}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              (() => {
                const activeGrp =
                  mainReport.neededGroups.find((g) => g.id === activeNeededTab) ||
                  mainReport.neededGroups[0];
                if (!activeGrp) return null;
                return (
                  <div className="mt-3.5 space-y-3">
                    <div className="rounded-2xl bg-[#f0f9ff] px-4 py-3">
                      <div className="text-[13px] font-black text-[#0284C7]">
                        {activeGrp.label} 추천 이유
                      </div>
                      <div className="mt-0.5 text-[13px] font-bold text-slate-700">
                        {activeGrp.why}
                      </div>
                    </div>
                    {activeGrp.items.map((it, idx) => {
                      const inCab = isInCabinet(cat, it.id);
                      const inCmp = (compareIds[cat] || []).includes(it.id);
                      return (
                        <div
                          key={it.id}
                          className="rounded-[22px] border border-slate-100 bg-white p-3.5 shadow-[0_4px_16px_rgba(15,23,42,0.06)]"
                        >
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => openDetail(cat, it.id)}
                              className="flex min-w-0 flex-1 items-center gap-3 text-left"
                            >
                              <ProductThumb
                                brand={it.brand}
                                name={it.name}
                                icon={it.icon}
                                sizeClass="h-16 w-16 rounded-2xl text-2xl"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-black text-white ${
                                      idx === 0 ? "bg-[#0284C7]" : "bg-slate-500"
                                    }`}
                                  >
                                    {it.matchPct}%
                                  </span>
                                  <span className="truncate text-[12px] font-bold text-slate-400">
                                    {it.brand}
                                  </span>
                                </div>
                                <div className="mt-1 truncate text-[15px] font-black text-slate-900">
                                  {it.name}
                                </div>
                                <div className="mt-0.5 truncate text-[12px] font-semibold text-slate-400">
                                  {it.reason}
                                </div>
                              </div>
                            </button>

                            <div className="flex shrink-0 flex-col gap-1.5">
                              <button
                                type="button"
                                onClick={() => toggleCabinetItem(cat, it, true)}
                                className={`whitespace-nowrap rounded-full px-3.5 py-2 text-[12px] font-black ${
                                  inCab ? "bg-slate-900 text-white" : "bg-[#0284C7] text-white"
                                }`}
                              >
                                {inCab ? "✓ 담김" : "약통 담기"}
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleCompare(cat, it.id)}
                                className={`whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-extrabold ${
                                  inCmp ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {inCmp ? "✓ 비교" : "+비교"}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()
            )}

            {/* Clean Ocean-Blue Primary CTA (Matching Option A Mockup) */}
            <button
              type="button"
              onClick={() => {
                const toAdd: CabinetEntry[] = mainReport.neededGroups
                  .map((g) => g.items[0])
                  .filter(Boolean)
                  .map((it) => ({ cat, id: it.id }));
                setMyCabinet((prev) => {
                  const next = [...prev];
                  toAdd.forEach((e) => {
                    if (!next.some((x) => x.cat === e.cat && x.id === e.id)) next.push(e);
                  });
                  return next;
                });
                const mappedIngs = mainReport.neededGroups
                  .map((g) => g.scheduleIngId)
                  .filter((x): x is string => Boolean(x));
                if (mappedIngs.length > 0) {
                  setScheduleIngs((prev) => Array.from(new Set([...prev, ...mappedIngs])));
                }
                openScheduleScreen("result");
              }}
              className="mt-4 w-full rounded-full bg-[#0284C7] py-4 text-[15px] font-black text-white shadow-[0_8px_20px_rgba(2,132,199,0.3)] transition hover:bg-sky-700 active:scale-[0.99]"
            >
              추천 제품 담고 복용 방법 보기
            </button>

            {/* 2. 조건과 맞지 않아 제외한 제품 */}
            {mainReport.excludedItem && (
              <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50/60 p-4">
                <div className="text-[13px] font-black text-rose-700">
                  🚫 조건과 맞지 않아 제외한 제품
                </div>
                <div className="mt-2.5 flex items-center gap-3 rounded-xl bg-white p-3">
                  <ProductThumb
                    brand={mainReport.excludedItem.brand}
                    name={mainReport.excludedItem.name}
                    icon={mainReport.excludedItem.icon}
                    sizeClass="h-12 w-12 rounded-xl text-xl"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[12px] font-bold text-slate-400">
                      {mainReport.excludedItem.brand} · {mainReport.excludedItem.name}
                    </div>
                    <div className="mt-1 text-[13px] font-bold leading-snug text-rose-700">
                      {mainReport.excludedItem.finalExcludeReason}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 3. 내 몸에 꼭 맞는 제품 랭킹 (기본 5개 + 더보기) */}
            <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center justify-between">
                <span className="text-[16px] font-black text-slate-900">
                  내 몸에 꼭 맞는 제품 랭킹
                </span>
              </div>

              <div className="mt-3 grid grid-cols-4 gap-1 rounded-2xl bg-white p-1 shadow-sm">
                {(["health", "vitamin", "protein", "diet"] as CatKey[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      setBrowseCat(k);
                      setSubGroup("전체");
                      setSearch("");
                      setBrowseLimit(5);
                    }}
                    className={`rounded-xl py-2 text-[13px] font-extrabold transition ${
                      browseCat === k
                        ? "bg-slate-900 text-white shadow-sm"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    {CATS[k].shortTab}
                  </button>
                ))}
              </div>

              <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-1">
                {subGroups.map((sg) => (
                  <button
                    key={sg}
                    type="button"
                    onClick={() => {
                      setSubGroup(sg);
                      setBrowseLimit(5);
                    }}
                    className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] font-extrabold transition ${
                      subGroup === sg
                        ? "bg-[#0284C7] text-white shadow-sm"
                        : "border border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    {sg}
                  </button>
                ))}
              </div>

              <div className="mt-2.5 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5">
                <span className="text-sm text-slate-400">🔍</span>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setBrowseLimit(5);
                  }}
                  placeholder={`${CATS[browseCat].title} 제품명·원료 검색`}
                  className="w-full bg-transparent text-[14px] font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setBrowseLimit(5);
                    }}
                    className="text-sm font-black text-slate-400"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="mt-2.5 divide-y divide-slate-100 rounded-2xl bg-white px-3">
                {filteredBrowse.length === 0 ? (
                  <div className="py-8 text-center text-[14px] font-bold text-slate-400">
                    조건에 맞는 제품이 없습니다.
                  </div>
                ) : (
                  filteredBrowse.slice(0, browseLimit).map((it, idx) => {
                    const inCmp = (compareIds[browseCat] || []).includes(it.id);
                    return (
                      <div key={it.id} className="flex items-center gap-2.5 py-3">
                        <button
                          type="button"
                          onClick={() => openDetail(browseCat, it.id)}
                          className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                        >
                          <span
                            className={`w-5 shrink-0 text-center text-[14px] font-black ${
                              idx < 5 ? "text-[#0284C7]" : "text-slate-400"
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <ProductThumb
                            brand={it.brand}
                            name={it.name}
                            icon={it.icon}
                            sizeClass="h-14 w-14 rounded-xl text-xl"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1">
                              <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-extrabold text-slate-600">
                                {it.subGroup}
                              </span>
                              <span className="shrink-0 text-[12px] font-extrabold text-[#0284C7]">
                                {it.matchPct}%
                              </span>
                            </div>
                            <div className="mt-0.5 truncate text-[14px] font-black text-slate-900">
                              <span className="mr-1 font-bold text-slate-400">{it.brand}</span>
                              {it.name}
                            </div>
                            <div className="mt-0.5 text-[12px] font-bold text-slate-500">
                              ★ {it.score} · {it.badge}
                            </div>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleCompare(browseCat, it.id)}
                          className={`shrink-0 whitespace-nowrap rounded-xl px-3 py-2 text-[12px] font-extrabold transition ${
                            inCmp ? "bg-[#0284C7] text-white" : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {inCmp ? "✓ 담김" : "+ 비교"}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              {filteredBrowse.length > browseLimit && (
                <button
                  type="button"
                  onClick={() => setBrowseLimit((prev) => prev + 10)}
                  className="mt-3 w-full rounded-2xl border border-slate-200 bg-white py-3 text-[13px] font-extrabold text-slate-700 shadow-sm"
                >
                  더보기 ↓
                </button>
              )}
              {browseLimit > 5 && filteredBrowse.length > 5 && (
                <button
                  type="button"
                  onClick={() => setBrowseLimit(5)}
                  className="mt-1.5 w-full py-2 text-[12px] font-bold text-slate-400"
                >
                  5개만 보기 ↑
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 6. DETAIL SCREEN */}
      {screen === "detail" && (() => {
        const c = CATS[detailCat];
        const it = c.items.find((x) => x.id === detailId) || c.items[0];
        const inCmp = (compareIds[detailCat] || []).includes(it.id);
        const inCab = isInCabinet(detailCat, it.id);

        return (
          <div className="flex flex-1 flex-col bg-white pb-28">
            <div className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-100 bg-white/95 px-4 py-3.5 backdrop-blur">
              <button
                type="button"
                onClick={goBack}
                className="text-[14px] font-extrabold text-slate-500"
              >
                ← 뒤로
              </button>
              <span className="text-[16px] font-black text-slate-900">제품 상세 분석</span>
              <button
                type="button"
                onClick={() => toggleCabinetItem(detailCat, it, true)}
                className={`rounded-full px-3 py-1.5 text-[12px] font-extrabold ${
                  inCab ? "bg-[#0284C7] text-white" : "bg-sky-50 text-[#0284C7]"
                }`}
              >
                {inCab ? "✓ 약통 담김" : "💊 약통 담기"}
              </button>
            </div>

            <div className="px-4 pt-4">
              <div className="flex flex-col items-center rounded-3xl border border-slate-100 bg-slate-50 py-6 text-center">
                <ProductThumb
                  brand={it.brand}
                  name={it.name}
                  icon={it.icon}
                  sizeClass="h-32 w-32 rounded-3xl text-5xl shadow-sm"
                />
                <div className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5 px-4">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[12px] font-extrabold ${foodTypeBadgeClass(
                      it.foodType
                    )}`}
                  >
                    {it.foodType}
                  </span>
                  <span className="text-[13px] font-extrabold text-[#0284C7]">
                    {c.title} · {it.subGroup} · {it.brand}
                  </span>
                </div>
                <h1 className="mt-1.5 px-4 text-[20px] font-black text-slate-900">{it.name}</h1>
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-[14px] font-black text-amber-500">★ {it.score}</span>
                  <span className="text-[13px] font-semibold text-slate-400">
                    리뷰 {it.reviews}
                  </span>
                  <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[12px] font-extrabold text-sky-700">
                    {it.badge}
                  </span>
                </div>
              </div>

              <div className="mt-4 rounded-2xl bg-slate-900 p-4 text-white">
                <div className="text-[12px] font-extrabold text-sky-400">알린 5초 요약</div>
                <p className="mt-1.5 text-[14px] font-bold leading-relaxed">{it.summary}</p>
              </div>

              {/* 추천 섭취 타이밍 & 주의 궁합 카드 */}
              <div className="mt-4 rounded-2xl border border-sky-200 bg-sky-50/50 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[15px] font-black text-sky-900">
                    ⏰ 추천 섭취 타이밍 &amp; 주의 궁합
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleCabinetItem(detailCat, it, true)}
                    className="shrink-0 rounded-full bg-[#0284C7] px-3 py-1 text-[12px] font-extrabold text-white"
                  >
                    {inCab ? "✓ 담김" : "+ 약통 담기"}
                  </button>
                </div>
                <div className="mt-3 space-y-2.5">
                  <div className="rounded-xl bg-white p-3.5">
                    <div className="text-[12px] font-extrabold text-[#0284C7]">추천 섭취 타이밍</div>
                    <div className="mt-1 text-[14px] font-bold text-slate-900">{it.timing}</div>
                  </div>
                  <div className="rounded-xl border border-rose-100 bg-rose-50/70 p-3.5">
                    <div className="text-[12px] font-extrabold text-rose-600">
                      주의 궁합 · 병용 간격
                    </div>
                    <div className="mt-1 text-[14px] font-bold leading-snug text-rose-800">
                      {it.cautionPair}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="divide-y divide-slate-100">
                  {c.specLabels.map((label, idx) => (
                    <div
                      key={label}
                      className="flex items-center justify-between gap-3 px-4 py-3.5 text-[14px]"
                    >
                      <span className="shrink-0 font-extrabold text-slate-500">{label}</span>
                      <span
                        className={`text-right font-black ${
                          idx === 4
                            ? "text-rose-600"
                            : idx === 0
                            ? "text-[#0284C7]"
                            : "text-slate-900"
                        }`}
                      >
                        {it.specs[idx]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Live Naver + Gemini Deep Analysis */}
              <div className="mt-4">
                {!aiData && !aiLoading && (
                  <button
                    type="button"
                    onClick={() => runLiveAiAnalysis(it)}
                    className="w-full rounded-2xl border border-sky-200 bg-sky-50 py-3.5 text-[14px] font-extrabold text-sky-800 hover:bg-sky-100"
                  >
                    🤖 네이버 실사용 후기·AI 실시간 심층 분석 보기
                  </button>
                )}
                {aiLoading && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center text-[14px] font-bold text-slate-500">
                    네이버 블로그·카페 실사용 후기와 성분을 분석 중이에요...
                  </div>
                )}
                {aiError && (
                  <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-[13px] font-bold text-rose-700">
                    {aiError}
                  </div>
                )}
                {aiData && (
                  <div className="rounded-2xl border border-sky-200 bg-sky-50/40 p-4 text-[14px]">
                    <div className="font-black text-sky-800">🤖 실시간 네이버 후기·AI 요약</div>
                    {aiData.summary && (
                      <p className="mt-2 font-bold leading-relaxed text-slate-800">
                        {aiData.summary}
                      </p>
                    )}
                    {aiData.pros && aiData.pros.length > 0 && (
                      <div className="mt-3">
                        <div className="text-[12px] font-extrabold text-sky-700">장점</div>
                        <ul className="mt-1 space-y-1 text-[13px] text-slate-700">
                          {aiData.pros.map((p, i) => (
                            <li key={i}>• {p}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {aiData.cons && aiData.cons.length > 0 && (
                      <div className="mt-3">
                        <div className="text-[12px] font-extrabold text-rose-600">단점·주의</div>
                        <ul className="mt-1 space-y-1 text-[13px] text-slate-700">
                          {aiData.cons.map((cn, i) => (
                            <li key={i}>• {cn}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <p className="mt-4 text-center text-[12px] leading-relaxed text-slate-400">
                쿠팡 최저가 버튼은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.
              </p>
            </div>

            {/* 최저가 선택형 2개 버튼 (+비교 / 쿠팡 최저가 / 네이버 최저가) */}
            <div className="fixed bottom-4 left-1/2 z-30 flex w-[calc(100%-1.5rem)] max-w-[424px] -translate-x-1/2 gap-2">
              <button
                type="button"
                onClick={() => toggleCompare(detailCat, it.id)}
                className={`w-[76px] shrink-0 rounded-2xl border py-3.5 text-[13px] font-extrabold shadow ${
                  inCmp
                    ? "border-[#0284C7] bg-sky-50 text-[#0284C7]"
                    : "border-slate-200 bg-white text-slate-800"
                }`}
              >
                {inCmp ? "✓ 담김" : "+비교"}
              </button>
              <a
                href={coupangUrl(it.brand, it.name)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  if (!inCab) toggleCabinetItem(detailCat, it, true);
                }}
                className="flex flex-1 items-center justify-center rounded-2xl bg-[#0284C7] px-2 py-3.5 text-[13px] font-black text-white shadow-lg hover:bg-sky-700"
              >
                쿠팡 최저가 →
              </a>
              <a
                href={naverUrl(it.brand, it.name)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  if (!inCab) toggleCabinetItem(detailCat, it, true);
                }}
                className="flex flex-1 items-center justify-center rounded-2xl bg-[#03C75A] px-2 py-3.5 text-[13px] font-black text-white shadow-lg hover:bg-emerald-600"
              >
                네이버 최저가 →
              </a>
            </div>
          </div>
        );
      })()}

      {/* 7. COMPARE TRAY */}
      {screen === "compare" && (() => {
        const c = CATS[compareCat];
        const selectedIds = compareIds[compareCat] || [];
        const cols = c.items.filter((it) => selectedIds.includes(it.id));
        const gridClass = cols.length >= 3 ? "grid-cols-3" : "grid-cols-2";

        return (
          <div className="flex flex-1 flex-col bg-white pb-28">
            <div className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-100 bg-white/95 px-4 py-3.5 backdrop-blur">
              <button
                type="button"
                onClick={goBack}
                className="text-[14px] font-extrabold text-slate-500"
              >
                ← 뒤로
              </button>
              <span className="text-[16px] font-black text-slate-900">⚖️ {c.title} 비교함</span>
              <span className="text-[14px] font-extrabold text-[#0284C7]">{cols.length}/3</span>
            </div>

            <div className="px-4 pt-4">
              {/* Switch between 4 categories in compare tray */}
              <div className="mb-4 grid grid-cols-4 gap-1 rounded-2xl bg-slate-100 p-1">
                {(["health", "vitamin", "protein", "diet"] as CatKey[]).map((k) => {
                  const cnt = (compareIds[k] || []).length;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setCompareCat(k)}
                      className={`rounded-xl py-2 text-[12px] font-extrabold transition ${
                        compareCat === k ? "bg-slate-900 text-white" : "text-slate-600"
                      }`}
                    >
                      {CATS[k].shortTab} {cnt > 0 ? `(${cnt})` : ""}
                    </button>
                  );
                })}
              </div>

              {cols.length < 2 ? (
                <div className="rounded-3xl border border-slate-200 bg-slate-50 px-5 py-12 text-center">
                  <div className="text-4xl">⚖️</div>
                  <div className="mt-3 text-[16px] font-black text-slate-900">
                    비교할 제품을 2~3개 담아주세요
                  </div>
                  <p className="mt-1.5 text-[13px] font-medium text-slate-500">
                    홈이나 랭킹에서 [+비교] 버튼을 누르면 핵심 스펙과 섭취 타이밍을 표로 비교해 드려요.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setScreen("home");
                      setHomeTab("ranking");
                      setBrowseCat(compareCat);
                    }}
                    className="mt-5 rounded-2xl bg-[#0284C7] px-5 py-3 text-[14px] font-black text-white"
                  >
                    {c.title} 둘러보러 가기 →
                  </button>
                </div>
              ) : (
                <>
                  <div className={`mb-4 grid ${gridClass} gap-2`}>
                    {cols.map((it) => (
                      <div
                        key={it.id}
                        className="relative rounded-2xl border border-slate-200 bg-white p-3 text-center shadow-sm"
                      >
                        <button
                          type="button"
                          onClick={() => toggleCompare(compareCat, it.id)}
                          className="absolute right-2 top-2 text-[12px] font-black text-slate-400 hover:text-rose-500"
                        >
                          ✕
                        </button>
                        <button
                          type="button"
                          onClick={() => openDetail(compareCat, it.id)}
                          className="flex w-full flex-col items-center"
                        >
                          <ProductThumb
                            brand={it.brand}
                            name={it.name}
                            icon={it.icon}
                            sizeClass="h-14 w-14 rounded-xl text-2xl"
                          />
                          <div className="mt-1.5 text-[11px] font-bold text-slate-400">
                            {it.brand}
                          </div>
                          <div className="mt-0.5 line-clamp-2 text-[13px] font-black leading-tight text-slate-900">
                            {it.name}
                          </div>
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                    <table className="w-full text-center text-[13px]">
                      <tbody className="divide-y divide-slate-100">
                        {c.specLabels.map((label, rIdx) => (
                          <tr key={label}>
                            <td className="w-24 bg-slate-50 px-2.5 py-3 text-left text-[12px] font-extrabold text-slate-500">
                              {label}
                            </td>
                            {cols.map((it) => (
                              <td
                                key={it.id}
                                className={`px-2 py-3 font-bold ${
                                  rIdx === 4
                                    ? "text-rose-600"
                                    : rIdx === 0
                                    ? "font-black text-[#0284C7]"
                                    : "text-slate-900"
                                }`}
                              >
                                {it.specs[rIdx]}
                              </td>
                            ))}
                          </tr>
                        ))}
                        <tr>
                          <td className="w-24 bg-slate-50 px-2.5 py-3 text-left text-[12px] font-extrabold text-slate-500">
                            섭취 타이밍
                          </td>
                          {cols.map((it) => (
                            <td
                              key={it.id}
                              className="px-2 py-3 text-[12px] font-bold text-sky-700"
                            >
                              {it.timing}
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-4 rounded-2xl bg-slate-900 p-4 text-white">
                    <div className="text-[12px] font-extrabold text-sky-400">알린 비교 요약</div>
                    <p className="mt-1 text-[14px] font-bold leading-relaxed">{c.aiConclusion}</p>
                  </div>
                </>
              )}
            </div>
          </div>
        );
      })()}

      {/* 8. 24-HOUR VISUAL CLOCK + KAKAO SHARE REPORT SCREEN (Matching Approved Mockup) */}
      {/* 3. TODAY'S INTAKE SCHEDULE (ALIN minimal timeline) */}
      {screen === "schedule" && (
        <div className="flex flex-1 flex-col bg-[#F4F6F9] pb-32">
          <header className="sticky top-0 z-20 bg-[#F4F6F9]/95 px-5 pb-3 pt-4 backdrop-blur">
            <div className="flex items-center justify-between">
              <div className="flex items-end gap-2">
                <span className="text-[20px] font-black leading-none tracking-[0.14em] text-[#111827]">
                  ALIN
                </span>
                <span className="mb-[1px] rounded-full bg-white px-2 py-[3px] text-[10.5px] font-extrabold text-[#0284C7]">
                  알린
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const el =
                      typeof document !== "undefined"
                        ? document.getElementById("alin-alarm-card")
                        : null;
                    el?.scrollIntoView({ behavior: "smooth", block: "center" });
                  }}
                  aria-label="복용 알림"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#374151]"
                >
                  <Bell className="h-[17px] w-[17px]" strokeWidth={2.2} />
                </button>
                <button
                  type="button"
                  onClick={() => setShowScheduleEditor((v) => !v)}
                  className={`rounded-full px-3.5 py-2 text-[11.5px] font-extrabold transition ${
                    showScheduleEditor ? "bg-[#0284C7] text-white" : "bg-white text-[#374151]"
                  }`}
                >
                  {showScheduleEditor ? "완료" : "먹는 약 고르기"}
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-end justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-[25px] font-black leading-tight tracking-tight text-[#111827]">
                  오늘의 섭취 시간표
                </h1>
                <p className="mt-1 text-[12px] font-semibold text-[#6B7280]">
                  건강한 습관, 정확한 타이밍이 효과를 높여요.
                </p>
              </div>
              {routineTab === "supplement" && (
                <CompleteBadge done={doneClockCount} total={totalClockItems} />
              )}
            </div>

            <div className="mt-3.5 flex gap-1.5">
              {(
                [
                  ["supplement", "영양제"],
                  ["workout", "운동"],
                  ["diet", "다이어트"],
                ] as [RoutineTab, string][]
              ).map(([tabKey, lbl]) => (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => {
                    setRoutineTab(tabKey);
                    setShowScheduleEditor(false);
                  }}
                  className={`rounded-full px-3.5 py-2 text-[12px] font-extrabold transition ${
                    routineTab === tabKey
                      ? "bg-[#111827] text-white shadow-[0_2px_8px_rgba(17,24,39,0.18)]"
                      : "bg-white text-[#6B7280]"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </header>

          <div className="px-5 pt-1">
            {/* ============ SUPPLEMENT ============ */}
            {routineTab === "supplement" && (
              <>
                {showScheduleEditor && (
                  <div className="rounded-[24px] border border-white bg-white p-4 shadow-[0_4px_16px_rgba(15,23,42,0.06)]">
                    <div className="flex items-center justify-between">
                      <span className="text-[14.5px] font-black text-[#111827]">먹는 약 고르기</span>
                      <button
                        type="button"
                        onClick={() => {
                          setScheduleIngs([]);
                          setScheduleDrugs([]);
                        }}
                        className="rounded-full bg-[#F4F7FB] px-3 py-1 text-[11.5px] font-extrabold text-[#6B7280]"
                      >
                        초기화
                      </button>
                    </div>

                    {/* 시간대별 약통 트레이 */}
                    <div className="mt-3 rounded-[20px] bg-[#EAF4FF] p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-[#0284C7]">
                          시간대별 자동 배정
                        </span>
                        <span className="rounded-full bg-white px-2 py-0.5 text-[10.5px] font-black text-[#374151]">
                          내 약통 {scheduleIngs.length + scheduleDrugs.length}개
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-1.5">
                        {(
                          [
                            {
                              key: "morning",
                              label: "아침",
                              items: [...combinedClock.slots.wake, ...combinedClock.slots.morning],
                            },
                            { key: "lunch", label: "점심", items: combinedClock.slots.lunch },
                            { key: "dinner", label: "저녁", items: combinedClock.slots.dinner },
                            { key: "bedtime", label: "취침", items: combinedClock.slots.bedtime },
                          ] as const
                        ).map((box) => (
                          <div
                            key={box.key}
                            className="flex flex-col items-center rounded-2xl bg-white/80 px-1 py-2"
                          >
                            <div className="flex min-h-[34px] flex-wrap items-center justify-center gap-0.5">
                              {box.items.length === 0 ? (
                                <span className="text-[10px] font-bold text-[#9CA3AF]">비어있음</span>
                              ) : (
                                <>
                                  {box.items.slice(0, 3).map((it) =>
                                    it.isDrug ? (
                                      <span
                                        key={it.id}
                                        className="flex h-4 w-4 items-center justify-center rounded-full bg-[#E11D48] text-[9px] font-black text-white"
                                      >
                                        약
                                      </span>
                                    ) : ING_PILL_STYLES[it.id] ? (
                                      <PillGraphic key={it.id} ingId={it.id} size="sm" />
                                    ) : (
                                      <span key={it.id} className="text-[13px]">
                                        {it.emoji}
                                      </span>
                                    )
                                  )}
                                  {box.items.length > 3 && (
                                    <span className="rounded-full bg-[#0284C7] px-1.5 text-[9.5px] font-black text-white">
                                      +{box.items.length - 3}
                                    </span>
                                  )}
                                </>
                              )}
                            </div>
                            <span className="mt-1 text-[10.5px] font-black text-[#374151]">
                              {box.label}
                              {box.items.length > 0 ? ` ${box.items.length}` : ""}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 성분 선택 */}
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {SCHEDULE_INGREDIENTS.map((ing) => {
                        const active = scheduleIngs.includes(ing.id);
                        return (
                          <button
                            key={ing.id}
                            type="button"
                            onClick={() => toggleScheduleIng(ing.id)}
                            className={`relative flex flex-col items-center rounded-2xl border px-1.5 py-2.5 text-center transition active:scale-[0.97] ${
                              active
                                ? "border-[#0284C7] bg-[#EAF4FF] shadow-[0_2px_10px_rgba(2,132,199,0.14)]"
                                : "border-[#EEF1F5] bg-white"
                            }`}
                          >
                            {active && (
                              <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#0284C7] text-[9px] font-black text-white">
                                ✓
                              </span>
                            )}
                            <div className="flex h-9 w-9 items-center justify-center">
                              <PillGraphic ingId={ing.id} size="sm" />
                            </div>
                            <div className="mt-1 line-clamp-1 text-[11px] font-black text-[#111827]">
                              {ing.name}
                            </div>
                            <div className="mt-0.5 text-[9.5px] font-bold text-[#0284C7]">
                              {ING_PILL_STYLES[ing.id]?.slotLabel || "식후"}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* 처방약 */}
                    <button
                      type="button"
                      onClick={() => setShowDrugDrawer((v) => !v)}
                      className="mt-3 flex w-full items-center justify-between rounded-2xl bg-[#FFF7F8] px-3.5 py-2.5 text-left"
                    >
                      <span className="text-[11.5px] font-black text-[#BE123C]">
                        처방약 복용 중이라면?{" "}
                        {scheduleDrugs.length > 0 ? `(${scheduleDrugs.length}개)` : ""}
                      </span>
                      <span className="text-[11px] font-black text-[#E11D48]">
                        {showDrugDrawer ? "접기 ↑" : "›"}
                      </span>
                    </button>

                    {showDrugDrawer && (
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {PRESCRIPTION_DRUGS.map((drug) => {
                          const active = scheduleDrugs.includes(drug.id);
                          return (
                            <button
                              key={drug.id}
                              type="button"
                              onClick={() => toggleScheduleDrug(drug.id)}
                              className={`rounded-2xl border p-2.5 text-left transition ${
                                active
                                  ? "border-[#E11D48] bg-[#FFF1F3] text-[#9F1239]"
                                  : "border-[#EEF1F5] bg-white text-[#374151]"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-[11.5px] font-black">{drug.name}</span>
                                {active && (
                                  <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-[#E11D48] text-[8px] font-black text-white">
                                    ✓
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 text-[10px] font-medium text-[#9CA3AF]">
                                {drug.examples}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setShowScheduleEditor(false);
                        if (!alarmEnabled) {
                          handleEnableNotifications();
                        }
                      }}
                      className="mt-3 w-full rounded-2xl bg-[#0284C7] py-3.5 text-[14px] font-black text-white shadow-[0_6px_16px_rgba(2,132,199,0.24)]"
                    >
                      선택 완료 · 시간표 보기
                    </button>
                  </div>
                )}

                {!showScheduleEditor && totalClockItems === 0 && (
                  <div className="rounded-[24px] bg-white px-6 py-8 text-center shadow-[0_4px_16px_rgba(15,23,42,0.05)]">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF4FF] text-[24px]">
                      💊
                    </div>
                    <div className="mt-3 text-[14.5px] font-black text-[#111827]">
                      아직 담은 영양제가 없어요
                    </div>
                    <p className="mt-1.5 text-[12px] font-semibold leading-relaxed text-[#6B7280]">
                      먹는 영양제와 처방약을 고르면
                      <br />
                      시간대별 섭취 시간표를 만들어 드려요.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowScheduleEditor(true)}
                      className="mt-4 w-full rounded-2xl bg-[#0284C7] py-3.5 text-[13.5px] font-black text-white"
                    >
                      먹는 약 고르기
                    </button>
                  </div>
                )}

                {!showScheduleEditor && totalClockItems > 0 && (
                  <div className="space-y-5">
                    {TIME_SLOTS.filter((slot) => combinedClock.slots[slot.key].length > 0).map(
                      (slot) => {
                        const entries = combinedClock.slots[slot.key];
                        const shortLabel = slot.label.split("(")[0].trim();
                        const tone: Record<TimeSlotKey, { dot: string; text: string }> = {
                          wake: { dot: "#38BDF8", text: "#0284C7" },
                          morning: { dot: "#0284C7", text: "#0284C7" },
                          lunch: { dot: "#14B8A6", text: "#0D9488" },
                          dinner: { dot: "#F59E0B", text: "#B45309" },
                          bedtime: { dot: "#8B5CF6", text: "#6D28D9" },
                        };
                        const t = tone[slot.key];
                        return (
                          <section key={slot.key} className="relative pl-8">
                            <span className="absolute bottom-2 left-[8px] top-[22px] w-px bg-[#E1E7EF]" />
                            <span
                              className="absolute left-[1px] top-[3px] h-[15px] w-[15px] rounded-full border-[3px] border-[#F4F6F9]"
                              style={{ backgroundColor: t.dot }}
                            />

                            <div className="flex items-center justify-between pr-1">
                              <div className="flex items-baseline gap-1.5">
                                <span
                                  className="text-[13px] font-black"
                                  style={{ color: t.text }}
                                >
                                  {shortLabel}
                                </span>
                                <span className="text-[11px] font-bold text-[#9CA3AF]">
                                  {slot.timeHint.replace(" 전후", "")}
                                </span>
                              </div>
                              <span className="text-[10.5px] font-extrabold text-[#9CA3AF]">
                                {entries.length}개
                              </span>
                            </div>

                            <div className="mt-2 space-y-2.5">
                              {entries.map((entry) => {
                                const checked = checkedTodayIds.includes(entry.id);
                                return (
                                  <div
                                    key={entry.id}
                                    className={`flex items-center gap-3 rounded-[22px] border bg-white p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.05)] transition ${
                                      checked
                                        ? "border-[#D1FAE5]"
                                        : entry.isDrug
                                        ? "border-[#FEE2E2]"
                                        : "border-white"
                                    }`}
                                  >
                                    <span
                                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                                        entry.isDrug ? "bg-[#FEF2F2]" : "bg-[#F4F7FB]"
                                      }`}
                                    >
                                      {entry.isDrug ? (
                                        <span className="text-[12px] font-black text-[#E11D48]">
                                          약
                                        </span>
                                      ) : ING_PILL_STYLES[entry.id] ? (
                                        <PillGraphic ingId={entry.id} size="sm" />
                                      ) : (
                                        <span className="text-[19px]">{entry.emoji}</span>
                                      )}
                                    </span>

                                    <div className="min-w-0 flex-1">
                                      <div
                                        className={`truncate text-[14px] font-black ${
                                          checked
                                            ? "text-[#9CA3AF] line-through"
                                            : "text-[#111827]"
                                        }`}
                                      >
                                        {entry.name}
                                      </div>
                                      <div className="mt-0.5 line-clamp-2 text-[11px] font-semibold leading-relaxed text-[#6B7280]">
                                        {entry.tip}
                                      </div>
                                      {entry.shiftedNote && (
                                        <div className="mt-1 inline-block rounded-md bg-[#FFFBEB] px-1.5 py-0.5 text-[10px] font-extrabold text-[#B45309]">
                                          ↪ {entry.shiftedNote}
                                        </div>
                                      )}
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        setCheckedTodayIds((prev) =>
                                          prev.includes(entry.id)
                                            ? prev.filter((x) => x !== entry.id)
                                            : [...prev, entry.id]
                                        )
                                      }
                                      aria-label="복용 체크"
                                      aria-pressed={checked}
                                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition active:scale-90 ${
                                        checked
                                          ? "bg-[#10B981] text-white shadow-[0_2px_8px_rgba(16,185,129,0.35)]"
                                          : "border border-[#E5E7EB] bg-white text-[#D1D5DB]"
                                      }`}
                                    >
                                      <Check className="h-4 w-4" strokeWidth={3} />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </section>
                        );
                      }
                    )}
                  </div>
                )}

                {/* 병용 주의 */}
                {combinedClock.warnings.length > 0 && (
                  <div className="mt-5 space-y-2.5">
                    {combinedClock.warnings.map((w, i) => (
                      <WarningCard
                        key={`${w.title}_${i}`}
                        title={w.title}
                        detail={w.detail}
                        severity={w.severity}
                      />
                    ))}
                  </div>
                )}

                {/* 복용 알림 */}
                <div
                  id="alin-alarm-card"
                  className="mt-4 rounded-[22px] border border-white bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.05)]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAF4FF] text-[#0284C7]">
                        <Bell className="h-4 w-4" strokeWidth={2.3} />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[12.5px] font-black text-[#111827]">
                          {alarmEnabled ? "복용 알림이 켜져 있어요" : "복용 알림 받기"}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] font-semibold text-[#6B7280]">
                          {alarmEnabled
                            ? `아침 ${alarmTimes.morning} · 점심 ${alarmTimes.lunch} · 저녁 ${alarmTimes.dinner}`
                            : "설정한 시간에 맞춰 알려드려요"}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (alarmEnabled) {
                          setAlarmEnabled(false);
                          setAlarmStatusMsg("복용 알림을 잠시 껐어요.");
                        } else {
                          handleEnableNotifications();
                        }
                      }}
                      className={`shrink-0 rounded-full px-3.5 py-2 text-[11.5px] font-black transition ${
                        alarmEnabled
                          ? "bg-[#F4F7FB] text-[#6B7280]"
                          : "bg-[#0284C7] text-white shadow-[0_4px_12px_rgba(2,132,199,0.22)]"
                      }`}
                    >
                      {alarmEnabled ? "끄기" : "켜기"}
                    </button>
                  </div>

                  {alarmEnabled && (
                    <div className="mt-3 grid grid-cols-4 gap-1.5 border-t border-[#F1F5F9] pt-3">
                      {(
                        [
                          ["morning", "아침"],
                          ["lunch", "점심"],
                          ["dinner", "저녁"],
                          ["bedtime", "취침"],
                        ] as const
                      ).map(([k, lbl]) => (
                        <label
                          key={k}
                          className="flex flex-col items-center rounded-xl bg-[#F7F9FC] px-1.5 py-2 text-center"
                        >
                          <span className="text-[10.5px] font-extrabold text-[#0284C7]">{lbl}</span>
                          <input
                            type="time"
                            value={alarmTimes[k]}
                            onChange={(e) =>
                              setAlarmTimes((prev) => ({ ...prev, [k]: e.target.value }))
                            }
                            className="mt-0.5 w-full bg-transparent text-center text-[10.5px] font-black text-[#374151] focus:outline-none"
                          />
                        </label>
                      ))}
                    </div>
                  )}

                  {alarmStatusMsg && (
                    <div className="mt-2.5 rounded-xl bg-[#EAF4FF] px-3 py-2 text-[11px] font-bold leading-relaxed text-[#0284C7]">
                      {alarmStatusMsg}
                    </div>
                  )}
                </div>

                {/* 카톡 공유 */}
                <div className="mt-2.5">
                  <KakaoShareRow onClick={handleShareKakaoReport} />
                  {shareToast && (
                    <div className="mt-2 rounded-2xl bg-[#EAF4FF] px-4 py-3 text-center text-[12px] font-extrabold leading-relaxed text-[#0369A1]">
                      {shareToast}
                    </div>
                  )}
                </div>

                <p className="mt-4 text-center text-[11px] font-semibold leading-relaxed text-[#9CA3AF]">
                  처방약 복용량과 정확한 복약 간격은
                  <br />
                  반드시 처방 의사·약사의 안내를 우선해 주세요.
                </p>
              </>
            )}

            {/* ============ WORKOUT ============ */}
            {routineTab === "workout" && (
              <>
                {showScheduleEditor && (
                  <div className="rounded-[24px] border border-white bg-white p-4 shadow-[0_4px_16px_rgba(15,23,42,0.06)]">
                    <div className="flex items-center justify-between">
                      <span className="text-[14px] font-black text-[#111827]">
                        운동 보충제 선택 ({workoutSelected.length}개)
                      </span>
                      <button
                        type="button"
                        onClick={() => setWorkoutSelected([])}
                        className="rounded-full bg-[#F4F7FB] px-3 py-1 text-[11.5px] font-extrabold text-[#6B7280]"
                      >
                        초기화
                      </button>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {WORKOUT_ITEMS.map((it) => {
                        const active = workoutSelected.includes(it.id);
                        const slotMeta = WORKOUT_SLOTS.find((s) => s.key === it.slot);
                        return (
                          <button
                            key={it.id}
                            type="button"
                            onClick={() =>
                              setWorkoutSelected((prev) =>
                                prev.includes(it.id)
                                  ? prev.filter((x) => x !== it.id)
                                  : [...prev, it.id]
                              )
                            }
                            className={`relative flex flex-col items-center rounded-2xl border p-2.5 text-center transition active:scale-[0.97] ${
                              active
                                ? "border-[#0284C7] bg-[#EAF4FF]"
                                : "border-[#EEF1F5] bg-white"
                            }`}
                          >
                            {active && (
                              <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#0284C7] text-[9px] font-black text-white">
                                ✓
                              </span>
                            )}
                            <span className="text-[19px]">{it.emoji}</span>
                            <span className="mt-1 line-clamp-1 text-[11px] font-black text-[#111827]">
                              {it.name}
                            </span>
                            <span className="mt-0.5 text-[9.5px] font-bold text-[#0284C7]">
                              {slotMeta?.shortLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowScheduleEditor(false)}
                      className="mt-3 w-full rounded-2xl bg-[#0284C7] py-3.5 text-[13.5px] font-black text-white"
                    >
                      선택 완료 · 운동 루틴 보기
                    </button>
                  </div>
                )}

                {!showScheduleEditor && (
                  <>
                    <div className="rounded-[24px] bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
                      <div className="flex items-center justify-between">
                        <span className="text-[13px] font-black text-[#111827]">운동 전후 타임라인</span>
                        <span className="rounded-full bg-[#EEF6FF] px-2 py-0.5 text-[10px] font-extrabold text-[#0284C7]">
                          프로틴 · 스포츠
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-4 gap-1.5">
                        {WORKOUT_SLOTS.map((slot) => {
                          const cnt = combinedWorkout[slot.key].length;
                          const active = activeWorkoutSlot === slot.key;
                          return (
                            <button
                              key={slot.key}
                              type="button"
                              onClick={() => setActiveWorkoutSlot(active ? "all" : slot.key)}
                              className={`rounded-xl px-1 py-2 text-center transition ${
                                active ? "bg-[#EAF4FF]" : "bg-[#F7F9FC]"
                              }`}
                            >
                              <div className="text-[10px] font-extrabold text-[#0284C7]">
                                {slot.shortLabel}
                              </div>
                              <div className="mt-0.5 text-[11px] font-black text-[#111827]">
                                {cnt > 0 ? `${cnt}개` : "없음"}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-3 space-y-2.5">
                      {WORKOUT_SLOTS.filter(
                        (s) => activeWorkoutSlot === "all" || s.key === activeWorkoutSlot
                      ).flatMap((slot) =>
                        combinedWorkout[slot.key].map((entry) => (
                          <RoutineRow
                            key={`${slot.key}_${entry.id}`}
                            slotLabel={slot.label}
                            name={entry.name}
                            tip={entry.tip}
                            emoji={entry.emoji}
                            checked={checkedTodayIds.includes(entry.id)}
                            accent="#0284C7"
                            onToggle={() =>
                              setCheckedTodayIds((prev) =>
                                prev.includes(entry.id)
                                  ? prev.filter((x) => x !== entry.id)
                                  : [...prev, entry.id]
                              )
                            }
                          />
                        ))
                      )}
                      {WORKOUT_SLOTS.every((s) => combinedWorkout[s.key].length === 0) && (
                        <div className="rounded-[22px] bg-white px-5 py-7 text-center text-[12.5px] font-bold leading-relaxed text-[#9CA3AF]">
                          운동 보충제를 고르면 타임라인이 만들어져요.
                        </div>
                      )}
                    </div>
                  </>
                )}
              </>
            )}

            {/* ============ DIET ============ */}
            {routineTab === "diet" && (
              <>
                {showScheduleEditor && (
                  <div className="rounded-[24px] border border-white bg-white p-4 shadow-[0_4px_16px_rgba(15,23,42,0.06)]">
                    <div className="flex items-center justify-between">
                      <span className="text-[14px] font-black text-[#111827]">
                        다이어트·식단 선택 ({dietSelected.length}개)
                      </span>
                      <button
                        type="button"
                        onClick={() => setDietSelected([])}
                        className="rounded-full bg-[#F4F7FB] px-3 py-1 text-[11.5px] font-extrabold text-[#6B7280]"
                      >
                        초기화
                      </button>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {DIET_ROUTINE_ITEMS.map((it) => {
                        const active = dietSelected.includes(it.id);
                        const slotMeta = DIET_SLOTS.find((s) => s.key === it.slot);
                        return (
                          <button
                            key={it.id}
                            type="button"
                            onClick={() =>
                              setDietSelected((prev) =>
                                prev.includes(it.id)
                                  ? prev.filter((x) => x !== it.id)
                                  : [...prev, it.id]
                              )
                            }
                            className={`relative flex flex-col items-center rounded-2xl border p-2.5 text-center transition active:scale-[0.97] ${
                              active
                                ? "border-[#0D9488] bg-[#E6FFFA]"
                                : "border-[#EEF1F5] bg-white"
                            }`}
                          >
                            {active && (
                              <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#0D9488] text-[9px] font-black text-white">
                                ✓
                              </span>
                            )}
                            <span className="text-[19px]">{it.emoji}</span>
                            <span className="mt-1 line-clamp-1 text-[11px] font-black text-[#111827]">
                              {it.name}
                            </span>
                            <span className="mt-0.5 text-[9.5px] font-bold text-[#0D9488]">
                              {slotMeta?.shortLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowScheduleEditor(false)}
                      className="mt-3 w-full rounded-2xl bg-[#0D9488] py-3.5 text-[13.5px] font-black text-white"
                    >
                      선택 완료 · 다이어트 루틴 보기
                    </button>
                  </div>
                )}

                {!showScheduleEditor && (
                  <>
                    <div className="rounded-[24px] bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
                      <div className="flex items-center justify-between">
                        <span className="text-[13px] font-black text-[#111827]">식단 · 다이어트 타임라인</span>
                        <span className="rounded-full bg-[#E6FFFA] px-2 py-0.5 text-[10px] font-extrabold text-[#0D9488]">
                          혈당 · 효소 · 포만감
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-4 gap-1.5">
                        {DIET_SLOTS.map((slot) => {
                          const cnt = combinedDiet[slot.key].length;
                          const active = activeDietSlot === slot.key;
                          return (
                            <button
                              key={slot.key}
                              type="button"
                              onClick={() => setActiveDietSlot(active ? "all" : slot.key)}
                              className={`rounded-xl px-1 py-2 text-center transition ${
                                active ? "bg-[#E6FFFA]" : "bg-[#F7F9FC]"
                              }`}
                            >
                              <div className="text-[10px] font-extrabold text-[#0D9488]">
                                {slot.shortLabel}
                              </div>
                              <div className="mt-0.5 text-[11px] font-black text-[#111827]">
                                {cnt > 0 ? `${cnt}개` : "없음"}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-3 space-y-2.5">
                      {DIET_SLOTS.filter(
                        (s) => activeDietSlot === "all" || s.key === activeDietSlot
                      ).flatMap((slot) =>
                        combinedDiet[slot.key].map((entry) => (
                          <RoutineRow
                            key={`${slot.key}_${entry.id}`}
                            slotLabel={slot.label}
                            name={entry.name}
                            tip={entry.tip}
                            emoji={entry.emoji}
                            checked={checkedTodayIds.includes(entry.id)}
                            accent="#0D9488"
                            onToggle={() =>
                              setCheckedTodayIds((prev) =>
                                prev.includes(entry.id)
                                  ? prev.filter((x) => x !== entry.id)
                                  : [...prev, entry.id]
                              )
                            }
                          />
                        ))
                      )}
                      {DIET_SLOTS.every((s) => combinedDiet[s.key].length === 0) && (
                        <div className="rounded-[22px] bg-white px-5 py-7 text-center text-[12.5px] font-bold leading-relaxed text-[#9CA3AF]">
                          다이어트 항목을 고르면 타임라인이 만들어져요.
                        </div>
                      )}
                    </div>
                  </>
                )}
              </>
            )}

            {/* 공유 & 안내 (운동/다이어트 탭) */}
            {routineTab !== "supplement" && (
              <div className="mt-4">
                <KakaoShareRow onClick={handleShareKakaoReport} />
                {shareToast && (
                  <div className="mt-2 rounded-2xl bg-[#EAF4FF] px-4 py-3 text-center text-[12px] font-extrabold leading-relaxed text-[#0369A1]">
                    {shareToast}
                  </div>
                )}
                <p className="mt-3 text-center text-[11px] font-semibold leading-relaxed text-[#9CA3AF]">
                  내 몸 상태에 맞게 섭취량과 수분 섭취를 함께 조절해 주세요.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ALIN BOTTOM TAB BAR (홈 · 1분 컨설팅 · 내 시간표 · 비교함) */}
      {showBottomNav && (
        <nav className="fixed bottom-0 left-1/2 z-30 grid w-full max-w-md -translate-x-1/2 grid-cols-4 border-t border-[#EAEFF4] bg-white/95 pb-2.5 pt-2 backdrop-blur">
          <button
            type="button"
            onClick={() => {
              setScreen("home");
              window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
            }}
            className={`flex flex-col items-center py-1 ${
              screen === "home" ? "text-[#0284C7]" : "text-[#9CA3AF]"
            }`}
          >
            <Home className="h-[21px] w-[21px]" strokeWidth={screen === "home" ? 2.5 : 1.9} />
            <span className="mt-1 text-[10.5px] font-extrabold">홈</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setScreen("consult");
              window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
            }}
            className={`flex flex-col items-center py-1 ${
              screen === "consult" || screen === "result" ? "text-[#0284C7]" : "text-[#9CA3AF]"
            }`}
          >
            <MessageCircle
              className="h-[21px] w-[21px]"
              strokeWidth={screen === "consult" || screen === "result" ? 2.5 : 1.9}
            />
            <span className="mt-1 text-[10.5px] font-extrabold">1분 컨설팅</span>
          </button>

          <button
            type="button"
            onClick={() => openScheduleScreen(screen)}
            className={`relative flex flex-col items-center py-1 ${
              screen === "schedule" ? "text-[#0284C7]" : "text-[#9CA3AF]"
            }`}
          >
            <CalendarDays
              className="h-[21px] w-[21px]"
              strokeWidth={screen === "schedule" ? 2.5 : 1.9}
            />
            {myCabinet.length > 0 && (
              <span className="absolute right-5 top-0 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#10B981] px-1 text-[9.5px] font-black text-white">
                {myCabinet.length}
              </span>
            )}
            <span className="mt-1 text-[10.5px] font-extrabold">내 시간표</span>
          </button>

          <button
            type="button"
            onClick={() => openCompareScreen(activeFloatingCmpCat)}
            className={`relative flex flex-col items-center py-1 ${
              screen === "compare" ? "text-[#0284C7]" : "text-[#9CA3AF]"
            }`}
          >
            <Scale className="h-[21px] w-[21px]" strokeWidth={screen === "compare" ? 2.5 : 1.9} />
            {totalCompareCount > 0 && (
              <span className="absolute right-5 top-0 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#0284C7] px-1 text-[9.5px] font-black text-white">
                {totalCompareCount}
              </span>
            )}
            <span className="mt-1 text-[10.5px] font-extrabold">비교함</span>
          </button>
        </nav>
      )}


      {/* TIMING COACHING POPUP (Triggered when adding to cabinet or checking lowest price) */}
      {timingPopupItem && (() => {
        const slotKey = inferTimeSlotFromTiming(timingPopupItem.item.timing);
        const slotMeta = getTimeSlotMeta(slotKey);
        return (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/55 backdrop-blur-[1px]"
            onClick={() => setTimingPopupItem(null)}
          >
            <div
              className="w-full max-w-md rounded-t-3xl bg-white px-5 pb-8 pt-4 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-slate-200" />
              <div className="flex items-center gap-3">
                <ProductThumb
                  brand={timingPopupItem.item.brand}
                  name={timingPopupItem.item.name}
                  icon={timingPopupItem.item.icon}
                  sizeClass="h-14 w-14 rounded-2xl text-2xl"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] font-extrabold text-[#0284C7]">
                    ✓ 내 약통에 담겼어요!
                  </div>
                  <div className="truncate text-[16px] font-black text-slate-900">
                    {timingPopupItem.item.brand} {timingPopupItem.item.name}
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-2xl bg-slate-900 p-4 text-white">
                <div className="text-[12px] font-extrabold text-sky-400">
                  ⏰ 이 제품은 언제 먹으면 좋을까요?
                </div>
                <div className="mt-1 text-[19px] font-black">
                  {slotMeta.emoji} [{slotMeta.label}]에 드세요!
                </div>
                <div className="mt-1 text-[13px] font-semibold text-sky-100">
                  {timingPopupItem.item.timing}
                </div>
              </div>

              <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 p-3.5">
                <div className="text-[12px] font-extrabold text-rose-600">
                  ⚠️ 꼭 확인할 주의 궁합
                </div>
                <div className="mt-1 text-[13px] font-bold text-rose-800">
                  {timingPopupItem.item.cautionPair}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setTimingPopupItem(null)}
                  className="rounded-2xl bg-slate-100 py-3.5 text-[14px] font-extrabold text-slate-700"
                >
                  계속 둘러보기
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const from = screen;
                    const cKey = timingPopupItem.cat;
                    const nextTab: RoutineTab =
                      cKey === "protein" ? "workout" : cKey === "diet" ? "diet" : "supplement";
                    setTimingPopupItem(null);
                    openScheduleScreen(from, nextTab);
                  }}
                  className="rounded-2xl bg-[#0284C7] py-3.5 text-[14px] font-black text-white shadow-md"
                >
                  ⏰ 복용 방법 보기 →
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 복용 방법 3단계 실제 앱 화면 가이드 슬라이드 팝업 */}
      {showScheduleGuide && (() => {
        const slides = [
          {
            step: 1,
            title: "오른쪽 위 [먹는 약 고르기]를 눌러요",
            sub: "영양제와 처방약을 톡톡 고르면 약통에 담겨요",
          },
          {
            step: 2,
            title: "언제 먹을지 시계로 한눈에 확인!",
            sub: "아침·점심·저녁·취침과 주의 간격이 자동 정리돼요",
          },
          {
            step: 3,
            title: "알림 켜고 카톡으로도 보내보세요",
            sub: "정해진 시간 알림과 내 카톡 리포트 전송까지 한 번에",
          },
        ];
        const curSlide = slides[guideSlide] || slides[0];
        const isLast = guideSlide === slides.length - 1;

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 px-4 backdrop-blur-[2px]"
            onClick={() => setShowScheduleGuide(false)}
          >
            <div
              className="relative w-full max-w-[352px] overflow-hidden rounded-[30px] bg-white px-5 pb-5 pt-5 text-center text-slate-900 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
              onTouchStart={(e) => {
                guideTouchX.current = e.touches[0]?.clientX ?? 0;
              }}
              onTouchEnd={(e) => {
                const endX = e.changedTouches[0]?.clientX ?? 0;
                const diff = guideTouchX.current - endX;
                if (diff > 40 && guideSlide < slides.length - 1) {
                  setGuideSlide((s) => s + 1);
                } else if (diff < -40 && guideSlide > 0) {
                  setGuideSlide((s) => s - 1);
                }
              }}
            >
              <button
                type="button"
                onClick={() => setShowScheduleGuide(false)}
                className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-sm font-black text-slate-400 hover:bg-slate-200 hover:text-slate-600"
                aria-label="닫기"
              >
                ✕
              </button>

              <div className="inline-flex items-center rounded-full bg-sky-50 px-3 py-1 text-[11px] font-black text-[#0284C7]">
                이용 방법 {guideSlide + 1} / 3
              </div>

              {/* Actual App Screen Mini-Capture Frame */}
              <div className="mt-3 overflow-hidden rounded-[22px] border-2 border-slate-200 bg-slate-50 p-3 text-left shadow-inner">
                {guideSlide === 0 && (
                  <div className="space-y-2.5">
                    {/* Mini Header mirroring real app */}
                    <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2 shadow-sm">
                      <span className="text-[14px] font-black text-slate-900">복용 방법</span>
                      <span className="relative inline-flex items-center gap-1 rounded-full bg-[#0284C7] px-2.5 py-1 text-[11px] font-black text-white ring-4 ring-sky-200">
                        <AlarmClock className="h-3 w-3" />
                        <span>먹는 약 고르기</span>
                        <span className="ml-0.5 text-[12px]">👆</span>
                      </span>
                    </div>
                    {/* Mini C-option Pill Tray */}
                    <div className="rounded-2xl bg-[#e0f2fe] p-2.5">
                      <div className="mb-1.5 flex items-center justify-between text-[10px] font-extrabold text-[#0284C7]">
                        <span>시간대별 자동 배정</span>
                        <span className="rounded-full bg-white px-2 py-0.5 text-slate-800">
                          4개 담김
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-1.5 text-center">
                        {[
                          { lbl: "아침", id: "probiotics" },
                          { lbl: "점심", id: "omega3" },
                          { lbl: "저녁", id: "milkthistle" },
                          { lbl: "취침", id: "magnesium" },
                        ].map((b) => (
                          <div
                            key={b.lbl}
                            className="flex flex-col items-center rounded-xl bg-[#dff1fe] py-1.5 shadow-inner"
                          >
                            <PillGraphic ingId={b.id} size="sm" />
                            <span className="mt-1 text-[10px] font-black text-slate-800">
                              {b.lbl}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                    {/* Mini 3-col cards */}
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: "probiotics", name: "유산균", on: true },
                        { id: "omega3", name: "오메가3", on: true },
                        { id: "iron", name: "철분", on: false },
                      ].map((c) => (
                        <div
                          key={c.id}
                          className={`flex flex-col items-center rounded-xl border bg-white py-2 ${
                            c.on ? "border-[#0284C7] ring-1 ring-[#0284C7]" : "border-slate-100"
                          }`}
                        >
                          <PillGraphic ingId={c.id} size="sm" />
                          <span className="mt-1 text-[10px] font-black text-slate-800">
                            {c.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {guideSlide === 1 && (
                  <div className="space-y-2.5">
                    {/* Mini 3-Tab Bar */}
                    <div className="grid grid-cols-3 gap-1 rounded-full bg-slate-200/70 p-0.5 text-center text-[10px] font-black">
                      <span className="rounded-full bg-[#0284C7] py-1 text-white">영양제</span>
                      <span className="py-1 text-slate-500">운동</span>
                      <span className="py-1 text-slate-500">다이어트</span>
                    </div>
                    {/* Mini Dark-Navy Glowing Clock */}
                    <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-br from-[#0a1931] to-[#0d2240] p-3 text-white">
                      <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-[3px] border-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.5)]">
                        <span className="text-[11px] font-black">오늘 4번</span>
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap gap-1 text-[9px] font-black text-slate-950">
                          <span className="rounded-full bg-[#67e8f9] px-2 py-0.5">아침</span>
                          <span className="rounded-full bg-[#fde68a] px-2 py-0.5">점심</span>
                          <span className="rounded-full bg-[#fda4af] px-2 py-0.5">저녁</span>
                          <span className="rounded-full bg-[#818cf8] px-2 py-0.5 text-white">취침</span>
                        </div>
                        <div className="text-[10px] font-semibold text-sky-200">
                          시간대를 누르면 해당 약만 보여요
                        </div>
                      </div>
                    </div>
                    {/* Mini Schedule Cards */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2 shadow-sm">
                        <span className="text-[11px] font-black text-slate-900">
                          🍱 점심 식후 - 오메가3
                        </span>
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0284C7] text-[10px] text-white">
                          ✓
                        </span>
                      </div>
                      <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-extrabold text-amber-900">
                        ⚠️ 철분 ↔ 마그네슘 2시간 간격 자동 분리
                      </div>
                    </div>
                  </div>
                )}

                {guideSlide === 2 && (
                  <div className="space-y-2.5">
                    {/* Mini Alarm Card */}
                    <div className="rounded-2xl border border-sky-200 bg-[#f0f9ff] p-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0284C7] text-white">
                            <Bell className="h-4 w-4" />
                          </span>
                          <div>
                            <div className="text-[11px] font-black text-slate-900">
                              정해진 시간에 알림 받기
                            </div>
                            <div className="text-[10px] font-semibold text-slate-500">
                              아침 08:30 · 점심 12:30 · 저녁 19:30
                            </div>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-full bg-[#0284C7] px-2.5 py-1 text-[10px] font-black text-white ring-4 ring-sky-200">
                          알림 켜기 👆
                        </span>
                      </div>
                    </div>

                    {/* Mini KakaoTalk Button */}
                    <div className="rounded-2xl bg-white p-2.5 shadow-sm">
                      <div className="mb-1.5 text-[10px] font-bold text-slate-400">
                        화면 맨 아래 공유 버튼
                      </div>
                      <div className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#FEE500] py-2.5 text-[12px] font-black text-[#191919]">
                        <MessageCircle className="h-3.5 w-3.5 fill-[#191919]" />
                        <span>카카오톡으로 복용 방법 보내기</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Crisp Title & Subtitle */}
              <h2 className="mt-4 text-[19px] font-black leading-[1.32] tracking-tight text-slate-900">
                {curSlide.title}
              </h2>
              <p className="mt-1 text-[13px] font-semibold text-slate-500">
                {curSlide.sub}
              </p>

              {/* Interactive Pagination Dots */}
              <div className="mt-4 flex items-center justify-center gap-2">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setGuideSlide(idx)}
                    aria-label={`${idx + 1}번 안내`}
                    className={`h-2 rounded-full transition-all ${
                      guideSlide === idx
                        ? "w-5 bg-[#0284C7]"
                        : "w-2 bg-slate-200 hover:bg-slate-300"
                    }`}
                  />
                ))}
              </div>

              {/* Action CTA */}
              <div className="mt-4">
                {!isLast ? (
                  <button
                    type="button"
                    onClick={() => setGuideSlide((s) => Math.min(slides.length - 1, s + 1))}
                    className="w-full rounded-full bg-[#0284C7] py-3.5 text-[15px] font-black text-white shadow-[0_8px_20px_rgba(2,132,199,0.28)] transition hover:bg-sky-700 active:scale-[0.98]"
                  >
                    다음 &gt;
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setShowScheduleGuide(false);
                      setShowScheduleEditor(true);
                      handleEnableNotifications();
                    }}
                    className="w-full rounded-full bg-[#0284C7] py-3.5 text-[15px] font-black text-white shadow-[0_8px_20px_rgba(2,132,199,0.3)] transition hover:bg-sky-700 active:scale-[0.98]"
                  >
                    먹는 약 고르고 알림 켜기 &gt;
                  </button>
                )}

                <button
                  type="button"
                  onClick={dismissScheduleGuideToday}
                  className="mt-2.5 w-full py-1 text-center text-[12px] font-semibold text-slate-400 hover:text-slate-600"
                >
                  오늘 하루 보지 않기
                </button>
              </div>
            </div>
          </div>
        );
      })()}

            {/* 2안: 하단 앱 종료 확인 시트 */}
      {showExitSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[1px]"
          onClick={() => {
            setShowExitSheet(false);
            if (typeof window !== "undefined") {
              window.history.pushState({ beforeGuard: "active" }, "");
            }
          }}
        >
          <div
            className="w-full max-w-md rounded-t-3xl bg-white px-6 pb-8 pt-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-slate-200" />
            <h2 className="text-[19px] font-black text-slate-900">알린을 종료할까요?</h2>
            <p className="mt-1.5 text-[14px] font-medium text-slate-500">
              진단 결과, 비교함, 내 복용 방법은 안전하게 저장돼요.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowExitSheet(false);
                  if (typeof window !== "undefined") {
                    window.history.back();
                    try {
                      window.close();
                    } catch {}
                  }
                }}
                className="rounded-2xl bg-slate-100 py-3.5 text-[14px] font-extrabold text-slate-600 hover:bg-slate-200"
              >
                종료하기
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowExitSheet(false);
                  if (typeof window !== "undefined") {
                    window.history.pushState({ beforeGuard: "active" }, "");
                  }
                }}
                className="rounded-2xl bg-[#0284C7] py-3.5 text-[14px] font-black text-white shadow-md hover:bg-sky-700"
              >
                계속 보기
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
