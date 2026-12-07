import { expect, test, type Page } from "@playwright/test";

async function enterWithNickname(page: Page, nickname: string) {
  await page.getByRole("textbox", { name: "닉네임" }).fill(nickname);
  await page.getByRole("button", { name: "시작하기" }).click();
  await expect(page.getByRole("status")).toHaveText("신규 방문자입니다.");
}

async function shorten(page: Page, { originalUrl, customCode }: { originalUrl: string; customCode?: string }) {
  await page.getByRole("textbox", { name: "단축할 URL" }).fill(originalUrl);
  if (customCode !== undefined) {
    // 코드 입력칸은 처음에 접혀 있고, 한 번 펼치면 그대로 열려 있다.
    const codeToggle = page.getByRole("button", { name: "단축 코드 직접 정하기" });
    if (await codeToggle.isVisible()) await codeToggle.click();
    await page.getByRole("textbox", { name: "단축 코드 직접 정하기" }).fill(customCode);
  }
  await page.getByRole("button", { name: "URL 단축하기" }).click();
}

test("코드를 정해 단축하고 결과 카드에서 이름을 붙이면 대시보드 목록에도 보인다", async ({ page }) => {
  const originalUrl = "https://example.com/e2e/custom-code";

  await page.goto("/links");
  await enterWithNickname(page, "e2e이름");
  // 첫 화면에는 URL 입력칸만 있고 코드 입력칸은 접혀 있다.
  await expect(page.getByRole("textbox", { name: "단축 코드 직접 정하기" })).toHaveCount(0);
  await shorten(page, { originalUrl, customCode: "notice_01" });

  const shortLink = page.getByRole("link", { name: "https://snip.example.com/notice_01" });
  await expect(shortLink).toBeVisible();
  await expect(shortLink).toHaveAttribute("href", "https://snip.example.com/notice_01");
  await expect(page.getByText(originalUrl)).toBeVisible();
  // 성공하면 입력칸을 비운다.
  await expect(page.getByRole("textbox", { name: "단축할 URL" })).toHaveValue("");
  await expect(page.getByRole("textbox", { name: "단축 코드 직접 정하기" })).toHaveValue("");

  // 결과 카드에 이름 입력칸이 열려 있다. Enter 로 저장
  const nameInput = page.getByRole("textbox", { name: "링크 이름" });
  await expect(nameInput).toBeVisible();
  await nameInput.fill("학교 공지");
  await nameInput.press("Enter");
  await expect(page.getByText("학교 공지", { exact: true })).toBeVisible();
  await expect(nameInput).toHaveCount(0);

  await page.getByRole("link", { name: "대시보드에서 보기" }).click();
  // dev 서버는 /dashboard 를 처음 열 때 컴파일하느라 기본 5초를 넘길 수 있어, 이동이 끝날 때까지 기다린다.
  await page.waitForURL(/\/dashboard\?linkId=\d+$/);
  await expect(
    page.getByRole("option", { name: /^학교 공지 · example\.com\/e2e\/custom-code · notice_01$/, selected: true }),
  ).toHaveCount(1);
});

test("이미 사용 중인 코드로 다시 단축하면 중복 안내가 보인다", async ({ page }) => {
  await page.goto("/links");
  await enterWithNickname(page, "e2e중복");

  await shorten(page, { originalUrl: "https://example.com/e2e/first", customCode: "dup-code" });
  await expect(page.getByRole("link", { name: "https://snip.example.com/dup-code" })).toBeVisible();

  await shorten(page, { originalUrl: "https://example.com/e2e/second", customCode: "dup-code" });
  await expect(page.getByText("이미 사용 중인 코드예요.")).toBeVisible();
  // 실패하면 다시 시도할 수 있게 입력값을 그대로 둔다.
  await expect(page.getByRole("textbox", { name: "단축 코드 직접 정하기" })).toHaveValue("dup-code");
});

test("대시보드에서 이름을 수정하면 링크 목록 라벨에 바로 반영된다", async ({ page }) => {
  await page.goto("/dashboard");
  await enterWithNickname(page, "e2e대시보드");

  const linkSelect = page.getByRole("combobox", { name: "분석할 링크" });
  await expect(linkSelect).toBeVisible();
  // mock 샘플 링크 중 가장 최근 링크(이름 없음)가 선택된다. 라벨은 원본 주소 요약 · 단축 코드
  const selectedWithoutName = page.getByRole("option", { name: /^sogang\.ac\.kr\/ko\/news · [A-Za-z0-9]{6}$/, selected: true });
  await expect(selectedWithoutName).toHaveCount(1);

  // 상세 줄: 이름이 없다는 표시, 원본 전체 주소(새 탭), 단축 주소
  await expect(page.getByText("이름 없음")).toBeVisible();
  const originalLink = page.getByRole("link", { name: "https://www.sogang.ac.kr/ko/news" });
  await expect(originalLink).toHaveAttribute("href", "https://www.sogang.ac.kr/ko/news");
  await expect(originalLink).toHaveAttribute("target", "_blank");
  await expect(page.getByText(/^snip\.example\.com\/[A-Za-z0-9]{6}$/)).toBeVisible();

  // Enter 로 저장
  await page.getByRole("button", { name: "링크 이름 수정" }).click();
  await page.getByRole("textbox", { name: "링크 이름" }).fill("학교 소식");
  await page.getByRole("textbox", { name: "링크 이름" }).press("Enter");
  await expect(page.getByRole("option", { name: /^학교 소식 · sogang\.ac\.kr\/ko\/news · [A-Za-z0-9]{6}$/, selected: true })).toHaveCount(1);
  await expect(page.getByText("학교 소식", { exact: true })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "링크 이름" })).toHaveCount(0);

  // Esc 는 저장하지 않고 닫는다.
  await page.getByRole("button", { name: "링크 이름 수정" }).click();
  await page.getByRole("textbox", { name: "링크 이름" }).fill("저장 안 함");
  await page.getByRole("textbox", { name: "링크 이름" }).press("Escape");
  await expect(page.getByRole("textbox", { name: "링크 이름" })).toHaveCount(0);
  await expect(page.getByRole("option", { name: /^학교 소식 · /, selected: true })).toHaveCount(1);

  // 비우고 저장하면 이름이 지워지고 원래 라벨로 돌아간다.
  await page.getByRole("button", { name: "링크 이름 수정" }).click();
  await page.getByRole("textbox", { name: "링크 이름" }).fill("");
  await page.getByRole("textbox", { name: "링크 이름" }).press("Enter");
  await expect(selectedWithoutName).toHaveCount(1);
});
