import { expect, test } from "@playwright/test";

test("대시보드 새로고침 버튼을 누르면 목록과 통계를 다시 받고 선택한 링크가 유지된다", async ({ page }) => {
  await page.goto("/dashboard");
  await page.getByRole("textbox", { name: "닉네임" }).fill("e2e새로고침");
  await page.getByRole("button", { name: "시작하기" }).click();
  await expect(page.getByRole("status")).toHaveText("신규 방문자입니다.");

  // mock 샘플 링크 중 두 번째 링크를 고른다.
  const linkSelect = page.getByRole("combobox", { name: "분석할 링크" });
  await expect(linkSelect).toBeVisible();
  await linkSelect.selectOption({ label: (await page.getByRole("option", { name: /github\.com/ }).textContent()) ?? "" });
  const selectedGithub = page.getByRole("option", { name: /github\.com/, selected: true });
  await expect(selectedGithub).toHaveCount(1);
  await expect(page.getByText("전체 클릭 수")).toBeVisible();

  const refreshButton = page.getByRole("button", { name: "링크 목록과 통계 새로고침" });
  await refreshButton.click();
  // 다시 불러오는 동안 비활성화됐다가, 끝나면 다시 누를 수 있다.
  await expect(refreshButton).toBeEnabled();
  await expect(selectedGithub).toHaveCount(1);
  await expect(page.getByText("전체 클릭 수")).toBeVisible();
});
