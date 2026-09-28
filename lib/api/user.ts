import { useSyncExternalStore } from "react";

const USER_ID_KEY = "snip:userId";

/** `POST /api/users` 응답의 `id` 를 저장한다 */
export function setStoredUserId(id: number) {
  localStorage.setItem(USER_ID_KEY, String(id));
  window.dispatchEvent(new StorageEvent("storage", { key: USER_ID_KEY }));
}

function readUserId(): number | null {
  try {
    const raw = localStorage.getItem(USER_ID_KEY);
    const id = raw === null ? NaN : Number(raw);
    return Number.isInteger(id) ? id : null;
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

/** 저장된 사용자 id. 서버 렌더링 중이거나 저장된 값이 없으면 null */
export function useUserId() {
  return useSyncExternalStore(subscribe, readUserId, () => null);
}
