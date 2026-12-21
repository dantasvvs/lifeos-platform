import { test, expect } from "@playwright/test";

test("/conheca switches sections without reloading and keeps them in the URL", async ({ page }) => {
  await page.goto("/conheca");
  const tabs = page.getByRole("tablist", { name: "Seções" });
  await expect(tabs.getByRole("tab", { name: "O Tecnário" })).toHaveAttribute("aria-selected", "true");

  // A marker on window survives only if the page is not reloaded.
  await page.evaluate(() => { (window as unknown as { marker: number }).marker = 1; });

  await tabs.getByRole("tab", { name: "Módulos" }).click();
  await expect(page).toHaveURL(/secao=modulos/);
  await expect(page.getByRole("heading", { name: "Inventário de equipamentos" })).toBeVisible();

  await tabs.getByRole("tab", { name: "Contato" }).click();
  await expect(page).toHaveURL(/secao=contato/);
  await expect(page.getByRole("textbox", { name: "Mensagem" })).toBeVisible();

  await page.goBack();
  await expect(tabs.getByRole("tab", { name: "Módulos" })).toHaveAttribute("aria-selected", "true");
  expect(await page.evaluate(() => (window as unknown as { marker?: number }).marker)).toBe(1);

  // Arrow keys move between sections.
  await tabs.getByRole("tab", { name: "Módulos" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.getByRole("tab", { name: "Contato" })).toHaveAttribute("aria-selected", "true");
});

test("/conheca opens the section named in the link", async ({ page }) => {
  await page.goto("/conheca?secao=modulos");
  await expect(page.getByRole("tab", { name: "Módulos" })).toHaveAttribute("aria-selected", "true");
});
