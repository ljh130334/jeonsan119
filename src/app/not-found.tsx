import Link from "next/link";
import { FullScreenMessage } from "@/components/FullScreenMessage";

export default function NotFound() {
  return (
    <FullScreenMessage title="페이지를 찾을 수 없어요" description="주소가 잘못되었거나 없어진 페이지예요.">
      <Link
        href="/"
        className="flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary/90"
      >
        처음으로
      </Link>
    </FullScreenMessage>
  );
}
