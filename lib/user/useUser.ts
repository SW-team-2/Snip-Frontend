import { useSyncExternalStore } from "react";

// POST /api/users 응답 중 이후 요청(X-User-Id)에 필요한 값만 저장한다.
export interface StoredUser {
  id: number;
  name: string;
}

// 닉네임 입력 결과: 신규(201) / 기존(200) 방문자
export type VisitorType = "new" | "returning";

const STORAGE_KEY = "snip:user";
const CHANGE_EVENT = "snip:user-change";

let cachedRaw: string | null = null;
let cachedUser: StoredUser | null = null;
// 입장 직후 안내용이라 localStorage 에 저장하지 않고 새로고침 전까지만 유지한다.
// 다른 탭에서 사용자가 바뀐 경우를 가리기 위해 userId 를 함께 둔다.
let visitorEntry: { userId: number; type: VisitorType } | null = null;

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function parse(raw: string | null): StoredUser | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    if (typeof value?.id === "number" && typeof value?.name === "string") {
      return { id: value.id, name: value.name };
    }
  } catch {
    // 손상된 값은 없는 것으로 취급
  }
  return null;
}

// useSyncExternalStore 는 같은 값이면 같은 참조를 돌려받아야 하므로 raw 문자열 기준으로 캐시한다.
function getSnapshot(): StoredUser | null {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedUser = parse(raw);
  }
  return cachedUser;
}

// 서버에서는 localStorage 를 알 수 없으므로 "아직 모름(undefined)" 으로 렌더링한다.
function getServerSnapshot(): undefined {
  return undefined;
}

function getVisitorEntrySnapshot() {
  return visitorEntry;
}

function getServerVisitorEntrySnapshot() {
  return null;
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function notify() {
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function saveStoredUser(user: StoredUser, visitorType?: VisitorType) {
  visitorEntry = visitorType ? { userId: user.id, type: visitorType } : null;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ id: user.id, name: user.name }));
  } catch {
    // 저장이 막힌 환경(시크릿 모드 등)에서는 이번 탭에서만 유지된다.
    cachedRaw = null;
    cachedUser = { id: user.id, name: user.name };
  }
  notify();
}

export function clearStoredUser() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // 무시
  }
  cachedRaw = null;
  cachedUser = null;
  visitorEntry = null;
  notify();
}

/**
 * user 값
 * - undefined: 아직 확인 전(서버 렌더링/하이드레이션 직전)
 * - null: 닉네임 미입력
 * - StoredUser: 입력 완료
 *
 * visitorType 값: 이번 탭에서 닉네임을 입력해 입장한 경우에만 있고, 새로고침 후에는 null
 */
export function useUser() {
  const user = useSyncExternalStore<StoredUser | null | undefined>(subscribe, getSnapshot, getServerSnapshot);
  const entry = useSyncExternalStore(subscribe, getVisitorEntrySnapshot, getServerVisitorEntrySnapshot);
  const visitorType = user && entry?.userId === user.id ? entry.type : null;
  return { user, visitorType, saveUser: saveStoredUser, clearUser: clearStoredUser };
}
