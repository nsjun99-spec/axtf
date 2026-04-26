import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const supabase = (supabaseUrl && supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/* ---------------------------------------------------------------
   Supabase SQL Editor ?먯꽌 ?꾨옒 SQL???ㅽ뻾?섎㈃ ?뚯씠釉붿씠 ?앹꽦?⑸땲??
   (Settings > SQL Editor > New query)
----------------------------------------------------------------
create table if not exists source_financial_records (
  id            bigserial primary key,
  report_month  text not null,
  source_type   text not null,
  account_code  text,
  account_name  text,
  amount        numeric default 0,
  quantity      numeric default 0,
  department    text,
  note          text,
  file_name     text,
  uploaded_by   text,
  uploaded_at   timestamptz default now(),
  created_at    timestamptz default now()
);

create table if not exists upload_logs (
  id            bigserial primary key,
  report_month  text not null,
  file_name     text,
  file_type     text,
  total_rows    int default 0,
  success_rows  int default 0,
  failed_rows   int default 0,
  uploaded_by   text,
  uploaded_at   timestamptz default now()
);

create table if not exists mapping_rules (
  id            bigserial primary key,
  source_type   text not null,
  account_code  text,
  account_name  text,
  target_report text,
  target_key    text,
  formula       text default 'SUM',
  priority      int default 1,
  is_active     boolean default true,
  created_at    timestamptz default now()
);

create table if not exists generated_reports (
  id               bigserial primary key,
  report_month     text not null,
  report_type      text,
  period           text,
  version_no       int default 1,
  status           text default 'draft',
  comment          text,
  generated_by     text,
  generated_at     timestamptz default now()
);
--------------------------------------------------------------- */

export type SourceRecord = {
  id?: number;
  report_month: string;
  source_type: string;
  account_code?: string;
  account_name?: string;
  amount?: number;
  quantity?: number;
  department?: string;
  note?: string;
  file_name?: string;
  uploaded_by?: string;
  uploaded_at?: string;
};

export type UploadLog = {
  id?: number;
  report_month: string;
  file_name?: string;
  file_type?: string;
  total_rows?: number;
  success_rows?: number;
  failed_rows?: number;
  uploaded_by?: string;
  uploaded_at?: string;
};
