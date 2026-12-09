import { expect, test } from "@playwright/test";

test("홈 화면이 열리고 변환 입력란이 보인다", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("URL → Markdown");
  await expect(page.getByLabel("웹 페이지 URL")).toBeVisible();
  await expect(page.getByRole("button", { name: "변환" })).toBeVisible();
});

test("내부 주소는 오류 메시지를 보인다", async ({ page }) => {
  await page.goto("/");

  await page.getByLabel("웹 페이지 URL").fill("http://127.0.0.1/");
  await page.getByRole("button", { name: "변환" }).click();

  await expect(page.getByText("내부망이나 로컬 주소는 변환할 수 없습니다.")).toBeVisible();
});
