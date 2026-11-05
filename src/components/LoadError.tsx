import { Button } from "@/components/ui/Button";

// 화면 데이터를 불러오지 못했을 때 안내 + 다시 시도
export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="mt-6 flex flex-col items-center rounded-3xl border border-ink/10 bg-white px-6 py-14 text-center">
      <p className="font-bold">데이터를 불러오지 못했어요</p>
      <p className="mt-1 text-sm text-ink/50">잠시 후 다시 시도해 주세요.</p>
      <Button variant="secondary" onClick={onRetry} className="mt-5">
        다시 시도
      </Button>
    </div>
  );
}
