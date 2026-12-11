import { AlertTriangle, Check, ChevronRight, Sparkles } from "lucide-react";

/* ------------------------------------------------------------------ */
/*  ALIN (알린) 공통 미니멀 UI 조각                                    */
/*  토스/애플헬스 톤: #F4F6F9 배경 · 흰 카드 · #111827 타이포 · #0284C7 */
/* ------------------------------------------------------------------ */

/** 성분·함량 팩트 뱃지 (화해 스타일) */
export function FactBadge({ label }: { label: string }) {
  return (
    <span className="flex h-full min-w-0 flex-1 items-start gap-1 overflow-hidden rounded-xl bg-[#F4F7FB] px-2 py-1">
      <span className="mt-[3.5px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#0284C7]" />
      <span className="line-clamp-2 text-[9.5px] font-extrabold leading-[1.3] text-[#374151]">
        {label}
      </span>
    </span>
  );
}

/** 히어로 카드 속 섭취 시간표 클립보드 일러스트 */
export function HeroClipboard() {
  const rows = [
    { label: "아침", y: 34, color: "#FBBF24" },
    { label: "점심", y: 54, color: "#38BDF8" },
    { label: "저녁", y: 74, color: "#FBBF24" },
    { label: "취침", y: 94, color: "#818CF8" },
  ];
  return (
    <svg
      width="124"
      height="158"
      viewBox="0 0 124 158"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none"
    >
      <defs>
        <linearGradient id="alinClip" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E6F0FB" />
        </linearGradient>
        <linearGradient id="alinShield" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <filter id="alinSoft" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#0F172A" floodOpacity="0.12" />
        </filter>
      </defs>

      <g transform="rotate(7 62 82)" filter="url(#alinSoft)">
        {/* 뒤판 */}
        <rect x="10" y="20" width="84" height="112" rx="14" fill="#A9CFF2" opacity="0.55" />
        {/* 본체 */}
        <rect x="14" y="14" width="84" height="112" rx="14" fill="url(#alinClip)" stroke="#BFDBFE" />
        {/* 상단 클립 */}
        <rect x="44" y="6" width="24" height="14" rx="6" fill="#3B82F6" />
        <rect x="48" y="9" width="16" height="3.5" rx="1.75" fill="#BFDBFE" />
        {/* 행 */}
        {rows.map((r) => (
          <g key={r.label}>
            <rect x="22" y={r.y} width="68" height="15" rx="5" fill="#F8FAFC" stroke="#E2E8F0" />
            <text x="28" y={r.y + 10.4} fontSize="7.4" fontWeight="700" fill="#64748B">
              {r.label}
            </text>
            <ellipse cx="68" cy={r.y + 7.5} rx="5" ry="3" fill={r.color} opacity="0.95" />
            <ellipse cx="80" cy={r.y + 7.5} rx="4" ry="2.6" fill="#FFFFFF" stroke="#CBD5E1" />
          </g>
        ))}
      </g>

      {/* 방패 체크 */}
      <g filter="url(#alinSoft)">
        <path
          d="M78 108 L108 108 L108 128 C108 142 94 150 93 150 C92 150 78 142 78 128 Z"
          fill="url(#alinShield)"
        />
        <path
          d="M86 127 L92 134 L101 121"
          stroke="#FFFFFF"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </g>
    </svg>
  );
}

/** 컴플리트 카운트 뱃지 */
export function CompleteBadge({ done, total }: { done: number; total: number }) {
  return (
    <span className="shrink-0 rounded-full bg-[#ECFDF5] px-3 py-1.5 text-[12.5px] font-black text-[#10B981]">
      {done} / {total} 완료
    </span>
  );
}

/** 앰버 병용 주의 카드 */
export function WarningCard({
  title,
  detail,
  severity,
}: {
  title: string;
  detail: string;
  severity: "danger" | "warn" | "info";
}) {
  const tone =
    severity === "danger"
      ? { bg: "bg-[#FEF2F2]", border: "border-[#FECACA]", text: "text-[#B91C1C]", chip: "bg-[#FEE2E2]" }
      : severity === "info"
      ? { bg: "bg-[#EFF6FF]", border: "border-[#DBEAFE]", text: "text-[#1D4ED8]", chip: "bg-[#DBEAFE]" }
      : { bg: "bg-[#FFFBEB]", border: "border-[#FDE68A]", text: "text-[#B45309]", chip: "bg-[#FDE68A]" };
  return (
    <div className={`flex gap-3 rounded-[22px] border ${tone.border} ${tone.bg} p-4`}>
      <span
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${tone.chip} ${tone.text}`}
      >
        <AlertTriangle className="h-4 w-4" strokeWidth={2.4} />
      </span>
      <div className="min-w-0">
        <div className={`text-[12.5px] font-black leading-snug ${tone.text}`}>병용 주의 · {title}</div>
        <p className={`mt-1 text-[11.5px] font-semibold leading-relaxed ${tone.text} opacity-80`}>
          {detail}
        </p>
      </div>
    </div>
  );
}

/** 운동/다이어트 루틴 체크 카드 */
export function RoutineRow({
  slotLabel,
  name,
  tip,
  emoji,
  checked,
  accent,
  onToggle,
}: {
  slotLabel: string;
  name: string;
  tip: string;
  emoji: string;
  checked: boolean;
  accent: string;
  onToggle: () => void;
}) {
  return (
    <div
      className={`flex items-center gap-3 rounded-[22px] border bg-white p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.05)] ${
        checked ? "border-[#D1FAE5]" : "border-white"
      }`}
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F4F7FB] text-[20px]">
        {emoji}
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-extrabold" style={{ color: accent }}>
          {slotLabel}
        </div>
        <div
          className={`mt-0.5 truncate text-[14.5px] font-black ${
            checked ? "text-[#9CA3AF] line-through" : "text-[#111827]"
          }`}
        >
          {name}
        </div>
        <div className="mt-0.5 line-clamp-2 text-[11.5px] font-semibold leading-relaxed text-[#6B7280]">
          {tip}
        </div>
      </div>
      <button
        type="button"
        onClick={onToggle}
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
}

/** 카톡 공유 행 */
export function KakaoShareRow({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-[22px] border border-white bg-white px-4 py-3.5 text-left shadow-[0_2px_10px_rgba(15,23,42,0.05)] transition active:scale-[0.99]"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#FEE500] text-[9px] font-black tracking-tight text-[#191919]">
        TALK
      </span>
      <span className="flex-1 text-[14px] font-black text-[#111827]">카톡으로 시간표 공유</span>
      <ChevronRight className="h-4 w-4 text-[#9CA3AF]" strokeWidth={2.4} />
    </button>
  );
}

/** 섹션 타이틀 + 더보기 */
export function SectionTitle({
  title,
  actionLabel,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="flex items-center gap-1.5 text-[17px] font-black tracking-tight text-[#111827]">
        {title}
      </h2>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="flex items-center gap-0.5 text-[12px] font-extrabold text-[#9CA3AF]"
        >
          {actionLabel}
          <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.4} />
        </button>
      )}
    </div>
  );
}

/** 1분 AI 정리 뱃지 */
export function AiPill({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[11.5px] font-extrabold text-[#0284C7] shadow-[0_2px_8px_rgba(2,132,199,0.10)]">
      <Sparkles className="h-3.5 w-3.5" strokeWidth={2.4} />
      {label}
    </span>
  );
}
