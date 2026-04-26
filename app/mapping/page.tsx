"use client";
import { useState } from "react";
import { FILE_TYPES } from "@/lib/data";

const MAPPING_RESULT_INIT = [
  { accountCode:"4001", accountName:"매출액",          sourceType:"손익계산서",   amount:28450,  targetKey:"revenue",         status:"매핑완료" as const },
  { accountCode:"5001", accountName:"매출원가",         sourceType:"손익계산서",   amount:17639,  targetKey:"cost_of_goods",   status:"매핑완료" as const },
  { accountCode:"6001", accountName:"판매비및관리비",   sourceType:"손익계산서",   amount:2453,   targetKey:"sga_expense",     status:"매핑완료" as const },
  { accountCode:"1101", accountName:"현금및현금성자산", sourceType:"재무상태표",   amount:128540, targetKey:"cash",            status:"매핑완료" as const },
  { accountCode:"9999", accountName:"감가상각비누계",   sourceType:"재무상태표",   amount:0,      targetKey:"",                status:"미매핑" as const },
  { accountCode:"V001", accountName:"가정용 판매량",    sourceType:"LNG매출 부피", amount:1842,   targetKey:"vol_residential", status:"매핑완료" as const },
];
const ISSUES_INIT = [
  { id:1, level:"오류" as const, item:"감가상각비누계", accountCode:"9999", message:"매핑 규칙 없음 - 어떤 보고서 항목에도 연결되지 않았습니다." },
  { id:2, level:"경고" as const, item:"기타수익",       accountCode:"8001", message:"전월 대비 42.3% 급증 - 임계치(30%) 초과. 증감 내역을 확인하세요." },
  { id:3, level:"경고" as const, item:"매입채무",       accountCode:"2101", message:"전월 대비 31.8% 감소 - 임계치(30%) 초과." },
];

export default function MappingPage() {
  const [mappings, setMappings] = useState(MAPPING_RESULT_INIT);
  const [issues, setIssues]     = useState(ISSUES_INIT);
  const [filter, setFilter]     = useState("전체");
  const [typeFilter, setTypeF]  = useState("전체");
  const [running, setRunning]   = useState(false);
  const [editId, setEditId]     = useState<string | null>(null);
  const [editTarget, setEditT]  = useState("");
  const [toast, setToast]       = useState("");

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const runAutoMapping = () => {
    setRunning(true);
    setTimeout(() => {
      setMappings(prev => prev.map(m => m.status === "미매핑" ? { ...m, status:"매핑완료" as const, targetKey:"depreciation_accum" } : m));
      setIssues(prev => prev.filter(i => i.accountCode !== "9999"));
      setRunning(false);
      showToast("자동 매핑 완료 - 1건 신규 매핑됨");
    }, 1200);
  };

  const saveEdit = (code: string) => {
    if (!editTarget.trim()) return;
    setMappings(prev => prev.map(m => m.accountCode === code ? { ...m, status:"매핑완료" as const, targetKey: editTarget } : m));
    setEditId(null); setEditT("");
    showToast("수동 매핑 저장 완료");
  };

  const errCount  = mappings.filter(m => m.status === "미매핑").length;
  const okCount   = mappings.filter(m => m.status === "매핑완료").length;
  const issueCls  = (level: string) => level === "오류" ? "bg-red-50 border-red-200 text-red-700" : level === "경고" ? "bg-amber-50 border-amber-200 text-amber-700" : "bg-blue-50 border-blue-200 text-blue-600";
  const displayed = mappings
    .filter(m => filter === "전체" || m.status === "미매핑")
    .filter(m => typeFilter === "전체" || m.sourceType === typeFilter);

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
        {[{ label:"매핑 완료", val:okCount,                                  color:"text-emerald-600", bg:"bg-emerald-50 border-emerald-200" },
          { label:"미매핑",   val:errCount,                                  color:"text-red-500",     bg:"bg-red-50 border-red-200" },
          { label:"경고",     val:issues.filter(i=>i.level==="경고").length, color:"text-amber-600",   bg:"bg-amber-50 border-amber-200" },
          { label:"차단 오류",val:issues.filter(i=>i.level==="오류").length, color:"text-red-700",     bg:"bg-red-100 border-red-300" }].map(c => (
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
              <span>검증 이슈</span><span className="text-slate-400 font-normal">{issues.length}건</span>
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
                <tr>{["계정코드","계정명","유형","매핑 키","금액","상태","액션"].map(h => (
                  <th key={h} className="px-2 py-2 text-left text-[11px] font-semibold text-gray-500 whitespace-nowrap">{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {displayed.map((m, i) => (
                  <tr key={m.accountCode + i} className={`border-b border-gray-50 ${m.status === "미매핑" ? "bg-red-50/60" : i%2===0 ? "bg-white" : "bg-gray-50/40"}`}>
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
            <button onClick={() => showToast("매핑 저장 완료")} className="text-xs bg-blue-600 text-white px-4 py-1.5 rounded-lg hover:bg-blue-700">매핑 저장</button>
          </div>
        </div>
      </div>
      {toast && <div className="fixed bottom-6 right-6 bg-slate-900 text-white text-sm px-5 py-3 rounded-xl shadow-lg z-50">{toast}</div>}
    </div>
  );
}
