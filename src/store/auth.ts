import { create } from "zustand";
import { getCurrentProfile, onSignedOut, signIn, signOut } from "@/lib/api";
import type { Profile } from "@/types";

interface AuthState {
  user: Profile | null;
  hydrated: boolean; // 저장된 로그인 세션 확인이 끝났는지
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  hydrated: false,
  login: async (email, password) => set({ user: await signIn(email, password) }),
  logout: async () => {
    await signOut();
    set({ user: null });
  },
}));

// 새로고침해도 로그인이 유지되도록 저장된 세션을 복원. 세션 만료나 다른 탭 로그아웃도 반영
if (typeof window !== "undefined") {
  getCurrentProfile()
    .catch(() => null)
    .then((user) => useAuthStore.setState({ user, hydrated: true }));
  onSignedOut(() => useAuthStore.setState({ user: null }));
}

// 세션 복원 전(서버 렌더 포함)에는 false
export function useAuthHydrated(): boolean {
  return useAuthStore((s) => s.hydrated);
}
