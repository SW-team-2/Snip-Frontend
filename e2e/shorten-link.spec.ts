import { expect, test } from "@playwright/test";

test("닉네임을 입력해 입장하고 URL을 단축하면 결과가 보인다", async ({ page }) => {
  const nickname = "e2e테스터";
  const originalUrl = "https://example.com/e2e/shorten";

  await page.goto("/links");

  // 닉네임 입력 후 입장
  await expect(page.getByText("닉네임을 입력하고 단축 URL을 만들어 보세요.")).toBeVisible();
  await page.getByRole("textbox", { name: "닉네임" }).fill(nickname);
  await page.getByRole("button", { name: "시작하기" }).click();

  await expect(page.getByRole("status")).toHaveText("신규 방문자입니다.");
  await expect(page.getByText(`${nickname} 님으로 이용 중`)).toBeVisible();

  // URL 단축
  const urlInput = page.getByRole("textbox", { name: "단축할 URL" });
  await urlInput.fill(originalUrl);
  await page.getByRole("button", { name: "URL 단축하기" }).click();

  // 결과 확인: mock 은 https://snip.example.com/<6자리 코드> 형태의 단축 URL 을 만든다
  const shortLink = page.getByRole("link", { name: /^https:\/\/snip\.example\.com\/[A-Za-z0-9]{6}$/ });
  await expect(shortLink).toBeVisible();
  await expect(shortLink).toHaveAttribute("href", /^https:\/\/snip\.example\.com\/[A-Za-z0-9]{6}$/);
  await expect(page.getByText(originalUrl)).toBeVisible();
  await expect(page.getByRole("button", { name: "복사" })).toBeVisible();
  await expect(page.getByRole("link", { name: "대시보드에서 보기" })).toHaveAttribute("href", /^\/dashboard\?linkId=\d+$/);
  await expect(urlInput).toHaveValue("");
});
