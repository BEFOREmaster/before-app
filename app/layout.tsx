import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "알린 (ALIN) — 지금 먹는 영양제, 같이 먹어도 될까요?",
  description:
    "1분 AI 영양제 정리. 건강기능식품·기초 비타민·프로틴·다이어트 200+종 성분·함량 비교, 맞춤 TOP 5, 하루 섭취 시간표와 병용 주의까지 한 번에 확인하세요.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "알린",
  },
};

export const viewport: Viewport = {
  themeColor: "#0284c7",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
      </head>
      <body className="min-h-screen bg-[#F4F6F9] text-[#111827] antialiased selection:bg-sky-500/15">
        {children}
      </body>
    </html>
  );
}
