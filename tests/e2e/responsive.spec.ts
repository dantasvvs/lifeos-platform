import { test, expect } from "@playwright/test";

test("home has no horizontal overflow on mobile and menu opens", async ({ page }) => {
  await page.goto("/");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  await page.getByRole("button", { name: /menu/i }).click();
  await expect(page.getByRole("link", { name: "Funcionalidades" }).last()).toBeVisible();
});

for (const path of ["/planos", "/login", "/cadastro", "/seguranca", "/conheca"]) {
  test(`${path} fits the mobile viewport`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
}
