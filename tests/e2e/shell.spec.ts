import { expect, test } from "@playwright/test";
import { login } from "./helpers";

// The desktop menu: a 76 px icon rail that opens over the page on hover and on keyboard focus.
test("menu rail opens on hover, navigates and marks the current page", async ({ page }) => {
  await login(page, "A");
  const rail = page.locator("#rail");
  await expect(rail).toHaveAttribute("data-open", "false");

  await page.mouse.move(30, 300);
  await expect(rail).toHaveAttribute("data-open", "true");
  await rail.getByRole("link", { name: /^Tech Center/ }).click();
  await expect(page).toHaveURL(/\/dashboard\/dispositivos$/);
  await expect(rail.locator('[aria-current="page"]')).toHaveAttribute("data-nav-item", "/dashboard/dispositivos");

  await page.mouse.move(900, 500);
  await expect(rail).toHaveAttribute("data-open", "false");
});

test("menu rail opens on keyboard focus and the / shortcut focuses search", async ({ page }) => {
  await login(page, "A");
  const rail = page.locator("#rail");
  // Pages already visited stay in the DOM, hidden; only the visible <main> matters.
  await page.locator("main:visible").click({ position: { x: 5, y: 5 } });
  await page.keyboard.press("/");
  await expect(page.locator("#rail #busca-global")).toBeFocused();
  await expect(rail).toHaveAttribute("data-open", "true");
  await page.keyboard.press("Escape");
  await expect(rail).toHaveAttribute("data-open", "false");
});

test("moving between modules keeps at most one 3D canvas alive", async ({ page }) => {
  const messages: string[] = [];
  page.on("console", (m) => messages.push(m.text()));
  await page.addInitScript(() => localStorage.setItem("tecnario:force-3d", "1"));
  await login(page, "A");
  const rail = page.locator("#rail");
  for (const name of ["Tech Center", "Smart Buy", "Tech Fix", "Protect", "Visão geral"]) {
    await page.mouse.move(30, 300);
    await rail.getByRole("link", { name: new RegExp(`^${name}`) }).click();
    await page.mouse.move(900, 500);
    await expect(page.locator("main:visible h1").first()).toBeVisible();
  }
  // Pages left behind release their scene shortly after (a low-priority update).
  await expect.poll(() => page.locator("canvas").count(), { timeout: 15_000 }).toBeLessThanOrEqual(1);
  expect(messages.filter((m) => /too many active webgl contexts/i.test(m))).toEqual([]);
});
