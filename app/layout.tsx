import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FinReport - 재무보고 자동화",
  description: "전북에너지서비스 재무보고 자동화 시스템",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
