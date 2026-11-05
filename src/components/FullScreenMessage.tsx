import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";

// 404·오류처럼 레이아웃 없이 화면 전체로 보여주는 안내
export function FullScreenMessage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-5 py-16 text-center">
      <Logo />
      <h1 className="mt-8 text-2xl font-extrabold">{title}</h1>
      <p className="mt-2 text-[15px] text-ink/50">{description}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-2">{children}</div>
    </main>
  );
}
