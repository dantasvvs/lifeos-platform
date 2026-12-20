import { expect, type Page } from "@playwright/test";

export function account(which: "A" | "B") {
  const email = process.env[`E2E_USER_${which}_EMAIL`];
  const password = process.env[`E2E_USER_${which}_PASSWORD`];
  if (!email || !password) throw new Error(`Defina E2E_USER_${which}_EMAIL e E2E_USER_${which}_PASSWORD em .env.test.local`);
  return { email, password };
}

export async function login(page: Page, which: "A" | "B", next = "/dashboard") {
  const { email, password } = account(which);
  await page.goto(`/login?next=${encodeURIComponent(next)}`);
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha", { exact: true }).fill(password);
  await page.getByRole("button", { name: /entrar/i }).click();
  await page.waitForURL((u) => u.pathname.startsWith(next));
}

export async function logout(page: Page) {
  // On desktop the menu is a slim rail; it opens on hover, which reveals the button.
  const rail = page.locator("#rail");
  if (await rail.isVisible()) await rail.hover({ position: { x: 30, y: 300 } });
  const button = page.getByRole("button", { name: "Sair da conta" }).first();
  await expect(button).toBeInViewport({ ratio: 1 });
  await button.click();
  await expect(page).not.toHaveURL(/\/dashboard/);
}
