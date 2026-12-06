// 링크 만료 선택 (단축 화면 · 대시보드 만료 수정에서 함께 쓴다)

const DAY_MS = 24 * 60 * 60 * 1000;

export const EXPIRY_OPTIONS = [
  { value: "none", label: "만료 없음" },
  { value: "1", label: "1일 뒤" },
  { value: "7", label: "7일 뒤" },
  { value: "30", label: "30일 뒤" },
  { value: "custom", label: "직접 선택" },
] as const;

export type ExpiryPreset = (typeof EXPIRY_OPTIONS)[number]["value"];

// datetime-local 값 형식 (로컬 시각): "2026-12-13T14:05"
export function toLocalInputValue(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// 선택한 만료를 UTC ISO 로 바꾼다. 만료 없음 → null. 직접 선택이 비었거나 지난 시각이면 오류 문구.
export function resolveExpiresAt(preset: ExpiryPreset, customValue: string): { expiresAt: string | null; error: string | null } {
  if (preset === "none") return { expiresAt: null, error: null };
  if (preset !== "custom") return { expiresAt: new Date(Date.now() + Number(preset) * DAY_MS).toISOString(), error: null };
  const time = customValue ? new Date(customValue).getTime() : Number.NaN;
  if (Number.isNaN(time)) return { expiresAt: null, error: "만료 날짜와 시간을 선택해 주세요." };
  if (time <= Date.now()) return { expiresAt: null, error: "만료 시각은 지금 이후로 선택해 주세요." };
  return { expiresAt: new Date(time).toISOString(), error: null };
}
