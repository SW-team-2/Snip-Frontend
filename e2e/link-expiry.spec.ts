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

  await expect(page.getByText(/^\d{4}\. \d{1,2}\. \d{1,2}\. \d{2}:\d{2} 만료$/)).toBeVisible();
  // 성공하면 만료 선택도 처음으로 돌아간다.
  await expect(expirySelect).toHaveValue("none");

  await page.getByRole("link", { name: "대시보드에서 보기" }).click();
  await page.waitForURL(/\/dashboard\?linkId=\d+$/);
  await expect(page.getByText(/^\d{4}\. \d{1,2}\. \d{1,2}\. \d{2}:\d{2}$/)).toBeVisible();
});

test("만료 없음으로 단축하면 결과 카드에 만료 없음이 보인다", async ({ page }) => {
  await page.goto("/links");
  await enterWithNickname(page, "e2e무기한");

  await page.getByRole("textbox", { name: "단축할 URL" }).fill("https://example.com/e2e/no-expiry");
  await page.getByRole("button", { name: "URL 단축하기" }).click();

  await expect(page.getByText("만료 없음", { exact: true }).last()).toBeVisible();
});

test("직접 선택에서 날짜를 비우면 단축하지 않고 안내한다", async ({ page }) => {
  await page.goto("/links");
  await enterWithNickname(page, "e2e직접만료");

  await page.getByRole("combobox", { name: "만료" }).selectOption("custom");
  await expect(page.getByLabel("만료 날짜와 시간")).toBeVisible();

  await page.getByRole("textbox", { name: "단축할 URL" }).fill("https://example.com/e2e/custom-expiry");
  await page.getByRole("button", { name: "URL 단축하기" }).click();

  await expect(page.getByRole("alert")).toHaveText("만료 날짜와 시간을 선택해 주세요.");
  await expect(page.getByRole("link", { name: "대시보드에서 보기" })).toHaveCount(0);
});
