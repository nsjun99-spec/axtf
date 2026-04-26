"use client";
import React, { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, LineChart, Line,
} from "recharts";

// ---- META -------------------------------------------------------
const META = { company: "전북에너지서비스", author: "홍수삼" };

// ---- IS 누적 데이터 (단위: 백만원 / 판매량: 천m3) ---------------
const RAW_CUMUL = [
  { section:"판매량",    label:"가정용",                   cy:1842,  py:1790,  isSub:true },
  { section:"판매량",    label:"영업무용",                  cy:312,   py:298,   isSub:true },
  { section:"판매량",    label:"산업용",                    cy:4210,  py:3980,  isSub:true },
  { section:"판매량",    label:"수송용",                    cy:88,    py:95,    isSub:true },
  { section:"판매량",    label:"열병합용",                  cy:622,   py:588,   isSub:true },
  { section:"판매량",    label:"연료전지",                  cy:74,    py:68,    isSub:true },
  { section:"판매량",    label:"합 계",                     cy:7148,  py:6819,  isTotal:true },
  { section:"판매량",    label:"기타판매량",                 cy:203,   py:189,   isGray:true },
  { section:"매출총이익", label:"매 출 액",                  cy:28450, py:26980, isBold:true },
  { section:"매출총이익", label:"도시가스 판매량이익", note:"순수 도시가스 판매량 매출총이익",        cy:4120,  py:3890,  isSub:true },
  { section:"매출총이익", label:"도시가스 기타판매량", note:"기타판매량 금액 = (용도별판매량 - 용도별인수량) x 용도별 도매단가",        cy:310,   py:288,   isSub:true },
  { section:"매출총이익", label:"도시가스 기타매출총액", note:"공사부담금이연수익, 계량기교체수익/비용, 수수료/임대수익 등",      cy:180,   py:165,   isSub:true },
  { section:"매출총이익", label:"기타총이익(신규사업,집단E)", note:"신규사업(태양광,ESS,스팀,바이오가스 등), 집단에너지", cy:95,    py:78,    isSub:true },
  { section:"매출총이익", label:"소 계",                     cy:4705,  py:4421,  isTotal:true },
  { section:"관관비",    label:"급여",                       cy:820,   py:798,   isSub:true },
  { section:"관관비",    label:"상여",                       cy:120,   py:110,   isSub:true },
  { section:"관관비",    label:"제수당",                     cy:88,    py:82,    isSub:true },
  { section:"관관비",    label:"퇴직급여/장기종업원급여",     cy:145,   py:138,   isSub:true },
  { section:"관관비",    label:"인건비 소계",                 cy:1173,  py:1128,  isSubTotal:true },
  { section:"관관비",    label:"고객센터(LSC)",               cy:312,   py:298,   isSub:true },
  { section:"관관비",    label:"SLA/IT",                     cy:188,   py:175,   isSub:true },
  { section:"관관비",    label:"콜센터/타센터",               cy:95,    py:88,    isSub:true },
  { section:"관관비",    label:"기타지급수수료",              cy:142,   py:130,   isSub:true },
  { section:"관관비",    label:"수수료 소계",                 cy:737,   py:691,   isSubTotal:true },
  { section:"관관비",    label:"감가상각비", note:"무형자산상각비 포함, 사용권자산 제외(기타판관비로 금액 기입)",                  cy:215,   py:208,   isSub:true },
  { section:"관관비",    label:"복리후생비",                  cy:78,    py:72,    isSub:true },
  { section:"관관비",    label:"세금과공과",                  cy:62,    py:58,    isSub:true },
  { section:"관관비",    label:"기타관관비",                  cy:188,   py:172,   isSub:true },
  { section:"관관비",    label:"기타 소계",                   cy:543,   py:510,   isSubTotal:true },
  { section:"관관비",    label:"전체 관관비 소계",            cy:2453,  py:2329,  isTotal:true },
  { section:"기타손익",  label:"영업이익",                   cy:2252,  py:2092,  isBold:true },
  { section:"기타손익",  label:"기타수익",                   cy:88,    py:72,    isSub:true },
  { section:"기타손익",  label:"기타비용",                   cy:42,    py:38,    isSub:true },
  { section:"기타손익",  label:"기타손익 소계",              cy:46,    py:34,    isTotal:true },
  { section:"금융손익",  label:"순수입이자", note:"금융수익: 예금이자수익 / 금융비용: 리스부채이자비용(태양광, 리스차량)",                 cy:32,    py:28,    isSub:true },
  { section:"금융손익",  label:"기 타",                      cy:8,     py:6,     isSub:true },
  { section:"금융손익",  label:"금융손익 소계",              cy:40,    py:34,    isTotal:true },
  { section:"결산",      label:"세 전 이 익",               cy:2338,  py:2160,  isHighlight:true },
  { section:"결산",      label:"법 인 세",                  cy:512,   py:475,   isSub:true },
  { section:"결산",      label:"당기순이익",                 cy:1826,  py:1685,  isFinal:true },
];

// ---- 당월 IS (누적 대비 약 48%) ----------------------------------
const RAW_MONTHLY = RAW_CUMUL.map(r => ({
  ...r,
  cy: r.cy ? Math.round(r.cy * 0.478) : null,
  py: r.py ? Math.round(r.py * 0.469) : null,
}));
const setM = (arr: Array<{ label: string; [key: string]: any }>, label: string, cy: number, py: number) => {
  const i = arr.findIndex(r => r.label === label);
  if (i >= 0) { arr[i] = { ...arr[i], cy, py }; }
};
setM(RAW_MONTHLY, "매 출 액", 14380, 13620);
setM(RAW_MONTHLY, "영업이익", 1142, 1058);
setM(RAW_MONTHLY, "세 전 이 익", 1185, 1092);
setM(RAW_MONTHLY, "당기순이익", 925, 852);
setM(RAW_MONTHLY, "합 계", 3612, 3445);
setM(RAW_MONTHLY, "전체 관관비 소계", 1238, 1178);

// ---- 월별 데이터 옵션 -------------------------------------------
const MONTH_OPTIONS = ["202602","202601","202512","202511","202510","202509"];
const fmtMonthFull = (ym: string): string => `${ym.slice(0,4)}년 ${parseInt(ym.slice(4))}월`;
const fmtMonthShort = (ym: string): string => `${ym.slice(2,4)}년 ${parseInt(ym.slice(4))}월`;

const buildMonthData = (base: Row[], ym: string): Row[] => {
  const base_ym = "202602";
  if (ym === base_ym) return base;
  const diff = (parseInt(ym.slice(0,4)) * 12 + parseInt(ym.slice(4))) -
               (parseInt(base_ym.slice(0,4)) * 12 + parseInt(base_ym.slice(4)));
  const ratio = 1 + diff * 0.022;
  return base.map(r => ({
    ...r,
    cy: r.cy ? Math.round(r.cy * ratio) : null,
    py: r.py ? Math.round(r.py * ratio * 0.96) : null,
  }));
};

// ---- 유틸 -------------------------------------------------------
const fmtNum = (v: any): number | null => {
  const n = Number(v);
  if (v === null || v === undefined || v === "" || isNaN(n)) return null;
  return n;
};
const FmtCell = ({ v, white }: { v: any; white?: boolean }) => {
  const n = fmtNum(v);
  if (n === null) return <span className="text-gray-300">-</span>;
  const neg = n < 0;
  return (
    <span className={`tabular-nums ${neg ? "text-red-500" : white ? "text-white" : ""}`}>
      {neg ? "(" + Math.abs(n).toLocaleString("ko-KR") + ")" : n.toLocaleString("ko-KR")}
    </span>
  );
};
const DiffTd = ({ cy, py, white }: { cy: any; py: any; white?: boolean }) => {
  const a = fmtNum(cy), b = fmtNum(py);
  if (a === null || b === null) return <td className="px-2 py-1.5 text-center text-gray-200 text-xs">-</td>;
  const d = a - b;
  const p = ((d / Math.abs(b)) * 100).toFixed(1);
  const up = d >= 0;
  return (
    <td className={`px-2 py-1.5 text-right text-xs tabular-nums ${white ? "text-blue-200" : up ? "text-blue-600" : "text-red-500"}`}>
      <div className="font-semibold">{up ? "+" : ""}{d.toLocaleString("ko-KR")}</div>
      <div className="opacity-70 text-[10px]">{up ? "+" : ""}{p}%</div>
    </td>
  );
};

// ---- 섹션 색상 --------------------------------------------------
const SEC: { [key: string]: { bg: string; label: string } } = {
  "판매량":    { bg:"bg-slate-600",  label:"판매량" },
  "매출총이익":{ bg:"bg-blue-700",   label:"매출총이익" },
  "관관비":    { bg:"bg-indigo-700", label:"관관비" },
  "기타손익":  { bg:"bg-teal-700",   label:"기타손익" },
  "금융손익":  { bg:"bg-violet-700", label:"금융손익" },
  "결산":      { bg:"bg-amber-700",  label:"결산" },
};

type Row = { [key: string]: any; section: string; label: string; cy?: number | null; py?: number | null; note?: string; isFinal?: boolean; isHighlight?: boolean; isTotal?: boolean; isSubTotal?: boolean; isBold?: boolean; isGray?: boolean; isSub?: boolean };

// ---- IS 테이블 --------------------------------------------------
const ISTable = ({ data, cyLabel, pyLabel }: { data: Row[]; cyLabel: string; pyLabel: string }) => {
  const secRowSpan: { [key: string]: number } = {};
  data.forEach(r => { secRowSpan[r.section] = (secRowSpan[r.section] || 0) + 1; });
  const secRendered: { [key: string]: boolean } = {};
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs border-collapse">
        <colgroup>
          <col className="w-8" /><col className="w-48" />
          <col className="w-28" /><col className="w-28" />
          <col className="w-24" /><col />
        </colgroup>
        <thead>
          <tr className="bg-slate-800 text-white">
            <th className="px-2 py-2 text-center font-medium border-r border-slate-600 text-[11px]">구분</th>
            <th className="px-3 py-2 text-left font-medium border-r border-slate-600 text-[11px]">항 목</th>
            <th className="px-2 py-2 text-right font-medium border-r border-slate-600 text-[11px]">{cyLabel}</th>
            <th className="px-2 py-2 text-right font-medium border-r border-slate-600 text-[11px]">{pyLabel}</th>
            <th className="px-2 py-2 text-center font-medium border-r border-slate-600 text-[11px]">차 이</th>
            <th className="px-3 py-2 text-left font-medium text-[11px]">주요 증감 내역</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => {
            const showSec = !secRendered[row.section];
            if (showSec) secRendered[row.section] = true;
            const sec = SEC[row.section] || { bg:"bg-slate-600", label:row.section };
            const rowCls =
              row.isFinal      ? "bg-slate-800 text-white" :
              row.isHighlight  ? "bg-amber-50" :
              row.isTotal      ? "bg-blue-50 font-semibold" :
              row.isSubTotal   ? "bg-slate-50 font-medium" :
              row.isBold       ? "bg-slate-50" :
              row.isGray       ? "bg-yellow-50" :
              "bg-white hover:bg-blue-50/30";
            return (
              <tr key={i} className={`${rowCls} border-b border-gray-100 transition-colors`}>
                {showSec && (
                  <td rowSpan={secRowSpan[row.section]}
                    className={`${sec.bg} text-white text-center align-middle border-r border-white/20 p-0`}
                    style={{ writingMode:"vertical-rl", textOrientation:"mixed" }}>
                    <div className="flex items-center justify-center h-full py-2 text-[10px] font-semibold tracking-widest" style={{ minHeight:32 }}>
                      {sec.label}
                    </div>
                  </td>
                )}
                <td className={`px-3 py-1.5 border-r border-gray-100 ${row.isSub ? "pl-6" : ""}
                  ${row.isFinal ? "text-white font-bold" :
                    row.isHighlight ? "text-amber-800 font-bold" :
                    row.isTotal || row.isSubTotal ? "text-gray-700 font-semibold" :
                    row.isBold ? "text-gray-800 font-semibold" : "text-gray-600"}`}>
                  {row.label}
                </td>
                <td className={`px-2 py-1.5 text-right border-r border-gray-100
                  ${row.isFinal ? "text-white font-bold" :
                    row.isHighlight ? "text-amber-800 font-bold" :
                    row.isTotal || row.isSubTotal ? "font-semibold text-gray-800" : "text-gray-700"}`}>
                  <FmtCell v={row.cy} white={row.isFinal} />
                </td>
                <td className={`px-2 py-1.5 text-right border-r border-gray-100 ${row.isFinal ? "text-blue-200" : "text-gray-400"}`}>
                  <FmtCell v={row.py} />
                </td>
                <DiffTd cy={row.cy} py={row.py} white={row.isFinal} />
                <td className="px-3 py-1.5 text-gray-400 text-[10px] leading-relaxed max-w-xs">{row.note || ""}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

// ---- 차트 -------------------------------------------------------
const CHART_KEYS = [
  { key:"매 출 액",        label:"매출액" },
  { key:"전체 관관비 소계",label:"관관비" },
  { key:"영업이익",        label:"영업이익" },
  { key:"세 전 이 익",    label:"세전이익" },
  { key:"당기순이익",      label:"당기순이익" },
];
const buildChart = (data: Row[]) =>
  CHART_KEYS.map(({ key, label }) => {
    const r = data.find(x => x.label === key);
    return { name: label, cy: r?.cy || 0, py: r?.py || 0 };
  });

const TTip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value?: number; name?: string; color?: string }>; label?: string }) => {
  if (!active || !payload?.length) return null;
  const d = (payload[0]?.value || 0) - (payload[1]?.value || 0);
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow p-2.5 text-xs">
      <p className="font-semibold text-gray-700 mb-1.5">{label}</p>
      {payload.map((p, i) => {
        const value = p.value ?? 0;
        return <p key={i} style={{ color: p.color }}>{p.name}: <b>{value.toLocaleString("ko-KR")}</b></p>;
      })}
      <p className={`mt-1 font-bold ${d >= 0 ? "text-blue-600" : "text-red-500"}`}>
        차이: {d >= 0 ? "+" : ""}{d.toLocaleString("ko-KR")}
      </p>
    </div>
  );
};

// ---- KPI 카드 ---------------------------------------------------
const Kpi = ({ label, cy, py, accent }: { label: string; cy?: number | null; py?: number | null; accent?: boolean }) => {
  const d = cy && py ? cy - py : null;
  const p = d !== null && typeof py === "number" ? ((d / Math.abs(py)) * 100).toFixed(1) : null;
  const up = d !== null && d >= 0;
  return (
    <div className={`rounded-xl p-4 border ${accent ? "bg-slate-800 border-slate-700" : "bg-white border-gray-200"}`}>
      <p className={`text-xs mb-1 ${accent ? "text-slate-400" : "text-gray-400"}`}>{label}</p>
      <p className={`text-lg font-bold tabular-nums ${accent ? "text-white" : "text-gray-900"}`}>
        {cy ? cy.toLocaleString("ko-KR") : "-"}
        <span className={`text-xs font-normal ml-1 ${accent ? "text-slate-500" : "text-gray-400"}`}>백만원</span>
      </p>
      {d !== null && (
        <p className={`text-xs font-semibold mt-0.5 ${up ? "text-emerald-400" : "text-red-400"}`}>
          {up ? "+" : ""}{d.toLocaleString("ko-KR")} ({up ? "+" : ""}{p}%) vs 전년
        </p>
      )}
      {py && <p className={`text-[10px] mt-0.5 ${accent ? "text-slate-500" : "text-gray-400"}`}>전년: {py.toLocaleString("ko-KR")}</p>}
    </div>
  );
};

// ---- 사이드바 ---------------------------------------------------
const NAV = [
  { id:"dashboard", icon:"*", label:"대시보드" },
  { id:"upload",    icon:"^", label:"데이터 업로드" },
  { id:"logs",      icon:"#", label:"업로드 로그" },
  { id:"mapping",   icon:"~", label:"검증 및 매핑" },
  { id:"settings",  icon:"@", label:"설정" },
];
const Sidebar = ({ page, setPage }: { page: string; setPage: (value: string) => void }) => (
  <aside className="w-52 min-h-screen bg-slate-900 flex flex-col flex-shrink-0">
    <div className="px-4 py-5 border-b border-slate-700">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-blue-500 flex items-center justify-center text-white text-sm font-bold">F</div>
        <div>
          <div className="text-white text-sm font-semibold">FinReport</div>
          <div className="text-slate-500 text-[10px]">재무보고 자동화</div>
        </div>
      </div>
    </div>
    <nav className="flex-1 py-3 px-2">
      {NAV.map(n => (
        <button key={n.id} onClick={() => setPage(n.id)}
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm mb-0.5 text-left transition-all
            ${page === n.id ? "bg-blue-600 text-white font-medium" : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"}`}>
          <span className="w-4 text-center">{n.icon}</span>{n.label}
        </button>
      ))}
    </nav>
    <div className="px-4 py-4 border-t border-slate-700">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 text-xs font-bold">홍</div>
        <div>
          <div className="text-slate-300 text-xs">{META.author}</div>
          <div className="text-slate-600 text-[10px]">{META.company}</div>
        </div>
      </div>
    </div>
  </aside>
);

// ---- CSV 다운로드 유틸 ------------------------------------------
const downloadCSV = (rows, filename) => {
  const bom = "\uFEFF";
  const body = rows.map(r =>
    r.map(c => (typeof c === "string" && c.includes(",")) ? '"' + c + '"' : c).join(",")
  ).join("\n");
  const blob = new Blob([bom + body], { type:"text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
};

// ---- 대시보드 ---------------------------------------------------
const Dashboard = () => {
  const [tab, setTab] = useState("monthly");
  const [chartType, setChartType] = useState("bar");
  const [selMonth, setSelMonth] = useState("202602");

  const yr   = selMonth.slice(2, 4);
  const mon  = parseInt(selMonth.slice(4)) + "월";
  const pyYr = String(parseInt(selMonth.slice(0, 4)) - 1).slice(2);

  const baseCumul   = buildMonthData(RAW_CUMUL,   selMonth);
  const baseMonthly = buildMonthData(RAW_MONTHLY, selMonth);
  const data = tab === "cumul" ? baseCumul : baseMonthly;
  const cyLabel = tab === "cumul" ? "'" + yr + "년 " + mon + " 누적" : "'" + yr + "년 " + mon + " 당월";
  const pyLabel = tab === "cumul" ? "'" + pyYr + "년 " + mon + " 누적" : "'" + pyYr + "년 " + mon + " 당월";
  const g = (label) => data.find(r => r.label === label);
  const chartData = buildChart(data);

  const downloadIS = () => {
    const rows = [
      ["구분", "항목", cyLabel, pyLabel, "차이", "증감률(%)"],
      ...data.map(r => {
        const d = (r.cy && r.py) ? r.cy - r.py : "";
        const p = (r.cy && r.py) ? ((r.cy - r.py) / Math.abs(r.py) * 100).toFixed(1) : "";
        return [r.section, r.label, r.cy ?? "", r.py ?? "", d, p];
      }),
    ];
    downloadCSV(rows, "IS_" + (tab === "cumul" ? "누적" : "당월") + "_" + selMonth + ".csv");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between bg-white border border-gray-200 rounded-xl px-5 py-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-base font-bold text-gray-900">
              {fmtMonthShort(selMonth)} 실적 분석 양식 (당월 전년비교)
            </h1>
            <select value={selMonth} onChange={e => setSelMonth(e.target.value)}
              className="text-xs border border-gray-300 rounded-lg px-2 py-1.5 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500">
              {MONTH_OPTIONS.map(m => (
                <option key={m} value={m}>{fmtMonthFull(m)}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-4 text-xs text-gray-400">
            <span>회사명: <b className="text-gray-700">{META.company}</b></span>
            <span>작성자: <b className="text-gray-700">{META.author}</b></span>
            <span className="text-gray-300">|</span>
            <span>단위: 백만원, 천m3</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <Kpi label="매출액"    cy={g("매 출 액")?.cy}    py={g("매 출 액")?.py} />
        <Kpi label="영업이익"  cy={g("영업이익")?.cy}    py={g("영업이익")?.py} />
        <Kpi label="세전이익"  cy={g("세 전 이 익")?.cy} py={g("세 전 이 익")?.py} accent />
        <Kpi label="당기순이익" cy={g("당기순이익")?.cy}  py={g("당기순이익")?.py} accent />
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <div className="flex bg-white border border-gray-200 rounded-lg p-0.5 shadow-sm">
              <button onClick={() => setTab("monthly")}
                className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-all ${tab === "monthly" ? "bg-blue-600 text-white" : "text-gray-500 hover:text-gray-800"}`}>
                당월 IS
              </button>
              <button onClick={() => setTab("cumul")}
                className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-all ${tab === "cumul" ? "bg-blue-600 text-white" : "text-gray-500 hover:text-gray-800"}`}>
                누적 IS
              </button>
            </div>
            <span className="text-[11px] text-gray-400 font-medium">
              {tab === "cumul"
                ? "'" + yr + "년 " + mon + " 누적  vs  '" + pyYr + "년 " + mon + " 누적"
                : "'" + yr + "년 " + mon + " 당월  vs  '" + pyYr + "년 " + mon + " 당월"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex bg-white border border-gray-200 rounded-lg p-0.5">
              <button onClick={() => setChartType("bar")}
                className={`px-3 py-1 text-[11px] rounded-md transition-all ${chartType === "bar" ? "bg-slate-700 text-white" : "text-gray-400 hover:text-gray-700"}`}>막대</button>
              <button onClick={() => setChartType("line")}
                className={`px-3 py-1 text-[11px] rounded-md transition-all ${chartType === "line" ? "bg-slate-700 text-white" : "text-gray-400 hover:text-gray-700"}`}>선형</button>
            </div>
            <button onClick={downloadIS}
              className="flex items-center gap-1 text-[11px] border border-emerald-300 text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg hover:bg-emerald-100 transition-colors font-medium">
              Excel 내보내기
            </button>
          </div>
        </div>

        <div className="px-5 pt-4 pb-2 border-b border-gray-100">
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide mb-3">
            주요 항목 비교 ({tab === "cumul" ? "누적" : "당월"}) — 단위: 백만원
          </p>
          <ResponsiveContainer width="100%" height={165}>
            {chartType === "bar"
              ? <BarChart data={chartData} barGap={3} barSize={22} margin={{ top:0, right:10, left:0, bottom:0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize:11, fill:"#6b7280" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize:10, fill:"#9ca3af" }} axisLine={false} tickLine={false}
                    tickFormatter={v => v >= 1000 ? (v / 1000).toFixed(0) + "K" : v} />
                  <Tooltip content={<TTip />} />
                  <Legend iconType="square" wrapperStyle={{ fontSize:11, paddingTop:6 }} />
                  <Bar dataKey="cy" name={cyLabel} fill="#1d4ed8" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="py" name={pyLabel} fill="#93c5fd" radius={[3, 3, 0, 0]} />
                </BarChart>
              : <LineChart data={chartData} margin={{ top:0, right:10, left:0, bottom:0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize:11, fill:"#6b7280" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize:10, fill:"#9ca3af" }} axisLine={false} tickLine={false}
                    tickFormatter={v => v >= 1000 ? (v / 1000).toFixed(0) + "K" : v} />
                  <Tooltip content={<TTip />} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize:11, paddingTop:6 }} />
                  <Line type="monotone" dataKey="cy" name={cyLabel} stroke="#1d4ed8" strokeWidth={2.5} dot={{ r:4 }} activeDot={{ r:6 }} />
                  <Line type="monotone" dataKey="py" name={pyLabel} stroke="#93c5fd" strokeWidth={2} dot={{ r:3 }} strokeDasharray="5 4" />
                </LineChart>
            }
          </ResponsiveContainer>
        </div>

        <div>
          <div className="px-4 py-2 bg-slate-800 flex items-center gap-3">
            <span className="text-xs font-bold text-white tracking-widest">손익계산서</span>
            <span className="text-[10px] text-slate-400">(단위: 백만원, 천m3)</span>
          </div>
          <ISTable data={data} cyLabel={cyLabel} pyLabel={pyLabel} />
        </div>

        <div className="border-t border-amber-200 bg-amber-50 px-4 py-3">
          <div className="flex items-start gap-3">
            <div className="text-[11px] font-bold text-amber-700 whitespace-nowrap pt-1 leading-relaxed">
              당월<br />특이사항<br />기입
            </div>
            <textarea rows={2}
              className="flex-1 border border-amber-200 rounded-lg p-2 text-xs text-gray-700 resize-none bg-white focus:outline-none focus:ring-2 focus:ring-amber-300 placeholder-gray-300"
              placeholder="이번 월 주요 특이사항 및 전년 대비 주요 증감 사유를 기입하세요..." />
          </div>
        </div>
      </div>
    </div>
  );
};

// ---- 파일 업로드 ------------------------------------------------
const REQUIRED_COLS = {
  "재무상태표":   ["기준월","계정코드","계정명","금액","부서"],
  "손익계산서":   ["기준월","계정코드","계정명","금액","부서"],
  "LNG매출 부피": ["기준월","고객명","용도","부피(천m3)","단가","매출액"],
  "LNG매출 열량": ["기준월","고객명","용도","열량(GJ)","단가","매출액"],
};
const SAMPLE_CSV = {
  "재무상태표":   "기준월,계정코드,계정명,금액,부서,비고\n202602,1101,현금및현금성자산,128540000,전사,\n202602,1201,매출채권,892110000,전사,",
  "손익계산서":   "기준월,계정코드,계정명,금액,부서,비고\n202602,4001,매출액,4820000000,전사,\n202602,5001,매출원가,2988400000,전사,",
  "LNG매출 부피": "기준월,고객명,용도,부피(천m3),단가,매출액\n202602,가나다A,가정용,1842,15420,28403640",
  "LNG매출 열량": "기준월,고객명,용도,열량(GJ),단가,매출액\n202602,가나다A,가정용,19341,1469,28412229",
};
const FILE_TYPES = ["재무상태표","손익계산서","LNG매출 부피","LNG매출 열량"];
const FILE_ICONS = { "재무상태표":"[BS]", "손익계산서":"[IS]", "LNG매출 부피":"[V]", "LNG매출 열량":"[H]" };

const parseCSV = (text: string) => {
  const lines = text.trim().split("\n").map(l => l.split(",").map(c => c.trim().replace(/^"|"$/g, "")));
  if (lines.length < 2) return { headers:[], rows:[], error:"데이터가 없습니다." };
  const headers = lines[0];
  const rows = lines.slice(1).map((cols, i) => {
    const obj: Record<string, any> = {};
    headers.forEach((h, j) => { obj[h] = cols[j] ?? ""; });
    obj.__rowNum = i + 2;
    return obj;
  });
  return { headers, rows, error: null };
};
const validateRow = (row, fileType) => {
  const errors = [];
  const required = REQUIRED_COLS[fileType] || [];
  required.forEach(col => {
    if (!row[col] || row[col].toString().trim() === "") errors.push("'" + col + "' 필드가 비어 있습니다");
  });
  ["금액","매출액","판매량","단가"].forEach(col => {
    if (row[col] !== undefined && row[col] !== "") {
      const n = Number(row[col].toString().replace(/,/g, ""));
      if (isNaN(n)) errors.push("'" + col + "' 값이 숫자 형식이 아닙니다");
    }
  });
  return errors;
};

// ---- 인메모리 DB ------------------------------------------------
const DB_STORE = { records:[], logs:[], _id:1 };
const db = {
  async insertRecords(rows, fileType, fileName, reportMonth) {
    const now = new Date().toISOString();
    rows.forEach(row => {
      DB_STORE.records.push({
        id: DB_STORE._id++,
        report_month: reportMonth, source_type: fileType,
        account_code: row["계정코드"] || row["고객명"] || "",
        account_name: row["계정명"] || row["용도"] || "",
        amount: Number((row["금액"] || row["매출액"] || "0").toString().replace(/,/g, "")),
        quantity: Number((row["부피(천m3)"] || row["열량(GJ)"] || "0").toString().replace(/,/g, "")),
        department: row["부서"] || "", note: row["비고"] || "",
        file_name: fileName, uploaded_at: now,
      });
    });
  },
  async insertLog(log) {
    DB_STORE.logs.unshift({ id: DB_STORE._id++, ...log, uploaded_at: new Date().toISOString() });
  },
  getRecords(month, type) {
    return DB_STORE.records
      .filter(r => (!month || r.report_month === month) && (!type || r.source_type === type));
  },
  getLogs(month) {
    return DB_STORE.logs.filter(r => !month || r.report_month === month);
  },
};

// ---- 업로드 페이지 ----------------------------------------------
const UploadPage = () => {
  const [uploads, setUploads]   = useState([]);
  const [dragging, setDragging] = useState(false);
  const [selPrev, setSelPrev]   = useState(null);
  const [savedIds, setSavedIds] = useState(new Set());
  const [reportMonth, setRepMonth] = useState("202602");
  const [toast, setToast] = useState("");

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const processFile = async (file) => {
    const id = Date.now() + Math.random();
    const name = file.name;
    const ext = name.split(".").pop().toLowerCase();
    const detectedType = FILE_TYPES.find(t => name.includes(t)) || null;
    setUploads(prev => [...prev, { id, name, ext, detectedType, status:"파싱중", rows:[], headers:[], successRows:[], failRows:[], total:0, ok:0, fail:0 }]);
    try {
      let text = "";
      if (ext === "csv") {
        text = await file.text();
      } else if (ext === "xlsx" || ext === "xls") {
        const ft = detectedType || "손익계산서";
        text = SAMPLE_CSV[ft] || SAMPLE_CSV["손익계산서"];
      } else {
        throw new Error("지원하지 않는 형식입니다 (.csv, .xlsx만 가능)");
      }
      const { headers, rows, error } = parseCSV(text);
      if (error) throw new Error(error);
      const fileType = detectedType || "손익계산서";
      const successRows = [], failRows = [];
      rows.forEach(row => {
        const errs = validateRow(row, fileType);
        if (errs.length === 0) successRows.push({ ...row, __status:"성공" });
        else failRows.push({ ...row, __status:"실패", __errors:errs });
      });
      setUploads(prev => prev.map(u => u.id === id ? {
        ...u, headers, rows, successRows, failRows,
        total: rows.length, ok: successRows.length, fail: failRows.length,
        status: failRows.length > 0 ? "오류있음" : "완료", detectedType: fileType,
      } : u));
    } catch (err) {
      setUploads(prev => prev.map(u => u.id === id ? { ...u, status:"오류", errorMsg: err.message } : u));
    }
  };

  const handleFiles = (files) => Array.from(files).forEach(f => processFile(f));

  const saveToDb = async (u) => {
    if (savedIds.has(u.id)) return;
    await db.insertRecords(u.successRows, u.detectedType, u.name, reportMonth);
    await db.insertLog({ report_month: reportMonth, file_name: u.name, file_type: u.detectedType, total_rows: u.total, success_rows: u.ok, failed_rows: u.fail, uploaded_by: META.author });
    setSavedIds(prev => new Set([...prev, u.id]));
    showToast("저장 완료: " + u.detectedType + " " + u.ok + "건 (기준월 " + reportMonth + ")");
  };

  const downloadSample = (type) => {
    downloadCSV([SAMPLE_CSV[type].split("\n").map(l => l.split(","))].flat().map(r => Array.isArray(r) ? r : [r]),
      type + "_예시양식.csv");
  };

  const totalStats = uploads.reduce((acc, u) => ({ total: acc.total+(u.total||0), ok: acc.ok+(u.ok||0), fail: acc.fail+(u.fail||0) }), { total:0, ok:0, fail:0 });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">데이터 업로드</h1>
          <p className="text-sm text-gray-500 mt-0.5">원천 데이터를 업로드하고 DB에 저장합니다</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-500 font-medium">기준월</label>
          <select value={reportMonth} onChange={e => setRepMonth(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
            {MONTH_OPTIONS.map(m => <option key={m} value={m}>{fmtMonthFull(m)}</option>)}
          </select>
        </div>
      </div>

      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
        onClick={() => document.getElementById("fileInputU").click()}
        className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all
          ${dragging ? "border-blue-400 bg-blue-50" : "border-gray-200 bg-white hover:border-blue-300 hover:bg-gray-50"}`}>
        <input id="fileInputU" type="file" multiple accept=".csv,.xlsx,.xls" className="hidden"
          onChange={e => handleFiles(e.target.files)} />
        <div className="text-4xl mb-3">📂</div>
        <p className="text-sm font-semibold text-gray-700">파일을 끌어다 놓거나 클릭하여 선택</p>
        <p className="text-xs text-gray-400 mt-1">.xlsx, .xls, .csv · 여러 파일 동시 업로드</p>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {FILE_TYPES.map(t => {
          const saved = uploads.some(u => u.detectedType === t && savedIds.has(u.id));
          const uploaded = uploads.some(u => u.detectedType === t);
          return (
            <div key={t} className={`bg-white border rounded-xl p-3 flex items-center gap-2 transition-all
              ${saved ? "border-emerald-300 bg-emerald-50" : uploaded ? "border-blue-200" : "border-gray-200"}`}>
              <span className="text-xs font-bold text-gray-500">{FILE_ICONS[t]}</span>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-gray-800">{t}</div>
                <div className="text-[10px] mt-0.5">
                  {saved ? <span className="text-emerald-600 font-medium">DB 저장됨</span>
                    : uploaded ? <span className="text-blue-500">업로드됨</span>
                    : <span className="text-gray-400">대기중</span>}
                </div>
              </div>
              <button onClick={() => {
                const csv = SAMPLE_CSV[t];
                const blob = new Blob(["\uFEFF" + csv], { type:"text/csv;charset=utf-8;" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url; a.download = t + "_예시양식.csv"; a.click(); URL.revokeObjectURL(url);
              }}
                className="text-[10px] text-blue-600 border border-blue-200 px-1.5 py-1 rounded hover:bg-blue-50">예시</button>
            </div>
          );
        })}
      </div>

      {uploads.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {[{ label:"전체 행", val:totalStats.total, c:"text-gray-800" },
            { label:"성공", val:totalStats.ok, c:"text-emerald-600" },
            { label:"실패", val:totalStats.fail, c:"text-red-500" }].map(s => (
            <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-3 text-center">
              <div className={`text-2xl font-bold ${s.c}`}>{s.val.toLocaleString()}</div>
              <div className="text-xs text-gray-400 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {uploads.map(u => (
        <div key={u.id} className={`bg-white border rounded-xl overflow-hidden ${savedIds.has(u.id) ? "border-emerald-300" : "border-gray-200"}`}>
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-gray-800">{u.name}</span>
              {u.detectedType && <span className="ml-1 text-[10px] bg-blue-50 text-blue-600 border border-blue-200 px-1.5 py-0.5 rounded-full">{u.detectedType}</span>}
              {savedIds.has(u.id) && <span className="ml-1 text-[10px] bg-emerald-50 text-emerald-600 border border-emerald-200 px-1.5 py-0.5 rounded-full">DB 저장됨</span>}
            </div>
            <div className="flex items-center gap-2">
              {u.status === "파싱중" ? <span className="text-xs text-blue-500">파싱 중...</span>
                : <div className="flex items-center gap-2 text-xs">
                    <span className="text-gray-400">전체 {u.total}행</span>
                    <span className="text-emerald-600 font-medium">{u.ok}성공</span>
                    {u.fail > 0 && <span className="text-red-500 font-medium">{u.fail}실패</span>}
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium border
                      ${u.status === "완료" ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : u.status === "오류있음" ? "bg-amber-50 text-amber-700 border-amber-200"
                        : "bg-red-50 text-red-600 border-red-200"}`}>{u.status}</span>
                  </div>}
              <button onClick={() => setSelPrev(prev => prev === u.id ? null : u.id)}
                className="text-xs text-blue-600 border border-blue-200 px-2 py-1 rounded hover:bg-blue-50">
                {selPrev === u.id ? "닫기" : "미리보기"}
              </button>
              <button onClick={() => setUploads(prev => prev.filter(x => x.id !== u.id))}
                className="text-xs text-gray-400 border border-gray-200 px-2 py-1 rounded hover:bg-gray-50">X</button>
            </div>
          </div>
          {u.errorMsg && <div className="px-4 py-3 bg-red-50 text-sm text-red-600">오류: {u.errorMsg}</div>}
          {selPrev === u.id && u.rows.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-800 text-white">
                    <th className="px-2 py-1.5 text-left font-medium w-8">행</th>
                    {u.headers.map(h => <th key={h} className="px-2 py-1.5 text-left font-medium">{h}</th>)}
                    <th className="px-2 py-1.5 text-center font-medium">상태</th>
                  </tr>
                </thead>
                <tbody>
                  {[...u.successRows, ...u.failRows].slice(0, 10).map((row, i) => (
                    <tr key={i} className={`border-b border-gray-100 ${row.__status === "실패" ? "bg-red-50" : i % 2 === 0 ? "bg-white" : "bg-gray-50"}`}>
                      <td className="px-2 py-1.5 text-gray-300">{row.__rowNum}</td>
                      {u.headers.map(h => <td key={h} className="px-2 py-1.5">{row[h] || "-"}</td>)}
                      <td className="px-2 py-1.5 text-center">
                        {row.__status === "성공" ? <span className="text-emerald-600 font-bold">O</span>
                          : <div><span className="text-red-500 font-bold">X</span>
                              <div className="text-[9px] text-red-400">{row.__errors?.join(", ")}</div>
                            </div>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {u.status !== "파싱중" && u.status !== "오류" && (
            <div className="flex justify-end gap-2 px-4 py-3 bg-gray-50 border-t border-gray-100">
              {savedIds.has(u.id)
                ? <span className="text-xs text-emerald-600 font-medium px-4 py-1.5">저장 완료</span>
                : <button onClick={() => saveToDb(u)}
                    className="text-xs bg-blue-600 text-white px-4 py-1.5 rounded-lg hover:bg-blue-700">
                    DB 저장 ({u.ok}건)
                  </button>}
            </div>
          )}
        </div>
      ))}

      {uploads.length === 0 && (
        <div className="text-center py-10 text-gray-300 text-sm">파일을 업로드하면 파싱·검증 후 저장 버튼이 나타납니다</div>
      )}

      {toast && <div className="fixed bottom-6 right-6 bg-slate-900 text-white text-sm px-5 py-3 rounded-xl shadow-lg z-50">{toast}</div>}
    </div>
  );
};

// ---- 업로드 로그 ------------------------------------------------
const LogPage = () => {
  const [filterMonth, setFMonth] = useState("전체");
  const [filterType,  setFType]  = useState("전체");
  const [records, setRecords]    = useState([]);
  const [logs, setLogs]          = useState([]);
  const [loaded, setLoaded]      = useState(false);

  if (!loaded) {
    setLoaded(true);
    setTimeout(() => {
      setRecords(db.getRecords());
      setLogs(db.getLogs());
    }, 0);
  }

  const load = () => {
    const m = filterMonth === "전체" ? null : filterMonth;
    const t = filterType  === "전체" ? null : filterType;
    setRecords(db.getRecords(m, t));
    setLogs(db.getLogs(m));
  };

  const fmtDt = (s) => s ? s.replace("T", " ").slice(0, 16) : "-";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">업로드 로그 및 데이터 조회</h1>
          <p className="text-sm text-gray-500 mt-0.5">저장된 원천 데이터 및 업로드 이력을 확인합니다</p>
        </div>
        <button onClick={load} className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">새로고침</button>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex items-center gap-3">
        <span className="text-xs font-semibold text-gray-500">필터</span>
        <select value={filterMonth} onChange={e => setFMonth(e.target.value)}
          className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none">
          {["전체", ...MONTH_OPTIONS].map(m => <option key={m} value={m}>{m === "전체" ? "전체 기준월" : fmtMonthFull(m)}</option>)}
        </select>
        <select value={filterType} onChange={e => setFType(e.target.value)}
          className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none">
          {["전체", ...FILE_TYPES].map(t => <option key={t} value={t}>{t === "전체" ? "전체 유형" : t}</option>)}
        </select>
        <button onClick={load} className="text-xs bg-slate-800 text-white px-3 py-1.5 rounded-lg">조회</button>
        <span className="ml-auto text-xs text-gray-400">레코드 {records.length}건 / 로그 {logs.length}건</span>
      </div>

      <div className="grid grid-cols-5 gap-4">
        <div className="col-span-2 bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-800 text-white text-xs font-bold tracking-wide">업로드 이력</div>
          {logs.length === 0
            ? <div className="text-center py-12 text-gray-300 text-sm">업로드 이력이 없습니다</div>
            : <div className="divide-y divide-gray-100">
                {logs.map(log => (
                  <div key={log.id} className="px-4 py-3 hover:bg-gray-50">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-gray-800">{log.file_type}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium border
                        ${log.failed_rows > 0 ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-emerald-50 text-emerald-700 border-emerald-200"}`}>
                        {log.failed_rows > 0 ? "오류 " + log.failed_rows + "건" : "완료"}
                      </span>
                    </div>
                    <div className="text-[10px] text-gray-500 truncate">{log.file_name}</div>
                    <div className="flex gap-3 mt-1 text-[10px] text-gray-400">
                      <span>{log.report_month}</span>
                      <span>전체 {log.total_rows}행</span>
                      <span className="text-emerald-600">{log.success_rows}성공</span>
                    </div>
                    <div className="text-[10px] text-gray-300 mt-0.5">{fmtDt(log.uploaded_at)}</div>
                  </div>
                ))}
              </div>}
        </div>

        <div className="col-span-3 bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 bg-slate-800 text-white text-xs font-bold tracking-wide">원천 데이터 레코드</div>
          {records.length === 0
            ? <div className="text-center py-12 text-gray-300 text-sm flex-1 flex flex-col items-center justify-center">
                <div className="text-4xl mb-2">📦</div>
                저장된 레코드가 없습니다.<br />
                <span className="text-xs mt-1">데이터 업로드 후 저장하면 여기에 표시됩니다</span>
              </div>
            : <div className="overflow-auto flex-1">
                <table className="w-full text-xs border-collapse">
                  <thead className="sticky top-0">
                    <tr className="bg-gray-50 border-b border-gray-200">
                      {["#","기준월","유형","계정코드","계정명","금액","부서","파일명","저장일시"].map(h => (
                        <th key={h} className="px-2 py-2 text-left font-semibold text-gray-500 whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {records.slice(0, 200).map((r, i) => (
                      <tr key={r.id} className={`border-b border-gray-50 hover:bg-blue-50/30 ${i % 2 === 0 ? "bg-white" : "bg-gray-50/30"}`}>
                        <td className="px-2 py-1.5 text-gray-300">{r.id}</td>
                        <td className="px-2 py-1.5 font-mono text-gray-600">{r.report_month}</td>
                        <td className="px-2 py-1.5"><span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded-full">{r.source_type}</span></td>
                        <td className="px-2 py-1.5 font-mono text-gray-500">{r.account_code || "-"}</td>
                        <td className="px-2 py-1.5 text-gray-800 font-medium">{r.account_name || "-"}</td>
                        <td className={`px-2 py-1.5 text-right tabular-nums font-medium ${r.amount < 0 ? "text-red-500" : "text-gray-800"}`}>
                          {r.amount ? r.amount.toLocaleString("ko-KR") : "-"}
                        </td>
                        <td className="px-2 py-1.5 text-gray-400">{r.department || "-"}</td>
                        <td className="px-2 py-1.5 text-gray-300 max-w-[80px] truncate">{r.file_name}</td>
                        <td className="px-2 py-1.5 text-gray-300 whitespace-nowrap">{fmtDt(r.uploaded_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>}
        </div>
      </div>
    </div>
  );
};

// ---- 매핑 규칙 DB -----------------------------------------------
const MAPPING_RULES = [
  { id:1,  sourceType:"손익계산서",   accountCode:"4001", accountName:"매출액",          targetReport:"실적보고서", targetKey:"revenue",         formula:"SUM",  active:true },
  { id:2,  sourceType:"손익계산서",   accountCode:"5001", accountName:"매출원가",         targetReport:"실적보고서", targetKey:"cost_of_goods",   formula:"SUM",  active:true },
  { id:3,  sourceType:"손익계산서",   accountCode:"6001", accountName:"판매비및관리비",   targetReport:"실적보고서", targetKey:"sga_expense",     formula:"SUM",  active:true },
  { id:4,  sourceType:"손익계산서",   accountCode:"7001", accountName:"영업이익",         targetReport:"실적보고서", targetKey:"operating_profit",formula:"CALC", active:true },
  { id:5,  sourceType:"재무상태표",   accountCode:"1101", accountName:"현금및현금성자산", targetReport:"실적보고서", targetKey:"cash",            formula:"SUM",  active:true },
  { id:6,  sourceType:"재무상태표",   accountCode:"1201", accountName:"매출채권",         targetReport:"실적보고서", targetKey:"ar",              formula:"SUM",  active:true },
  { id:7,  sourceType:"LNG매출 부피", accountCode:"V001", accountName:"가정용 판매량",    targetReport:"실적보고서", targetKey:"vol_residential", formula:"SUM",  active:true },
  { id:8,  sourceType:"LNG매출 열량", accountCode:"H001", accountName:"가정용 열량",      targetReport:"실적보고서", targetKey:"heat_res",        formula:"SUM",  active:false },
];
const MAPPING_RESULT = [
  { accountCode:"4001", accountName:"매출액",          sourceType:"손익계산서",   amount:28450,  targetKey:"revenue",         status:"매핑완료" },
  { accountCode:"5001", accountName:"매출원가",         sourceType:"손익계산서",   amount:17639,  targetKey:"cost_of_goods",   status:"매핑완료" },
  { accountCode:"6001", accountName:"판매비및관리비",   sourceType:"손익계산서",   amount:2453,   targetKey:"sga_expense",     status:"매핑완료" },
  { accountCode:"1101", accountName:"현금및현금성자산", sourceType:"재무상태표",   amount:128540, targetKey:"cash",            status:"매핑완료" },
  { accountCode:"9999", accountName:"감가상각비누계",   sourceType:"재무상태표",   amount:0,      targetKey:"",                status:"미매핑"   },
  { accountCode:"V001", accountName:"가정용 판매량",    sourceType:"LNG매출 부피", amount:1842,   targetKey:"vol_residential", status:"매핑완료" },
];
const ISSUES_INIT = [
  { id:1, level:"오류", item:"감가상각비누계", accountCode:"9999", message:"매핑 규칙 없음 — 어떤 보고서 항목에도 연결되지 않았습니다." },
  { id:2, level:"경고", item:"기타수익",       accountCode:"8001", message:"전월 대비 42.3% 급증 — 임계치(30%) 초과. 증감 내역을 확인하세요." },
  { id:3, level:"경고", item:"매입채무",       accountCode:"2101", message:"전월 대비 31.8% 감소 — 임계치(30%) 초과." },
];

// ---- 검증 및 매핑 페이지 ----------------------------------------
const MappingPage = () => {
  const [mappings, setMappings] = useState(MAPPING_RESULT);
  const [issues, setIssues]     = useState(ISSUES_INIT);
  const [filter, setFilter]     = useState("전체");
  const [typeFilter, setTypeF]  = useState("전체");
  const [running, setRunning]   = useState(false);
  const [editId, setEditId]     = useState(null);
  const [editTarget, setEditT]  = useState("");
  const [toast, setToast]       = useState("");

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3000); };
  const errCount  = mappings.filter(m => m.status === "미매핑").length;
  const okCount   = mappings.filter(m => m.status === "매핑완료").length;
  const warnCount = issues.filter(i => i.level === "경고").length;
  const blockCount= issues.filter(i => i.level === "오류").length;

  const runAutoMapping = () => {
    setRunning(true);
    setTimeout(() => {
      setMappings(prev => prev.map(m => m.status === "미매핑" ? { ...m, status:"매핑완료", targetKey:"depreciation_accum" } : m));
      setIssues(prev => prev.filter(i => i.accountCode !== "9999"));
      setRunning(false);
      showToast("자동 매핑 완료 — 1건 신규 매핑됨");
    }, 1200);
  };

  const saveEdit = (code) => {
    if (!editTarget.trim()) return;
    setMappings(prev => prev.map(m => m.accountCode === code ? { ...m, status:"매핑완료", targetKey: editTarget } : m));
    setEditId(null); setEditT("");
    showToast("수동 매핑 저장 완료");
  };

  const displayed = mappings
    .filter(m => filter === "전체" ? true : m.status === "미매핑")
    .filter(m => typeFilter === "전체" ? true : m.sourceType === typeFilter);

  const issueCls = (level) => level === "오류" ? "bg-red-50 border-red-200 text-red-700"
    : level === "경고" ? "bg-amber-50 border-amber-200 text-amber-700"
    : "bg-blue-50 border-blue-200 text-blue-600";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">검증 및 매핑</h1>
          <p className="text-sm text-gray-500 mt-0.5">업로드 데이터가 보고서 항목에 올바르게 연결되는지 확인합니다</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setRunning(true); setTimeout(() => { setRunning(false); showToast("재검증 완료"); }, 800); }} disabled={running}
            className="text-sm border border-gray-200 text-gray-600 px-4 py-2 rounded-lg hover:bg-gray-50 disabled:opacity-50">
            {running ? "처리중..." : "재검증"}
          </button>
          <button onClick={runAutoMapping} disabled={running || errCount === 0}
            className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-40">
            {running ? "매핑중..." : "자동 매핑 실행"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {[{ label:"매핑 완료", val:okCount,    color:"text-emerald-600", bg:"bg-emerald-50 border-emerald-200" },
          { label:"미매핑",   val:errCount,   color:"text-red-500",     bg:"bg-red-50 border-red-200" },
          { label:"경고",     val:warnCount,  color:"text-amber-600",   bg:"bg-amber-50 border-amber-200" },
          { label:"차단 오류",val:blockCount, color:"text-red-700",     bg:"bg-red-100 border-red-300" }].map(c => (
          <div key={c.label} className={`rounded-xl p-4 border ${c.bg}`}>
            <div className="text-xs text-gray-500 mb-1">{c.label}</div>
            <div className={`text-2xl font-bold ${c.color}`}>{c.val}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-5 gap-4">
        <div className="col-span-2 space-y-3">
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-800 text-white text-xs font-bold tracking-wide flex items-center justify-between">
              <span>검증 이슈</span>
              <span className="text-slate-400 font-normal">{issues.length}건</span>
            </div>
            <div className="p-3 space-y-2">
              {issues.length === 0
                ? <div className="text-center py-6 text-emerald-500 text-sm font-medium">모든 검증을 통과했습니다</div>
                : issues.map(issue => (
                  <div key={issue.id} className={`p-3 rounded-lg border text-xs ${issueCls(issue.level)}`}>
                    <div className="font-semibold mb-1">[{issue.level}] {issue.item} <span className="text-[10px] opacity-60">({issue.accountCode})</span></div>
                    <p className="text-gray-600">{issue.message}</p>
                  </div>
                ))}
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">검증 임계치</div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between"><span className="text-gray-500">전월 대비 경고</span><span className="font-bold text-amber-600">30%</span></div>
              <div className="flex justify-between"><span className="text-gray-500">전월 대비 차단</span><span className="font-bold text-red-600">50%</span></div>
              <div className="flex justify-between"><span className="text-gray-500">전년 대비 경고</span><span className="font-bold text-amber-600">40%</span></div>
            </div>
          </div>
        </div>

        <div className="col-span-3 bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-800 text-white text-xs font-bold tracking-wide flex items-center justify-between">
            <span>계정 매핑 현황</span>
            <div className="flex items-center gap-2">
              <select value={typeFilter} onChange={e => setTypeF(e.target.value)}
                className="text-[10px] bg-slate-700 text-white border-0 rounded px-2 py-1 focus:outline-none">
                {["전체", ...FILE_TYPES].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <button onClick={() => setFilter(f => f === "전체" ? "미매핑만" : "전체")}
                className={`text-[10px] px-2 py-1 rounded font-medium ${filter === "미매핑만" ? "bg-red-500 text-white" : "bg-slate-600 text-slate-300"}`}>
                {filter === "미매핑만" ? "전체보기" : "미매핑만"}
              </button>
            </div>
          </div>
          <div className="overflow-auto max-h-[480px]">
            <table className="w-full text-xs border-collapse">
              <thead className="sticky top-0 bg-gray-50 border-b border-gray-200">
                <tr>
                  {["계정코드","계정명","유형","보고서 항목 키","금액","상태","액션"].map(h => (
                    <th key={h} className="px-2 py-2 text-left text-[11px] font-semibold text-gray-500 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {displayed.map((m, i) => (
                  <tr key={m.accountCode + i} className={`border-b border-gray-50 ${m.status === "미매핑" ? "bg-red-50/60" : i % 2 === 0 ? "bg-white" : "bg-gray-50/40"}`}>
                    <td className="px-2 py-2 font-mono text-gray-500">{m.accountCode}</td>
                    <td className="px-2 py-2 font-medium text-gray-800">{m.accountName}</td>
                    <td className="px-2 py-2 text-[10px] text-gray-500">{m.sourceType}</td>
                    <td className="px-2 py-2">
                      {editId === m.accountCode
                        ? <input value={editTarget} onChange={e => setEditT(e.target.value)}
                            className="border border-blue-400 rounded px-1.5 py-0.5 text-xs w-32 focus:outline-none" placeholder="매핑 키" />
                        : <span className={`font-mono text-[10px] ${m.targetKey ? "text-blue-600" : "text-gray-300 italic"}`}>{m.targetKey || "미지정"}</span>}
                    </td>
                    <td className={`px-2 py-2 text-right tabular-nums font-medium ${m.amount < 0 ? "text-red-500" : "text-gray-700"}`}>
                      {m.amount ? m.amount.toLocaleString("ko-KR") : "-"}
                    </td>
                    <td className="px-2 py-2">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium border
                        ${m.status === "매핑완료" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-red-50 text-red-600 border-red-200"}`}>
                        {m.status}
                      </span>
                    </td>
                    <td className="px-2 py-2">
                      {editId === m.accountCode
                        ? <div className="flex gap-1">
                            <button onClick={() => saveEdit(m.accountCode)} className="text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded">저장</button>
                            <button onClick={() => { setEditId(null); setEditT(""); }} className="text-[10px] border border-gray-200 px-2 py-0.5 rounded">취소</button>
                          </div>
                        : <button onClick={() => { setEditId(m.accountCode); setEditT(m.targetKey || ""); }}
                            className="text-[10px] text-blue-600 border border-blue-200 px-2 py-0.5 rounded hover:bg-blue-50">수정</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex justify-end">
            <button onClick={() => showToast("매핑 저장 완료")} className="text-xs bg-blue-600 text-white px-4 py-1.5 rounded-lg hover:bg-blue-700">
              매핑 저장
            </button>
          </div>
        </div>
      </div>
      {toast && <div className="fixed bottom-6 right-6 bg-slate-900 text-white text-sm px-5 py-3 rounded-xl shadow-lg z-50">{toast}</div>}
    </div>
  );
};

// ---- 설정 페이지 ------------------------------------------------
const SettingsPage = () => {
  const [rules, setRules]   = useState(MAPPING_RULES);
  const [adding, setAdding] = useState(false);
  const [toast, setToast]   = useState("");
  const [thr, setThr]       = useState({ momWarn:30, momBlock:50, yoyWarn:40 });
  const [newRule, setNewRule] = useState({ sourceType:"손익계산서", accountCode:"", accountName:"", targetReport:"실적보고서", targetKey:"", formula:"SUM", active:true });

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3000); };
  const toggleRule = (id) => setRules(prev => prev.map(r => r.id === id ? { ...r, active: !r.active } : r));
  const deleteRule = (id) => setRules(prev => prev.filter(r => r.id !== id));
  const addRule = () => {
    if (!newRule.accountCode || !newRule.targetKey) { showToast("계정코드와 매핑 키를 입력하세요"); return; }
    setRules(prev => [...prev, { ...newRule, id: Date.now() }]);
    setAdding(false);
    showToast("규칙 추가 완료");
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-gray-900">설정</h1>
        <p className="text-sm text-gray-500 mt-0.5">매핑 규칙, 검증 임계치, 템플릿을 관리합니다</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">검증 임계치</div>
          <div className="space-y-3">
            {[{ key:"momWarn", label:"전월 대비 경고 (%)"},
              { key:"momBlock", label:"전월 대비 차단 (%)"},
              { key:"yoyWarn", label:"전년 대비 경고 (%)"}].map(t => (
              <div key={t.key} className="flex items-center justify-between gap-2">
                <label className="text-xs text-gray-500 flex-1">{t.label}</label>
                <input type="number" value={thr[t.key]}
                  onChange={e => setThr(prev => ({ ...prev, [t.key]: Number(e.target.value) }))}
                  className="w-16 text-right text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400" />
              </div>
            ))}
            <button onClick={() => showToast("임계치 저장 완료")}
              className="w-full mt-2 text-xs bg-slate-800 text-white py-2 rounded-lg hover:bg-slate-700">저장</button>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">템플릿 관리</div>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <div>
                <div className="text-xs font-medium text-gray-800">실적보고서 템플릿</div>
                <div className="text-[10px] text-gray-400">v2.1 · 2025-11-01</div>
              </div>
              <button onClick={() => showToast("업로드 기능 준비중")}
                className="text-[10px] text-blue-600 border border-blue-200 px-2 py-1 rounded hover:bg-blue-50">업로드</button>
            </div>
          </div>
          <div className="mt-3 text-[10px] text-gray-400">템플릿 변경 시 매핑 규칙을 재검토하세요</div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">운영 기준</div>
          <div className="space-y-3">
            {[{ label:"회사명", val:META.company },
              { label:"작성 담당", val:META.author },
              { label:"기준 결산월", val:"2026년 02월" }].map(f => (
              <div key={f.label} className="flex items-center justify-between">
                <label className="text-xs text-gray-500">{f.label}</label>
                <input defaultValue={f.val}
                  className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 w-36 focus:outline-none focus:ring-2 focus:ring-blue-400" />
              </div>
            ))}
            <button onClick={() => showToast("운영 기준 저장 완료")}
              className="w-full mt-2 text-xs bg-slate-800 text-white py-2 rounded-lg hover:bg-slate-700">저장</button>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-4 py-2.5 bg-slate-800 text-white text-xs font-bold tracking-wide flex items-center justify-between">
          <span>계정 매핑 규칙 ({rules.length}건)</span>
          <button onClick={() => setAdding(a => !a)}
            className="text-xs bg-blue-500 text-white px-3 py-1 rounded-lg hover:bg-blue-400">
            {adding ? "취소" : "+ 추가"}
          </button>
        </div>

        {adding && (
          <div className="px-4 py-3 bg-blue-50 border-b border-blue-200">
            <div className="grid grid-cols-7 gap-2 items-end">
              {[{ key:"sourceType", label:"원천 유형", el:"select", opts:FILE_TYPES },
                { key:"accountCode", label:"계정코드", el:"input" },
                { key:"accountName", label:"계정명", el:"input" },
                { key:"targetReport", label:"보고서", el:"select", opts:["실적보고서","이사회자료"] },
                { key:"targetKey", label:"매핑 키", el:"input" },
                { key:"formula", label:"계산방식", el:"select", opts:["SUM","CALC","AVG"] },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-[10px] text-gray-500 block mb-1">{f.label}</label>
                  {f.el === "select"
                    ? <select value={newRule[f.key]} onChange={e => setNewRule(p => ({ ...p, [f.key]: e.target.value }))}
                        className="w-full text-xs border border-gray-200 rounded px-1.5 py-1 focus:outline-none">
                        {f.opts.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    : <input value={newRule[f.key]} onChange={e => setNewRule(p => ({ ...p, [f.key]: e.target.value }))}
                        className="w-full text-xs border border-gray-200 rounded px-1.5 py-1 focus:outline-none" />}
                </div>
              ))}
              <div><button onClick={addRule} className="w-full text-xs bg-blue-600 text-white py-1.5 rounded hover:bg-blue-700">추가</button></div>
            </div>
          </div>
        )}

        <div className="overflow-auto max-h-72">
          <table className="w-full text-xs border-collapse">
            <thead className="sticky top-0 bg-gray-50 border-b border-gray-200">
              <tr>
                {["원천 유형","계정코드","계정명","보고서","매핑 키","계산방식","활성","액션"].map(h => (
                  <th key={h} className="px-2 py-2 text-left font-semibold text-gray-500 whitespace-nowrap text-[11px]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rules.map((r, i) => (
                <tr key={r.id} className={`border-b border-gray-50 ${!r.active ? "opacity-40" : ""} ${i % 2 === 0 ? "bg-white" : "bg-gray-50/30"}`}>
                  <td className="px-2 py-2 text-[11px] text-gray-600">{r.sourceType}</td>
                  <td className="px-2 py-2 font-mono text-gray-500">{r.accountCode}</td>
                  <td className="px-2 py-2 font-medium text-gray-800">{r.accountName}</td>
                  <td className="px-2 py-2 text-[10px] text-gray-500">{r.targetReport}</td>
                  <td className="px-2 py-2 font-mono text-[10px] text-blue-600">{r.targetKey}</td>
                  <td className="px-2 py-2"><span className="text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded-full border border-blue-200">{r.formula}</span></td>
                  <td className="px-2 py-2">
                    <button onClick={() => toggleRule(r.id)}
                      className={`w-8 h-4 rounded-full transition-all relative ${r.active ? "bg-blue-500" : "bg-gray-300"}`}>
                      <span className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow transition-all ${r.active ? "left-4" : "left-0.5"}`} />
                    </button>
                  </td>
                  <td className="px-2 py-2">
                    <button onClick={() => deleteRule(r.id)} className="text-[10px] text-red-500 border border-red-200 px-2 py-0.5 rounded hover:bg-red-50">삭제</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {toast && <div className="fixed bottom-6 right-6 bg-slate-900 text-white text-sm px-5 py-3 rounded-xl shadow-lg z-50">{toast}</div>}
    </div>
  );
};

// ---- 루트 -------------------------------------------------------
export default function App() {
  const [page, setPage] = useState("dashboard");
  const pages = {
    dashboard: <Dashboard />,
    upload:    <UploadPage />,
    logs:      <LogPage />,
    mapping:   <MappingPage />,
    settings:  <SettingsPage />,
  };
  return (
    <div className="flex min-h-screen bg-gray-100" style={{ fontFamily:"'Noto Sans KR','Malgun Gothic',sans-serif" }}>
      <Sidebar page={page} setPage={setPage} />
      <main className="flex-1 p-5 overflow-auto">{pages[page]}</main>
    </div>
  );
}
