"use client";

import { useUser, type VisitorType } from "@/lib/user/useUser";

const MESSAGES: Record<VisitorType, string> = {
  new: "신규 방문자입니다.",
  returning: "기존 방문자입니다.",
};

// 이번 탭에서 닉네임을 입력해 입장했을 때만 보인다. 새로고침 후에는 표시하지 않는다.
export function VisitorTypeNotice({ className }: { className?: string }) {
  const { visitorType } = useUser();
  if (!visitorType) return null;

  return (
    <p role="status" className={className}>
      {MESSAGES[visitorType]}
    </p>
  );
}
