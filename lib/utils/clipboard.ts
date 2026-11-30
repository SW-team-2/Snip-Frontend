// navigator.clipboard 는 보안 컨텍스트(HTTPS · localhost)에서만 존재한다.
// dev·운영 서버는 http://<IP> 로 열리므로 undefined 이고, 이때는 숨긴 textarea 를 선택해 복사한다.
export async function copyText(text: string): Promise<void> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // 권한 거부 등으로 실패하면 아래 방식으로 한 번 더 시도한다.
    }
  }
  copyWithSelection(text);
}

function copyWithSelection(text: string): void {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", ""); // 모바일에서 키보드가 뜨지 않게
  textarea.style.position = "fixed"; // 페이지가 스크롤되지 않게
  textarea.style.top = "0";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    const copied = document.execCommand("copy"); // NOSONAR: deprecated 이지만 비보안 컨텍스트(http)에서 쓸 수 있는 유일한 복사 방법
    if (!copied) throw new Error("copy command failed");
  } finally {
    textarea.remove();
  }
}
