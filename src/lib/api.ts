// 모든 데이터 접근은 이 파일을 통한다.
import type {
  AiResult,
  ChatMessage,
  Faq,
  Profile,
  Ticket,
  TicketCategory,
  TicketNote,
  TicketPriority,
  TicketStatus,
} from "@/types";
import { supabase } from "./supabase";

// Supabase 응답에서 오류는 예외로 바꾸고 데이터만 꺼낸다
function unwrap<T>({ data, error }: { data: unknown; error: { message: string } | null }): T {
  if (error) throw new Error(error.message);
  return data as T;
}

const LOGIN_FAILED = "로그인하지 못했어요. 잠시 후 다시 시도해 주세요.";

export async function signIn(email: string, password: string): Promise<Profile> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    throw new Error(error.code === "invalid_credentials" ? "이메일 또는 비밀번호가 맞지 않아요." : LOGIN_FAILED);
  }
  try {
    return unwrap<Profile>(await supabase.from("profiles").select("*").eq("id", data.user.id).single());
  } catch {
    // 프로필이 없으면 화면을 쓸 수 없으므로 세션을 남기지 않음
    await signOut();
    throw new Error(LOGIN_FAILED);
  }
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut({ scope: "local" });
}

export async function getCurrentProfile(): Promise<Profile | null> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return null;
  return unwrap<Profile | null>(await supabase.from("profiles").select("*").eq("id", session.user.id).maybeSingle());
}

export function onSignedOut(callback: () => void): void {
  supabase.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_OUT") callback();
  });
}

export async function getProfiles(): Promise<Profile[]> {
  return unwrap<Profile[]>(await supabase.from("profiles").select("*"));
}

export async function getAdmins(): Promise<Profile[]> {
  return unwrap<Profile[]>(await supabase.from("profiles").select("*").eq("role", "admin"));
}

export async function getFaqs(): Promise<Faq[]> {
  return unwrap<Faq[]>(await supabase.from("faqs").select("*").order("id"));
}

export async function getTickets(): Promise<Ticket[]> {
  return unwrap<Ticket[]>(await supabase.from("tickets").select("*").order("id"));
}

export async function getMyTickets(requesterId: string): Promise<Ticket[]> {
  return unwrap<Ticket[]>(await supabase.from("tickets").select("*").eq("requester_id", requesterId));
}

export async function getTicket(id: number): Promise<Ticket | null> {
  return unwrap<Ticket | null>(await supabase.from("tickets").select("*").eq("id", id).maybeSingle());
}

export interface CreateTicketInput {
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  requester_id: string;
  ai_summary: string | null;
  chat_log: ChatMessage[];
}

// 담당자는 DB 트리거가 카테고리로 배정
export async function createTicket(input: CreateTicketInput): Promise<Ticket> {
  return unwrap<Ticket>(await supabase.from("tickets").insert(input).select().single());
}

// started_at / resolved_at / updated_at은 DB 트리거가 기록
export async function updateTicketStatus(id: number, status: TicketStatus): Promise<Ticket> {
  return unwrap<Ticket>(await supabase.from("tickets").update({ status }).eq("id", id).select().single());
}

export async function assignTicket(id: number, assigneeId: string | null): Promise<Ticket> {
  return unwrap<Ticket>(
    await supabase.from("tickets").update({ assignee_id: assigneeId }).eq("id", id).select().single(),
  );
}

export interface TicketStats {
  total: number;
  byStatus: Record<TicketStatus, number>;
  byCategory: Record<TicketCategory, number>;
  byPriority: Record<TicketPriority, number>;
  openUrgent: number; // 아직 처리 시작 전(접수 상태)인 긴급 건
  resolvedCount: number; // 평균 처리시간 계산에 쓰인 완료 건수
  avgResolutionMs: number | null; // 평균 처리시간 = resolved_at - created_at (완료 건 없으면 null)
}

export async function getStats(): Promise<TicketStats> {
  const tickets = await getTickets();
  const stats: TicketStats = {
    total: tickets.length,
    byStatus: { open: 0, in_progress: 0, done: 0 },
    byCategory: { network: 0, hardware: 0, software: 0, account: 0, etc: 0 },
    byPriority: { urgent: 0, normal: 0 },
    openUrgent: 0,
    resolvedCount: 0,
    avgResolutionMs: null,
  };
  let resolvedTotalMs = 0;
  for (const t of tickets) {
    stats.byStatus[t.status]++;
    stats.byCategory[t.category]++;
    stats.byPriority[t.priority]++;
    if (t.priority === "urgent" && t.status === "open") stats.openUrgent++;
    if (t.status === "done" && t.resolved_at) {
      stats.resolvedCount++;
      resolvedTotalMs += new Date(t.resolved_at).getTime() - new Date(t.created_at).getTime();
    }
  }
  if (stats.resolvedCount > 0) stats.avgResolutionMs = resolvedTotalMs / stats.resolvedCount;
  return stats;
}

export async function getTicketNotes(ticketId: number): Promise<TicketNote[]> {
  return unwrap<TicketNote[]>(
    await supabase.from("ticket_notes").select("*").eq("ticket_id", ticketId).order("created_at"),
  );
}

export async function addTicketNote(
  ticketId: number,
  authorId: string,
  body: string,
): Promise<TicketNote> {
  return unwrap<TicketNote>(
    await supabase.from("ticket_notes").insert({ ticket_id: ticketId, author_id: authorId, body }).select().single(),
  );
}

// 챗봇 응답 + 분류를 한 번에 반환. API 키는 서버에만 있으므로 Route Handler를 거친다
export async function sendChatMessage(messages: ChatMessage[]): Promise<AiResult> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token}` },
    body: JSON.stringify({ messages }),
  });
  if (!response.ok) throw new Error(`챗봇 응답 실패: ${response.status}`);
  return response.json();
}
