import { test, expect } from "@playwright/test";
import { login, logout } from "./helpers";

test.describe.configure({ mode: "serial" });

test("protected routes redirect to login", async ({ page }) => {
  await page.goto("/dashboard/garantias");
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard%2Fgarantias/);
  const api = await page.request.post("/api/ai/chat", { data: { message: "oi" } });
  expect(api.status()).toBe(401);
});

test("dashboard pages carry noindex", async ({ request }) => {
  const res = await request.get("/dashboard", { maxRedirects: 0 });
  expect(res.headers()["x-robots-tag"]).toContain("noindex");
});

let deviceUrl = "";
const name = `E2E Notebook ${Date.now()}`;

test("user A creates and persists a device", async ({ page }) => {
  await login(page, "A", "/dashboard/dispositivos");
  await page.goto("/dashboard/dispositivos?novo=1");
  await page.getByLabel("Nome").fill(name);
  await page.getByLabel("Categoria").selectOption("notebook");
  await page.getByLabel(/Valor pago/).fill("3.499,90");
  await page.getByLabel("Especificações").fill("Processador: Core i5\nMemória: 16 GB");
  await page.getByRole("button", { name: "Salvar equipamento" }).click();
  await page.waitForURL(/\/dashboard\/dispositivos\/[0-9a-f-]{36}$/);
  deviceUrl = new URL(page.url()).pathname;
  await expect(page.getByRole("heading", { name })).toBeVisible();
  await expect(page.getByText("R$ 3.499,90").first()).toBeVisible();
  await expect(page.getByText("16 GB").first()).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { name })).toBeVisible();
});

test("user B cannot see or open user A's device", async ({ page }) => {
  expect(deviceUrl).not.toBe("");
  await login(page, "B", "/dashboard/dispositivos");
  await expect(page.getByText(name)).toHaveCount(0);
  // The page streams (Cache Components), so notFound() inside Suspense renders the
  // not-found UI with a 200 status. What matters: none of A's data reaches B.
  await page.goto(deviceUrl);
  await expect(page.getByRole("heading", { name: "Página não encontrada" })).toBeVisible();
  await expect(page.getByText(name)).toHaveCount(0);
  await expect(page.getByText("3.499,90")).toHaveCount(0);
});

test("user A deletes the device", async ({ page }) => {
  await login(page, "A", deviceUrl);
  await page.getByRole("button", { name: "Excluir equipamento" }).click();
  await page.getByRole("button", { name: "Confirmar exclusão" }).click();
  await page.waitForURL(/\/dashboard\/dispositivos\?excluido=1$/);
  await expect(page.getByRole("status").filter({ hasText: "Equipamento excluído" })).toBeVisible();
  // Next keeps previously visited routes mounted but hidden (<Activity>), so only count visible matches.
  await expect(page.getByText(name).filter({ visible: true })).toHaveCount(0);
});

test("sign out ends the session", async ({ page }) => {
  await login(page, "A", "/dashboard");
  await logout(page);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
});

test("AI chat reports pending configuration instead of faking answers", async ({ page }) => {
  await login(page, "A", "/dashboard/ai");
  await expect(page.getByText("Configuração pendente")).toBeVisible();
  const res = await page.request.post("/api/ai/chat", { data: { message: "Quais garantias vencem?" } });
  if (res.status() === 503) {
    expect((await res.json()).code).toBe("not_configured");
  } else {
    expect(res.ok()).toBe(true); // provider configured in this environment
  }
});
