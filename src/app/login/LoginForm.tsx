"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { ROLE_HOME } from "@/lib/constants";
import { useAuthHydrated, useAuthStore } from "@/store/auth";

const INPUT_CLASS =
  "mt-1.5 h-12 w-full rounded-xl border border-ink/15 bg-white px-4 text-[15px] transition-colors placeholder:text-ink/35 focus:border-primary focus:outline-none";

export function LoginForm() {
  const router = useRouter();
  const hydrated = useAuthHydrated();
  const user = useAuthStore((s) => s.user);
  const login = useAuthStore((s) => s.login);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // 이미 로그인했거나 방금 로그인하면 역할별 첫 화면으로
  useEffect(() => {
    if (hydrated && user) router.replace(ROLE_HOME[user.role]);
  }, [hydrated, user, router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "로그인하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 flex flex-1 flex-col">
      <label className="block text-sm font-semibold">
        이메일
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
          placeholder="name@example.com"
          className={INPUT_CLASS}
        />
      </label>
      <label className="mt-4 block text-sm font-semibold">
        비밀번호
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
          className={INPUT_CLASS}
        />
      </label>

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-coral/10 px-4 py-3 text-sm font-semibold text-coral">
          {error}
        </p>
      )}

      <Button type="submit" disabled={submitting} size="lg" className="mt-auto w-full md:mt-8">
        {submitting ? "로그인 중…" : "로그인"}
      </Button>
    </form>
  );
}
