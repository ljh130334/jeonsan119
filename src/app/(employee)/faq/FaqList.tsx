"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LoadError } from "@/components/LoadError";
import { getFaqs } from "@/lib/api";
import { CATEGORY_LABEL } from "@/lib/constants";
import type { Faq, TicketCategory } from "@/types";

const CATEGORIES = Object.keys(CATEGORY_LABEL) as TicketCategory[];

export function FaqList() {
  const [faqs, setFaqs] = useState<Faq[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadKey, setLoadKey] = useState(0);

  useEffect(() => {
    getFaqs()
      .then((f) => {
        setFaqs(f);
        setLoadFailed(false);
      })
      .catch(() => setLoadFailed(true));
  }, [loadKey]);

  function retryLoad() {
    setLoadFailed(false);
    setLoadKey((k) => k + 1);
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <h1 className="text-2xl font-extrabold">자주 묻는 질문</h1>
      <p className="mt-1 text-sm text-ink/50">질문을 누르면 해결 방법을 볼 수 있어요.</p>

      {loadFailed ? (
        <LoadError onRetry={retryLoad} />
      ) : faqs === null ? (
        <p className="mt-10 text-center text-sm text-ink/40">불러오는 중…</p>
      ) : faqs.length === 0 ? (
        <p className="mt-6 rounded-3xl border border-ink/10 bg-white px-6 py-14 text-center font-bold">
          아직 등록된 질문이 없어요
        </p>
      ) : (
        <div className="mt-6 space-y-6">
          {CATEGORIES.filter((c) => faqs.some((f) => f.category === c)).map((c) => (
            <section key={c}>
              <h2 className="mb-2 text-sm font-bold text-ink/50">{CATEGORY_LABEL[c]}</h2>
              <ul className="space-y-2">
                {faqs
                  .filter((f) => f.category === c)
                  .map((f) => (
                    <li key={f.id}>
                      <details className="group rounded-2xl border border-ink/10 bg-white">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl p-4 text-[15px] font-bold [&::-webkit-details-marker]:hidden">
                          {f.question}
                          <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-ink/35 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                            <path d="M6 9l6 6 6-6" />
                          </svg>
                        </summary>
                        <p className="border-t border-ink/5 p-4 text-sm leading-relaxed break-words whitespace-pre-wrap text-ink/70">
                          {f.answer}
                        </p>
                      </details>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {faqs !== null && (
        <div className="mt-8 flex flex-col items-center rounded-2xl bg-primary/5 p-5 text-center">
          <p className="text-sm font-semibold">찾는 내용이 없거나 해결되지 않았나요?</p>
          <Link
            href="/chat"
            className="mt-3 flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary/90"
          >
            챗봇에 문의하기
          </Link>
        </div>
      )}
    </div>
  );
}
