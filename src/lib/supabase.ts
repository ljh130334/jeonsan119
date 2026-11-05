import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key) throw new Error("Supabase 환경 변수가 없습니다. .env.local을 확인해 주세요.");

// 브라우저용 클라이언트. 로그인 세션은 localStorage에 보관되고 RLS가 권한을 검사한다
export const supabase = createClient(url, key);
