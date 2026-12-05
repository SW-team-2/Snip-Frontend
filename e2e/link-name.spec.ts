import { expect, test, type Page } from "@playwright/test";

async function enterWithNickname(page: Page, nickname: string) {
  await page.getByRole("textbox", { name: "닉네임" }).fill(nickname);
  await page.getByRole("button", { name: "시작하기" }).click();
  await expect(page.getByRole("status")).toHaveText("신규 방문자입니다.");
}

async function shorten(page: Page, { originalUrl, name, customCode }: { originalUrl: string; name?: string; customCode?: string }) {
  const optionsToggle = page.getByRole("button", { name: "별명 · 사용자 지정 코드" });
  if ((await optionsToggle.getAttribute("aria-expanded")) !== "true") await optionsToggle.click();

  await page.getByRole("textbox", { name: "단축할 URL" }).fill(originalUrl);
  if (name !== undefined) await page.getByRole("textbox", { name: "별명" }).fill(name);
  if (customCode !== undefined) await page.getByRole("textbox", { name: "사용자 지정 코드" }).fill(customCode);
  await page.getByRole("button", { name: "URL 단축하기" }).click();
}

test("별명과 사용자 지정 코드를 입력해 단축하면 결과에 코드와 별명이 보인다", async ({ page }) => {
  const originalUrl = "https://example.com/e2e/custom-code";

  await page.goto("/links");
  await enterWithNickname(page, "e2e별명");
  await shorten(page, { originalUrl, name: "학교 공지", customCode: "notice_01" });

  const shortLink = page.getByRole("link", { name: "https://snip.example.com/notice_01" });
  await expect(shortLink).toBeVisible();
  await expect(shortLink).toHaveAttribute("href", "https://snip.example.com/notice_01");
  await expect(page.getByText("학교 공지", { exact: true })).toBeVisible();
  await expect(page.getByText(originalUrl)).toBeVisible();

  // 성공하면 입력칸을 모두 비운다.
  await expect(page.getByRole("textbox", { name: "단축할 URL" })).toHaveValue("");
  await expect(page.getByRole("textbox", { name: "별명" })).toHaveValue("");
  await expect(page.getByRole("textbox", { name: "사용자 지정 코드" })).toHaveValue("");
});

test("이미 사용 중인 코드로 다시 단축하면 중복 안내가 보인다", async ({ page }) => {
  await page.goto("/links");
  await enterWithNickname(page, "e2e중복");

  await shorten(page, { originalUrl: "https://example.com/e2e/first", customCode: "dup-code" });
  await expect(page.getByRole("link", { name: "https://snip.example.com/dup-code" })).toBeVisible();

  await shorten(page, { originalUrl: "https://example.com/e2e/second", customCode: "dup-code" });
  await expect(page.getByText("이미 사용 중인 코드예요.")).toBeVisible();
  // 실패하면 다시 시도할 수 있게 입력값을 그대로 둔다.
  await expect(page.getByRole("textbox", { name: "사용자 지정 코드" })).toHaveValue("dup-code");
});

test("대시보드에서 별명을 수정하면 링크 목록 라벨에 바로 반영된다", async ({ page }) => {
  await page.goto("/dashboard");
  await enterWithNickname(page, "e2e대시보드");

  const linkSelect = page.getByRole("combobox", { name: "분석할 링크" });
  await expect(linkSelect).toBeVisible();
  // mock 샘플 링크 중 가장 최근 링크(별명 없음)가 선택된다. 라벨은 원본 주소 요약 · 단축 코드
  const selectedWithoutName = page.getByRole("option", { name: /^sogang\.ac\.kr\/ko\/news · [A-Za-z0-9]{6}$/, selected: true });
  await expect(selectedWithoutName).toHaveCount(1);

  // 상세 줄: 별명이 없다는 표시, 원본 전체 주소(새 탭), 단축 주소
  await expect(page.getByText("별명 없음")).toBeVisible();
  const originalLink = page.getByRole("link", { name: "https://www.sogang.ac.kr/ko/news" });
  await expect(originalLink).toHaveAttribute("href", "https://www.sogang.ac.kr/ko/news");
  await expect(originalLink).toHaveAttribute("target", "_blank");
  await expect(page.getByText(/^snip\.example\.com\/[A-Za-z0-9]{6}$/)).toBeVisible();

  // Enter 로 저장
  await page.getByRole("button", { name: "별명 수정" }).click();
  await page.getByRole("textbox", { name: "링크 별명" }).fill("학교 소식");
  await page.getByRole("textbox", { name: "링크 별명" }).press("Enter");
  await expect(page.getByRole("option", { name: /^학교 소식 · sogang\.ac\.kr\/ko\/news · [A-Za-z0-9]{6}$/, selected: true })).toHaveCount(1);
  await expect(page.getByText("학교 소식", { exact: true })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "링크 별명" })).toHaveCount(0);

  // Esc 는 저장하지 않고 닫는다.
  await page.getByRole("button", { name: "별명 수정" }).click();
  await page.getByRole("textbox", { name: "링크 별명" }).fill("저장 안 함");
  await page.getByRole("textbox", { name: "링크 별명" }).press("Escape");
  await expect(page.getByRole("textbox", { name: "링크 별명" })).toHaveCount(0);
  await expect(page.getByRole("option", { name: /^학교 소식 · /, selected: true })).toHaveCount(1);

  // 비우고 저장하면 별명이 지워지고 원래 라벨로 돌아간다.
  await page.getByRole("button", { name: "별명 수정" }).click();
  await page.getByRole("textbox", { name: "링크 별명" }).fill("");
  await page.getByRole("textbox", { name: "링크 별명" }).press("Enter");
  await expect(selectedWithoutName).toHaveCount(1);
});
