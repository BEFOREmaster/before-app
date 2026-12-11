import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="mx-auto min-h-screen max-w-xl bg-[#F4F6F9] px-5 py-10 text-[#111827]">
      <Link href="/" className="text-xs font-bold text-[#0284C7]">
        ← 알린 (ALIN)으로 돌아가기
      </Link>
      <h1 className="mt-4 text-2xl font-black">알린 (ALIN) 개인정보처리방침</h1>
      <p className="mt-2 text-xs text-[#6B7280]">시행일: 2026년 11월 25일</p>

      <section className="mt-6 space-y-4 rounded-3xl border border-white bg-white p-5 text-sm leading-relaxed shadow-[0_4px_16px_rgba(15,23,42,0.05)]">
        <div>
          <h2 className="font-extrabold">1. 수집하는 개인정보 항목</h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            알린 (ALIN)은 별도의 회원가입 없이 이용할 수 있는 무료 영양제·식단 성분 분석 및 섭취
            시간표 서비스입니다. 이름, 전화번호, 이메일 등 개인을 식별할 수 있는 정보를 수집하지
            않습니다.
          </p>
        </div>
        <div>
          <h2 className="font-extrabold">2. 기기 내 저장 정보</h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            최근 검색한 품목 기록과 내 약통·섭취 시간표 설정은 사용자 편의를 위해 사용자 기기
            브라우저 저장소(localStorage)에만 보관되며 외부 서버로 개인 프로필화하여 전송되지
            않습니다.
          </p>
        </div>
        <div>
          <h2 className="font-extrabold">3. 외부 링크 안내</h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            앱 내 유튜브, 네이버 쇼핑, 쿠팡 등 외부 사이트 이동 시 해당 플랫폼의
            개인정보처리방침이 적용됩니다.
          </p>
        </div>
        <div>
          <h2 className="font-extrabold">4. 문의처</h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            서비스 및 개인정보 관련 문의: lyk0743@gmail.com
          </p>
        </div>
      </section>
    </main>
  );
}
