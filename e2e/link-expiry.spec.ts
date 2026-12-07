import { expect, test, type Page } from "@playwright/test";

async function enterWithNickname(page: Page, nickname: string) {
  await page.getByRole("textbox", { name: "닉네임" }).fill(nickname);
  await page.getByRole("button", { name: "시작하기" }).click();
  await expect(page.getByRole("status")).toHaveText("신규 방문자입니다.");
}

test("만료를 7일 뒤로 정해 단축하면 결과 카드와 대시보드에 만료일이 보인다", async ({ page }) => {
  await page.goto("/links");
  await enterWithNickname(page, "e2e만료");

  const expirySelect = page.getByRole("combobox", { name: "만료" });
  // 기본값은 만료 없음
  await expect(expirySelect).toHaveValue("none");
  await expirySelect.selectOption("7");

  await page.getByRole("textbox", { name: "단축할 URL" }).fill("https://example.com/e2e/expiry");
  await page.getByRole("button", { name: "URL 단축하기" }).click();

  // 만료는 날짜 단위: 7일 뒤 날짜의 하루 끝까지
  await expect(page.getByText(/^\d{4}\. \d{1,2}\. \d{1,2}\.까지 \(7일 남음\)$/)).toBeVisible();
  // 성공하면 만료 선택도 처음으로 돌아간다.
  await expect(expirySelect).toHaveValue("none");

  await page.getByRole("link", { name: "대시보드에서 보기" }).click();
  await page.waitForURL(/\/dashboard\?linkId=\d+$/);
  await expect(page.getByText(/^\d{4}\. \d{1,2}\. \d{1,2}\.까지 \(7일 남음\)$/)).toBeVisible();
});

test("만료 없음으로 단축하면 결과 카드에 만료 없음이 보인다", async ({ page }) => {
  await page.goto("/links");
  await enterWithNickname(page, "e2e무기한");

  await page.getByRole("textbox", { name: "단축할 URL" }).fill("https://example.com/e2e/no-expiry");
  await page.getByRole("button", { name: "URL 단축하기" }).click();

  await expect(page.getByText("만료 없음", { exact: true }).last()).toBeVisible();
});

test("날짜 선택에서 날짜를 비우면 단축하지 않고 안내한다", async ({ page }) => {
  await page.goto("/links");
  await enterWithNickname(page, "e2e직접만료");

  await page.getByRole("combobox", { name: "만료" }).selectOption("custom");
  await expect(page.getByLabel("만료 날짜", { exact: true })).toBeVisible();

  await page.getByRole("textbox", { name: "단축할 URL" }).fill("https://example.com/e2e/custom-expiry");
  await page.getByRole("button", { name: "URL 단축하기" }).click();

  // Next.js route announcer 도 role="alert" 라 문구로 좁힌다.
  await expect(page.getByRole("alert").filter({ hasText: "만료 날짜를 선택해 주세요." })).toBeVisible();
  await expect(page.getByRole("link", { name: "대시보드에서 보기" })).toHaveCount(0);
});

test("대시보드에서 만료를 정하고 다시 없앨 수 있다", async ({ page }) => {
  await page.goto("/dashboard");
  await enterWithNickname(page, "e2e만료수정");
  await expect(page.getByRole("combobox", { name: "분석할 링크" })).toBeVisible();

  // mock 샘플 링크는 만료가 없다.
  const expiryButton = page.getByRole("button", { name: "만료 수정" });
  await expect(page.getByText("없음", { exact: true })).toBeVisible();

  // 7일 뒤로 저장
  await expiryButton.click();
  await page.getByRole("combobox", { name: "만료 변경" }).selectOption("7");
  await page.getByRole("button", { name: "저장" }).click();
  await expect(page.getByText(/^\d{4}\. \d{1,2}\. \d{1,2}\.까지 \(7일 남음\)$/)).toBeVisible();

  // 날짜 선택을 비워 저장하면 안내만 하고 그대로 둔다.
  await expiryButton.click();
  await page.getByRole("combobox", { name: "만료 변경" }).selectOption("custom");
  await page.getByLabel("새 만료 날짜").fill("");
  await page.getByRole("button", { name: "저장" }).click();
  // Next.js route announcer 도 role="alert" 라 문구로 좁힌다.
  await expect(page.getByRole("alert").filter({ hasText: "만료 날짜를 선택해 주세요." })).toBeVisible();
  await page.getByRole("button", { name: "취소" }).click();

  // 만료 없음으로 되돌린다.
  await expiryButton.click();
  await page.getByRole("combobox", { name: "만료 변경" }).selectOption("none");
  await page.getByRole("button", { name: "저장" }).click();
  await expect(page.getByText("없음", { exact: true })).toBeVisible();
});
