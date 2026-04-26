"use client";
import { ISRow } from "@/lib/data";

const SEC: Record<string, { bg: string; label: string }> = {
  "판매량":    { bg: "bg-slate-600",  label: "판매량" },
  "매출총이익":{ bg: "bg-blue-700",   label: "매출총이익" },
  "관관비":    { bg: "bg-indigo-700", label: "관관비" },
  "기타손익":  { bg: "bg-teal-700",   label: "기타손익" },
  "금융손익":  { bg: "bg-violet-700", label: "금융손익" },
  "결산":      { bg: "bg-amber-700",  label: "결산" },
};

const FmtCell = ({ v, white }: { v?: number | null; white?: boolean }) => {
  if (v === null || v === undefined) return <span className="text-gray-300">-</span>;
  const neg = v < 0;
  return (
    <span className={`tabular-nums ${neg ? "text-red-500" : white ? "text-white" : ""}`}>
      {neg ? `(${Math.abs(v).toLocaleString("ko-KR")})` : v.toLocaleString("ko-KR")}
    </span>
  );
};

const DiffTd = ({ cy, py, white }: { cy?: number | null; py?: number | null; white?: boolean }) => {
  if (!cy || !py) return <td className="px-2 py-1.5 text-center text-gray-200 text-xs">-</td>;
  const d = cy - py;
  const p = ((d / Math.abs(py)) * 100).toFixed(1);
  const up = d >= 0;
  return (
    <td className={`px-2 py-1.5 text-right text-xs tabular-nums ${white ? "text-blue-200" : up ? "text-blue-600" : "text-red-500"}`}>
      <div className="font-semibold">{up ? "+" : ""}{d.toLocaleString("ko-KR")}</div>
      <div className="opacity-70 text-[10px]">{up ? "+" : ""}{p}%</div>
    </td>
  );
};

export default function ISTable({ data, cyLabel, pyLabel }: { data: ISRow[]; cyLabel: string; pyLabel: string }) {
  const secRowSpan: Record<string, number> = {};
  data.forEach(r => { secRowSpan[r.section] = (secRowSpan[r.section] || 0) + 1; });
  const secRendered: Record<string, boolean> = {};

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
            const sec = SEC[row.section] || { bg: "bg-slate-600", label: row.section };
            const rowCls =
              row.isFinal     ? "bg-slate-800 text-white" :
              row.isHighlight ? "bg-amber-50" :
              row.isTotal     ? "bg-blue-50 font-semibold" :
              row.isSubTotal  ? "bg-slate-50 font-medium" :
              row.isBold      ? "bg-slate-50" :
              row.isGray      ? "bg-yellow-50" :
              "bg-white hover:bg-blue-50/30";
            return (
              <tr key={i} className={`${rowCls} border-b border-gray-100`}>
                {showSec && (
                  <td rowSpan={secRowSpan[row.section]}
                    className={`${sec.bg} text-white text-center align-middle border-r border-white/20 p-0`}
                    style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}>
                    <div className="flex items-center justify-center h-full py-2 text-[10px] font-semibold tracking-widest" style={{ minHeight: 32 }}>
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
                <td className="px-3 py-1.5 text-gray-500 text-[10px] leading-relaxed">
                  {row.note || ""}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
