"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { META, FILE_TYPES, FileType, REQUIRED_COLS, MONTH_OPTIONS, fmtMonthFull, downloadCSV } from "@/lib/data";

const SAMPLE_CSV: Record<FileType, string> = {
  "재무상태표":   "기준월,계정코드,계정명,금액,부서,비고\n202602,1101,현금및현금성자산,128540000,전사,\n202602,1201,매출채권,892110000,전사,",
  "손익계산서":   "기준월,계정코드,계정명,금액,부서,비고\n202602,4001,매출액,4820000000,전사,\n202602,5001,매출원가,2988400000,전사,",
  "LNG매출 부피": "기준월,고객명,용도,부피(천m3),단가,매출액\n202602,가나다A,가정용,1842,15420,28403640",
  "LNG매출 열량": "기준월,고객명,용도,열량(GJ),단가,매출액\n202602,가나다A,가정용,19341,1469,28412229",
};

const parseCSV = (text: string) => {
  const lines = text.trim().split("\n").map(l =>
    l.split(",").map(c => c.trim().replace(/^"|"$/g, ""))
  );
  if (lines.length < 2) return { headers: [] as string[], rows: [] as Record<string,string>[], error: "데이터가 없습니다." };
  const headers = lines[0];
  const rows = lines.slice(1).map((cols, i) => {
    const obj: Record<string,string> = {};
    headers.forEach((h, j) => { obj[h] = cols[j] ?? ""; });
    obj.__rowNum = String(i + 2);
    return obj;
  });
  return { headers, rows, error: null };
};

const validateRow = (row: Record<string,string>, fileType: FileType) => {
  const errors: string[] = [];
  REQUIRED_COLS[fileType].forEach(col => {
    if (!row[col] || row[col].trim() === "") errors.push(`'${col}' 필드가 비어 있습니다`);
  });
  ["금액","매출액","판매량","단가"].forEach(col => {
    if (row[col]) {
      const n = Number(row[col].replace(/,/g, ""));
      if (isNaN(n)) errors.push(`'${col}' 값이 숫자 형식이 아닙니다`);
    }
  });
  return errors;
};

type UploadItem = {
  id: number;
  name: string;
  detectedType: FileType | null;
  status: "파싱중" | "완료" | "오류있음" | "오류";
  headers: string[];
  rows: Record<string,string>[];
  successRows: Record<string,string>[];
  failRows: Record<string,string>[];
  total: number;
  ok: number;
  fail: number;
  errorMsg?: string;
};

export default function UploadPage() {
  const [uploads, setUploads]     = useState<UploadItem[]>([]);
  const [dragging, setDragging]   = useState(false);
  const [selPrev, setSelPrev]     = useState<number | null>(null);
  const [savedIds, setSavedIds]   = useState<Set<number>>(new Set());
  const [reportMonth, setMonth]   = useState("202602");
  const [toast, setToast]         = useState("");

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const processFile = async (file: File) => {
    const id = Date.now();
    const name = file.name;
    const ext = name.split(".").pop()?.toLowerCase();
    const detectedType = FILE_TYPES.find(t => name.includes(t)) ?? null;
    setUploads(prev => [...prev, { id, name, detectedType, status:"파싱중", headers:[], rows:[], successRows:[], failRows:[], total:0, ok:0, fail:0 }]);
    try {
      let text = "";
      if (ext === "csv") {
        text = await file.text();
      } else if (ext === "xlsx" || ext === "xls") {
        // SheetJS 사용 (실제 환경)
        const XLSX = (await import("xlsx")).default;
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type:"array" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        text = XLSX.utils.sheet_to_csv(ws);
      } else {
        throw new Error("지원하지 않는 형식입니다 (.csv, .xlsx만 가능)");
      }
      const { headers, rows, error } = parseCSV(text);
      if (error) throw new Error(error);
      const fileType = (detectedType ?? "손익계산서") as FileType;
      const successRows: Record<string,string>[] = [], failRows: Record<string,string>[] = [];
      rows.forEach(row => {
        const errs = validateRow(row, fileType);
        if (errs.length === 0) successRows.push({ ...row, __status:"성공" });
        else failRows.push({ ...row, __status:"실패", __errors: errs.join(" | ") });
      });
      setUploads(prev => prev.map(u => u.id === id ? {
        ...u, headers, rows, successRows, failRows,
        total: rows.length, ok: successRows.length, fail: failRows.length,
        status: failRows.length > 0 ? "오류있음" : "완료",
        detectedType: fileType,
      } : u));
    } catch (err: any) {
      setUploads(prev => prev.map(u => u.id === id ? { ...u, status:"오류", errorMsg: err.message } : u));
    }
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach(f => processFile(f));
  };

  const saveToDb = async (u: UploadItem) => {
    if (savedIds.has(u.id) || !u.detectedType) return;
    // 기존 데이터 삭제 (재업로드 시 중복 방지)
    await supabase.from("source_financial_records")
      .delete().eq("report_month", reportMonth).eq("source_type", u.detectedType);
    // 레코드 저장
    const records = u.successRows.map(row => ({
      report_month: reportMonth,
      source_type:  u.detectedType,
      account_code: row["계정코드"] || row["고객명"] || "",
      account_name: row["계정명"]   || row["용도"]   || "",
      amount:       Number((row["금액"] || row["매출액"] || "0").replace(/,/g,"")),
      quantity:     Number((row["부피(천m3)"] || row["열량(GJ)"] || "0").replace(/,/g,"")),
      department:   row["부서"] || "",
      note:         row["비고"] || "",
      file_name:    u.name,
      uploaded_by:  META.author,
    }));
    const { error: recErr } = await supabase.from("source_financial_records").insert(records);
    if (recErr) { showToast("저장 실패: " + recErr.message); return; }
    // 로그 저장
    await supabase.from("upload_logs").insert({
      report_month: reportMonth, file_name: u.name, file_type: u.detectedType,
      total_rows: u.total, success_rows: u.ok, failed_rows: u.fail, uploaded_by: META.author,
    });
    setSavedIds(prev => new Set([...prev, u.id]));
    showToast(`저장 완료: ${u.detectedType} ${u.ok}건`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">데이터 업로드</h1>
          <p className="text-sm text-gray-500 mt-0.5">원천 데이터를 업로드하고 DB에 저장합니다</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-500 font-medium">기준월</label>
          <select value={reportMonth} onChange={e => setMonth(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
            {MONTH_OPTIONS.map(m => <option key={m} value={m}>{fmtMonthFull(m)}</option>)}
          </select>
        </div>
      </div>

      {/* 드롭존 */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
        onClick={() => document.getElementById("fileInput")?.click()}
        className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all
          ${dragging ? "border-blue-400 bg-blue-50" : "border-gray-200 bg-white hover:border-blue-300 hover:bg-gray-50"}`}>
        <input id="fileInput" type="file" multiple accept=".csv,.xlsx,.xls" className="hidden"
          onChange={e => handleFiles(e.target.files)} />
        <div className="text-4xl mb-3">📂</div>
        <p className="text-sm font-semibold text-gray-700">파일을 끌어다 놓거나 클릭하여 선택</p>
        <p className="text-xs text-gray-400 mt-1">.xlsx, .xls, .csv · 여러 파일 동시 업로드</p>
      </div>

      {/* 파일 유형 카드 */}
      <div className="grid grid-cols-4 gap-3">
        {FILE_TYPES.map(t => {
          const saved = uploads.some(u => u.detectedType === t && savedIds.has(u.id));
          const uploaded = uploads.some(u => u.detectedType === t);
          return (
            <div key={t} className={`bg-white border rounded-xl p-3 flex items-center gap-2
              ${saved ? "border-emerald-300 bg-emerald-50" : uploaded ? "border-blue-200" : "border-gray-200"}`}>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-gray-800">{t}</div>
                <div className="text-[10px] mt-0.5">
                  {saved ? <span className="text-emerald-600 font-medium">DB 저장됨</span>
                    : uploaded ? <span className="text-blue-500">업로드됨</span>
                    : <span className="text-gray-400">대기중</span>}
                </div>
              </div>
              <button onClick={e => {
                e.stopPropagation();
                const blob = new Blob(["\uFEFF" + SAMPLE_CSV[t]], { type:"text/csv;charset=utf-8;" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url; a.download = t + "_예시양식.csv"; a.click(); URL.revokeObjectURL(url);
              }} className="text-[10px] text-blue-600 border border-blue-200 px-1.5 py-1 rounded hover:bg-blue-50">예시</button>
            </div>
          );
        })}
      </div>

      {/* 업로드 결과 */}
      {uploads.map(u => (
        <div key={u.id} className={`bg-white border rounded-xl overflow-hidden ${savedIds.has(u.id) ? "border-emerald-300" : "border-gray-200"}`}>
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-gray-800">{u.name}</span>
              {u.detectedType && <span className="text-[10px] bg-blue-50 text-blue-600 border border-blue-200 px-1.5 py-0.5 rounded-full">{u.detectedType}</span>}
              {savedIds.has(u.id) && <span className="text-[10px] bg-emerald-50 text-emerald-600 border border-emerald-200 px-1.5 py-0.5 rounded-full">DB 저장됨</span>}
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              {u.status === "파싱중"
                ? <span className="text-xs text-blue-500 animate-pulse">파싱 중...</span>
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
                    <th className="px-2 py-1.5 text-left w-8">행</th>
                    {u.headers.map(h => <th key={h} className="px-2 py-1.5 text-left">{h}</th>)}
                    <th className="px-2 py-1.5 text-center">상태</th>
                  </tr>
                </thead>
                <tbody>
                  {[...u.successRows, ...u.failRows].slice(0, 10).map((row, i) => (
                    <tr key={i} className={`border-b border-gray-100 ${row.__status === "실패" ? "bg-red-50" : i%2===0 ? "bg-white" : "bg-gray-50"}`}>
                      <td className="px-2 py-1.5 text-gray-300">{row.__rowNum}</td>
                      {u.headers.map(h => <td key={h} className="px-2 py-1.5">{row[h] || "-"}</td>)}
                      <td className="px-2 py-1.5 text-center">
                        {row.__status === "성공" ? <span className="text-emerald-600 font-bold">O</span>
                          : <span className="text-red-500 font-bold" title={row.__errors}>X</span>}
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
        <div className="text-center py-10 text-gray-300 text-sm">파일을 업로드하면 파싱, 검증 후 저장 버튼이 나타납니다</div>
      )}

      {toast && <div className="fixed bottom-6 right-6 bg-slate-900 text-white text-sm px-5 py-3 rounded-xl shadow-lg z-50">{toast}</div>}
    </div>
  );
}
