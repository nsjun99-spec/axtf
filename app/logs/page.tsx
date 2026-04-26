"use client";
import { useState, useEffect } from "react";
import { supabase, UploadLog, SourceRecord } from "@/lib/supabase";
import { FILE_TYPES, MONTH_OPTIONS, fmtMonthFull } from "@/lib/data";

export default function LogsPage() {
  const [logs, setLogs]         = useState<UploadLog[]>([]);
  const [records, setRecords]   = useState<SourceRecord[]>([]);
  const [filterMonth, setFMonth]= useState("전체");
  const [filterType,  setFType] = useState("전체");
  const [loading, setLoading]   = useState(false);

  const load = async () => {
    setLoading(true);
    let logQ = supabase.from("upload_logs").select("*").order("id", { ascending: false }).limit(100);
    let recQ = supabase.from("source_financial_records").select("*").order("id", { ascending: false }).limit(200);
    if (filterMonth !== "전체") { logQ = logQ.eq("report_month", filterMonth); recQ = recQ.eq("report_month", filterMonth); }
    if (filterType  !== "전체") { recQ = recQ.eq("source_type", filterType); }
    const [{ data: ld }, { data: rd }] = await Promise.all([logQ, recQ]);
    setLogs(ld ?? []);
    setRecords(rd ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const fmtDt = (s?: string) => s ? s.replace("T", " ").slice(0, 16) : "-";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">업로드 로그 및 데이터 조회</h1>
          <p className="text-sm text-gray-500 mt-0.5">저장된 원천 데이터 및 업로드 이력을 확인합니다</p>
        </div>
        <button onClick={load} disabled={loading}
          className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50">
          {loading ? "로딩..." : "새로고침"}
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex items-center gap-3 flex-wrap">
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
        {/* 로그 목록 */}
        <div className="col-span-2 bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-800 text-white text-xs font-bold tracking-wide">업로드 이력</div>
          {logs.length === 0
            ? <div className="text-center py-12 text-gray-300 text-sm">업로드 이력이 없습니다</div>
            : <div className="divide-y divide-gray-100 overflow-auto max-h-[500px]">
                {logs.map(log => (
                  <div key={log.id} className="px-4 py-3 hover:bg-gray-50">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-gray-800">{log.file_type}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium border
                        ${(log.failed_rows ?? 0) > 0 ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-emerald-50 text-emerald-700 border-emerald-200"}`}>
                        {(log.failed_rows ?? 0) > 0 ? `오류 ${log.failed_rows}건` : "완료"}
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

        {/* 레코드 테이블 */}
        <div className="col-span-3 bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 bg-slate-800 text-white text-xs font-bold tracking-wide">원천 데이터 레코드</div>
          {records.length === 0
            ? <div className="flex-1 flex flex-col items-center justify-center py-12 text-gray-300 text-sm">
                <div className="text-4xl mb-2">📦</div>
                저장된 레코드가 없습니다
              </div>
            : <div className="overflow-auto flex-1 max-h-[500px]">
                <table className="w-full text-xs border-collapse">
                  <thead className="sticky top-0 bg-gray-50 border-b border-gray-200">
                    <tr>
                      {["#","기준월","유형","계정코드","계정명","금액","부서","저장일시"].map(h => (
                        <th key={h} className="px-2 py-2 text-left font-semibold text-gray-500 whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((r, i) => (
                      <tr key={r.id} className={`border-b border-gray-50 hover:bg-blue-50/30 ${i%2===0?"bg-white":"bg-gray-50/30"}`}>
                        <td className="px-2 py-1.5 text-gray-300">{r.id}</td>
                        <td className="px-2 py-1.5 font-mono text-gray-600">{r.report_month}</td>
                        <td className="px-2 py-1.5"><span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded-full">{r.source_type}</span></td>
                        <td className="px-2 py-1.5 font-mono text-gray-500">{r.account_code || "-"}</td>
                        <td className="px-2 py-1.5 text-gray-800 font-medium">{r.account_name || "-"}</td>
                        <td className={`px-2 py-1.5 text-right tabular-nums font-medium ${(r.amount ?? 0) < 0 ? "text-red-500" : "text-gray-800"}`}>
                          {r.amount ? r.amount.toLocaleString("ko-KR") : "-"}
                        </td>
                        <td className="px-2 py-1.5 text-gray-400">{r.department || "-"}</td>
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
}
