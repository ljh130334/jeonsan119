"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { LogoSymbol } from "@/components/Logo";
import { Badge } from "@/components/ui/Badge";
import { createTicket, getProfiles, sendChatMessage } from "@/lib/api";
import { CATEGORY_LABEL, PRIORITY_COLOR, PRIORITY_LABEL, formatTicketId } from "@/lib/constants";
import { useAuthStore } from "@/store/auth";
import type { AiResult, ChatMessage, Profile, Ticket } from "@/types";

type NewChatItem = { kind: "user" | "bot"; content: string } | { kind: "ticket"; ticket: Ticket };
type ChatItem = NewChatItem & { id: number };

// FAQ로 답한 직후 상태. "해결 안 됐어요"를 누르면 이 내용으로 티켓을 만든다
interface PendingFaq {
  itemId: number;
  result: AiResult;
}

// 접수 여부를 묻는 중인 상태. 사용자가 버튼을 눌러야 티켓을 만든다
interface PendingConfirm {
  itemId: number;
  result: AiResult;
  log: ChatMessage[];
}

const RESOLVED = "해결됐어요";
const NOT_RESOLVED = "해결 안 됐어요";
const FILE_TICKET = "접수하기";
const SKIP_TICKET = "접수 안 할게요";
const CONFIRM_QUESTION = "담당자에게 접수해 드릴까요?";
// 이보다 짧은 입력(공백 제외)은 접수하지 않고 자세히 물어봄
const MIN_QUESTION_LENGTH = 5;
const SUGGESTIONS = ["비밀번호를 잊어버렸어요", "프린터에서 인쇄가 안 돼요", "3층 회의실 인터넷이 안 돼요. 급해요!"];

export function ChatRoom() {
  const user = useAuthStore((s) => s.user);
  const [items, setItems] = useState<ChatItem[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState<PendingFaq | null>(null);
  const [confirm, setConfirm] = useState<PendingConfirm | null>(null);
  // 진행 중인 문의의 대화. 접수하거나 해결되면 비워서 다음 문의와 섞이지 않게 한다
  const [conversation, setConversation] = useState<ChatMessage[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const nextId = useRef(1);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 실패해도 챗봇은 쓸 수 있으므로 무시. 접수증 담당자 이름만 대체 문구로 표시
    getProfiles()
      .then(setProfiles)
      .catch(() => {});
  }, []);

  // 새 메시지·로딩 표시가 생기면 맨 아래로
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [items, loading]);

  function push(item: NewChatItem) {
    const id = nextId.current++;
    setItems((prev) => [...prev, { ...item, id }]);
    return id;
  }

  function fileTicket(result: AiResult, log: ChatMessage[]) {
    if (!user) throw new Error("로그인이 필요합니다.");
    return createTicket({
      title: result.title,
      description: log
        .filter((m) => m.role === "user" && m.content !== NOT_RESOLVED && m.content !== FILE_TICKET)
        .map((m) => m.content)
        .join("\n"),
      category: result.category,
      priority: result.priority,
      requester_id: user.id,
      ai_summary: result.summary,
      chat_log: log,
    });
  }

  async function send(text: string) {
    const question = text.trim();
    if (!question || loading || confirm) return;
    setInput("");
    setPending(null);
    push({ kind: "user", content: question });
    // 되묻기에 대한 답은 "3층"처럼 짧을 수 있으므로 첫 문의에만 적용
    if (conversation.length === 0 && question.replace(/\s/g, "").length < MIN_QUESTION_LENGTH) {
      push({ kind: "bot", content: "어떤 문제인지 조금 더 자세히 알려주세요.\n예) 프린터에서 인쇄가 안 돼요" });
      return;
    }
    setLoading(true);
    try {
      const asked: ChatMessage[] = [...conversation, { role: "user", content: question }];
      const result = await sendChatMessage(asked);
      const log: ChatMessage[] = [...asked, { role: "assistant", content: result.reply }];
      if (result.needs_clarification) {
        push({ kind: "bot", content: result.reply });
        setConversation(log);
      } else if (result.resolved_by_faq) {
        const itemId = push({ kind: "bot", content: result.reply });
        setPending({ itemId, result });
        setConversation(log);
      } else {
        const itemId = push({ kind: "bot", content: result.reply });
        setConfirm({ itemId, result, log });
      }
    } catch {
      push({ kind: "bot", content: "일시적인 오류가 발생했어요. 잠시 후 다시 시도해 주세요." });
    } finally {
      setLoading(false);
    }
  }

  function handleNotResolved() {
    if (!pending || loading) return;
    const { result } = pending;
    setPending(null);
    push({ kind: "user", content: NOT_RESOLVED });
    const itemId = push({ kind: "bot", content: CONFIRM_QUESTION });
    setConfirm({
      itemId,
      result,
      log: [...conversation, { role: "user", content: NOT_RESOLVED }, { role: "assistant", content: CONFIRM_QUESTION }],
    });
  }

  async function handleFileTicket() {
    if (!confirm || loading) return;
    push({ kind: "user", content: FILE_TICKET });
    setLoading(true);
    try {
      const ticket = await fileTicket(confirm.result, [...confirm.log, { role: "user", content: FILE_TICKET }]);
      push({ kind: "bot", content: "문의를 접수했어요. 담당자가 확인 후 연락드릴게요." });
      push({ kind: "ticket", ticket });
      setConfirm(null);
      setConversation([]);
    } catch {
      // 다시 시도할 수 있도록 오류 안내 아래에 버튼을 다시 보여줌
      const itemId = push({ kind: "bot", content: "접수 중 오류가 발생했어요. 잠시 후 다시 시도해 주세요." });
      setConfirm({ ...confirm, itemId });
    } finally {
      setLoading(false);
    }
  }

  function handleSkipTicket() {
    if (!confirm || loading) return;
    setConfirm(null);
    setConversation([]);
    push({ kind: "user", content: SKIP_TICKET });
    push({ kind: "bot", content: "알겠어요, 접수하지 않았어요. 다른 문제가 있으면 언제든 말씀해 주세요." });
  }

  function handleResolved() {
    if (!pending || loading) return;
    setPending(null);
    setConversation([]);
    push({ kind: "user", content: RESOLVED });
    push({ kind: "bot", content: "도움이 되어 다행이에요. 다른 문제가 있으면 언제든 말씀해 주세요." });
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    send(input);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    // 한글 조합 중 Enter는 무시 (마지막 글자가 한 번 더 전송되는 문제 방지)
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send(input);
    }
  }

  // 담당자는 배정됐는데 이름을 못 불러온 경우 "미배정"으로 잘못 보이지 않게 구분
  const nameOf = (id: string | null) =>
    id === null ? "미배정" : (profiles.find((p) => p.id === id)?.name ?? "배정 완료");

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col">
      <div className="flex-1 space-y-4">
        <BotRow>
          <Bubble>
            안녕하세요{user ? `, ${user.name}님` : ""}! 전산 문의를 편하게 남겨주세요.
            <br />
            자주 묻는 질문이면 바로 답해드리고, 아니면 담당자 접수를 도와드릴게요.
          </Bubble>
        </BotRow>

        {items.length === 0 && (
          <div className="flex flex-wrap gap-2 pl-11">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="rounded-full border border-ink/10 bg-white px-3.5 py-2 text-sm font-medium text-ink/70 transition-colors hover:border-primary/40 hover:text-primary"
              >
                {s}
              </button>
            ))}
            <Link
              href="/faq"
              className="rounded-full px-3.5 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/5"
            >
              자주 묻는 질문 보기
            </Link>
          </div>
        )}

        {items.map((item, i) => {
          // 봇 메시지가 연달아 오면 아바타는 첫 번째에만
          const continued = i > 0 && items[i - 1].kind !== "user";
          if (item.kind === "user") {
            return (
              <div key={item.id} className="flex justify-end">
                <p className="max-w-[80%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-[15px] leading-relaxed break-words whitespace-pre-wrap text-white">
                  {item.content}
                </p>
              </div>
            );
          }
          if (item.kind === "ticket") {
            return (
              <BotRow key={item.id} hideAvatar>
                <TicketReceipt ticket={item.ticket} assigneeName={nameOf(item.ticket.assignee_id)} />
              </BotRow>
            );
          }
          return (
            <BotRow key={item.id} hideAvatar={continued}>
              <Bubble>{item.content}</Bubble>
              {pending?.itemId === item.id && (
                <Choices
                  primary={RESOLVED}
                  secondary={NOT_RESOLVED}
                  onPrimary={handleResolved}
                  onSecondary={handleNotResolved}
                  disabled={loading}
                />
              )}
              {confirm?.itemId === item.id && !loading && (
                <Choices
                  primary={FILE_TICKET}
                  secondary={SKIP_TICKET}
                  onPrimary={handleFileTicket}
                  onSecondary={handleSkipTicket}
                  disabled={loading}
                />
              )}
            </BotRow>
          );
        })}

        {loading && (
          <BotRow hideAvatar={items.at(-1)?.kind !== "user"}>
            <div className="flex h-11 items-center gap-1 rounded-2xl rounded-tl-md border border-ink/5 bg-white px-4" role="status" aria-label="답변을 작성하고 있어요">
              {[0, 150, 300].map((delay) => (
                <span
                  key={delay}
                  className="size-1.5 animate-bounce rounded-full bg-ink/30"
                  style={{ animationDelay: `${delay}ms` }}
                />
              ))}
            </div>
          </BotRow>
        )}
        {/* 고정 입력창(+모바일 탭바)에 가려지지 않을 만큼 여유를 두고 스크롤 */}
        <div ref={endRef} className="scroll-mb-40 md:scroll-mb-28" />
      </div>

      {/* 모바일은 하단 탭바(약 60px) 위에 붙임 */}
      <form
        onSubmit={handleSubmit}
        className="sticky bottom-[calc(3.75rem+env(safe-area-inset-bottom))] mt-6 bg-background pt-2 pb-3 md:bottom-0 md:pb-6"
      >
        <div className="flex items-end gap-2 rounded-2xl border border-ink/10 bg-white p-2 pl-4 transition-colors focus-within:border-primary">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            disabled={confirm !== null}
            placeholder={confirm ? "위 버튼에서 접수 여부를 선택해 주세요" : "어떤 문제가 있으신가요?"}
            aria-label="문의 내용"
            className="field-sizing-content max-h-32 min-h-10 flex-1 resize-none bg-transparent py-2 text-[15px] leading-6 placeholder:text-ink/35 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading || confirm !== null}
            aria-label="보내기"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white transition-colors hover:bg-primary/90 disabled:bg-primary/30"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}

function Choices({
  primary,
  secondary,
  onPrimary,
  onSecondary,
  disabled,
}: {
  primary: string;
  secondary: string;
  onPrimary: () => void;
  onSecondary: () => void;
  disabled: boolean;
}) {
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      <button
        onClick={onPrimary}
        disabled={disabled}
        className="rounded-full bg-primary/10 px-3.5 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/15 disabled:opacity-50"
      >
        {primary}
      </button>
      <button
        onClick={onSecondary}
        disabled={disabled}
        className="rounded-full border border-ink/15 bg-white px-3.5 py-2 text-sm font-semibold text-ink/70 transition-colors hover:border-ink/30 hover:text-ink disabled:opacity-50"
      >
        {secondary}
      </button>
    </div>
  );
}

function BotRow({ children, hideAvatar }: { children: ReactNode; hideAvatar?: boolean }) {
  return (
    <div className="flex gap-3">
      {hideAvatar ? <span className="w-8 shrink-0" /> : <LogoSymbol className="size-8 shrink-0" />}
      <div className="flex min-w-0 max-w-[85%] flex-col items-start">{children}</div>
    </div>
  );
}

function Bubble({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-2xl rounded-tl-md border border-ink/5 bg-white px-4 py-2.5 text-[15px] leading-relaxed break-words whitespace-pre-wrap">
      {children}
    </p>
  );
}

function TicketReceipt({ ticket, assigneeName }: { ticket: Ticket; assigneeName: string }) {
  return (
    <div className="w-72 max-w-full rounded-2xl border border-ink/10 bg-white p-5">
      <p className="text-sm font-semibold text-primary">접수 완료</p>
      <p className="mt-1 text-3xl font-extrabold tabular-nums">{formatTicketId(ticket.id)}</p>
      <p className="mt-1 text-sm text-ink/50">접수번호로 처리 상황을 확인할 수 있어요.</p>
      <dl className="mt-4 grid grid-cols-[56px_1fr] gap-x-3 gap-y-2 border-t border-ink/5 pt-4 text-sm">
        <dt className="text-ink/45">제목</dt>
        <dd className="font-semibold break-words">{ticket.title}</dd>
        <dt className="text-ink/45">분류</dt>
        <dd className="flex flex-wrap gap-1.5">
          <Badge className="bg-background text-ink/60">{CATEGORY_LABEL[ticket.category]}</Badge>
          <Badge className={PRIORITY_COLOR[ticket.priority]}>{PRIORITY_LABEL[ticket.priority]}</Badge>
        </dd>
        <dt className="text-ink/45">담당자</dt>
        <dd className="font-semibold">{assigneeName}</dd>
      </dl>
      <Link
        href={`/my-tickets?id=${ticket.id}`}
        className="mt-4 flex h-10 items-center justify-center rounded-xl bg-background text-sm font-semibold text-ink/70 transition-colors hover:bg-ink/5"
      >
        내 문의에서 보기
      </Link>
    </div>
  );
}
