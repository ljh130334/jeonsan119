"use client";

import Link from "next/link";
import { useEffect } from "react";
import { FullScreenMessage } from "@/components/FullScreenMessage";
import { Button } from "@/components/ui/Button";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <FullScreenMessage title="문제가 발생했어요" description="일시적인 오류일 수 있어요. 잠시 후 다시 시도해 주세요.">
      <Button onClick={() => retry()}>다시 시도</Button>
      <Link
        href="/"
        className="flex h-10 items-center rounded-xl border border-ink/15 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:bg-ink/5"
      >
        처음으로
      </Link>
    </FullScreenMessage>
  );
}
