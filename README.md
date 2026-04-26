# FinReport — 재무보고 자동화 시스템

전북에너지서비스 월별 실적 분석 자동화 대시보드

## 로컬 실행

```bash
# 1. 의존성 설치
npm install

# 2. 개발 서버 시작
npm run dev

# 3. 브라우저에서 열기
http://localhost:3000
```

## Vercel 배포

```bash
# Vercel CLI 설치
npm i -g vercel

# 배포
vercel
```

또는 GitHub에 push 후 vercel.com에서 Import Project 선택

## Replit 배포

1. replit.com 접속 → New Repl → Import from GitHub
2. Run 버튼 클릭 (자동으로 `npm run dev` 실행)

## 기술 스택

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Recharts

## 화면 구성

| 메뉴 | 설명 |
|------|------|
| 대시보드 | 당월/누적 IS, KPI 카드, 차트, Excel 내보내기 |
| 데이터 업로드 | CSV/Excel 파싱, 검증, DB 저장 |
| 업로드 로그 | 이력 조회, 원천 데이터 레코드 확인 |
| 검증 및 매핑 | 자동/수동 매핑, 이상 징후 경고 |
| 설정 | 매핑 규칙, 임계치, 템플릿 관리 |

## 향후 확장

- Supabase 실제 연동 (`lib/supabase.ts` 교체)
- SAP 직접 연동 API
- PDF 출력 (react-pdf)
- AI 자동 코멘트 (Anthropic API)
