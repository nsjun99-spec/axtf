export const META = { company: "전북에너지서비스", author: "홍수삼" };

export type ISRow = {
  section: string;
  label: string;
  cy?: number | null;
  py?: number | null;
  note?: string;
  isSub?: boolean;
  isTotal?: boolean;
  isSubTotal?: boolean;
  isBold?: boolean;
  isGray?: boolean;
  isHighlight?: boolean;
  isFinal?: boolean;
};

export const RAW_CUMUL: ISRow[] = [
  { section:"판매량",    label:"가정용",                   cy:1842,  py:1790,  isSub:true },
  { section:"판매량",    label:"영업무용",                  cy:312,   py:298,   isSub:true },
  { section:"판매량",    label:"산업용",                    cy:4210,  py:3980,  isSub:true },
  { section:"판매량",    label:"수송용",                    cy:88,    py:95,    isSub:true },
  { section:"판매량",    label:"열병합용",                  cy:622,   py:588,   isSub:true },
  { section:"판매량",    label:"연료전지",                  cy:74,    py:68,    isSub:true },
  { section:"판매량",    label:"합 계",                     cy:7148,  py:6819,  isTotal:true },
  { section:"판매량",    label:"기타판매량",                 cy:203,   py:189,   isGray:true },
  { section:"매출총이익", label:"매 출 액",                  cy:28450, py:26980, isBold:true },
  { section:"매출총이익", label:"도시가스 판매량이익",  note:"순수 도시가스 판매량 매출총이익",       cy:4120,  py:3890,  isSub:true },
  { section:"매출총이익", label:"도시가스 기타판매량",  note:"기타판매량 금액 = (용도별판매량 - 용도별인수량) x 용도별 도매단가", cy:310, py:288, isSub:true },
  { section:"매출총이익", label:"도시가스 기타매출총액", note:"공사부담금이연수익, 계량기교체수익/비용, 수수료/임대수익 등", cy:180, py:165, isSub:true },
  { section:"매출총이익", label:"기타총이익(신규사업,집단E)", note:"신규사업(태양광,ESS,스팀,바이오가스 등), 집단에너지", cy:95, py:78, isSub:true },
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
  { section:"관관비",    label:"감가상각비", note:"무형자산상각비 포함, 사용권자산 제외(기타판관비로 금액 기입)", cy:215, py:208, isSub:true },
  { section:"관관비",    label:"복리후생비",                  cy:78,    py:72,    isSub:true },
  { section:"관관비",    label:"세금과공과",                  cy:62,    py:58,    isSub:true },
  { section:"관관비",    label:"기타관관비",                  cy:188,   py:172,   isSub:true },
  { section:"관관비",    label:"기타 소계",                   cy:543,   py:510,   isSubTotal:true },
  { section:"관관비",    label:"전체 관관비 소계",            cy:2453,  py:2329,  isTotal:true },
  { section:"기타손익",  label:"영업이익",                   cy:2252,  py:2092,  isBold:true },
  { section:"기타손익",  label:"기타수익",                   cy:88,    py:72,    isSub:true },
  { section:"기타손익",  label:"기타비용",                   cy:42,    py:38,    isSub:true },
  { section:"기타손익",  label:"기타손익 소계",              cy:46,    py:34,    isTotal:true },
  { section:"금융손익",  label:"순수입이자", note:"금융수익: 예금이자수익 / 금융비용: 리스부채이자비용(태양광, 리스차량)", cy:32, py:28, isSub:true },
  { section:"금융손익",  label:"기 타",                      cy:8,     py:6,     isSub:true },
  { section:"금융손익",  label:"금융손익 소계",              cy:40,    py:34,    isTotal:true },
  { section:"결산",      label:"세 전 이 익",               cy:2338,  py:2160,  isHighlight:true },
  { section:"결산",      label:"법 인 세",                  cy:512,   py:475,   isSub:true },
  { section:"결산",      label:"당기순이익",                 cy:1826,  py:1685,  isFinal:true },
];

export const RAW_MONTHLY: ISRow[] = RAW_CUMUL.map(r => ({
  ...r,
  cy: r.cy ? Math.round(r.cy * 0.478) : null,
  py: r.py ? Math.round(r.py * 0.469) : null,
}));
const setM = (label: string, cy: number, py: number) => {
  const i = RAW_MONTHLY.findIndex(r => r.label === label);
  if (i >= 0) { RAW_MONTHLY[i] = { ...RAW_MONTHLY[i], cy, py }; }
};
setM("매 출 액", 14380, 13620);
setM("영업이익", 1142, 1058);
setM("세 전 이 익", 1185, 1092);
setM("당기순이익", 925, 852);
setM("합 계", 3612, 3445);
setM("전체 관관비 소계", 1238, 1178);

export const MONTH_OPTIONS = ["202602","202601","202512","202511","202510","202509"];

export const fmtMonthFull = (ym: string) =>
  `${ym.slice(0,4)}년 ${parseInt(ym.slice(4))}월`;

export const buildMonthData = (base: ISRow[], ym: string): ISRow[] => {
  const baseYm = "202602";
  if (ym === baseYm) return base;
  const diff =
    (parseInt(ym.slice(0,4)) * 12 + parseInt(ym.slice(4))) -
    (parseInt(baseYm.slice(0,4)) * 12 + parseInt(baseYm.slice(4)));
  const ratio = 1 + diff * 0.022;
  return base.map(r => ({
    ...r,
    cy: r.cy ? Math.round(r.cy * ratio) : null,
    py: r.py ? Math.round(r.py * ratio * 0.96) : null,
  }));
};

export const FILE_TYPES = ["재무상태표","손익계산서","LNG매출 부피","LNG매출 열량"] as const;
export type FileType = typeof FILE_TYPES[number];

export const REQUIRED_COLS: Record<FileType, string[]> = {
  "재무상태표":   ["기준월","계정코드","계정명","금액","부서"],
  "손익계산서":   ["기준월","계정코드","계정명","금액","부서"],
  "LNG매출 부피": ["기준월","고객명","용도","부피(천m3)","단가","매출액"],
  "LNG매출 열량": ["기준월","고객명","용도","열량(GJ)","단가","매출액"],
};

export const downloadCSV = (rows: (string | number)[][], filename: string) => {
  const bom = "\uFEFF";
  const body = rows
    .map(r => r.map(c => (typeof c === "string" && c.includes(",")) ? `"${c}"` : c).join(","))
    .join("\n");
  const blob = new Blob([bom + body], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
};
