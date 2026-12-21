import { test, expect } from "@playwright/test";

const PAGES = ["/", "/sobre", "/funcionalidades", "/seguranca", "/planos", "/contato", "/conheca", "/login", "/cadastro", "/recuperar-senha", "/privacidade", "/termos"];

for (const path of PAGES) {
  test(`public page ${path} renders without console errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page).toHaveTitle(/Tecnário/);
    expect(errors).toEqual([]);
  });
}

test("SEO files are served", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain("Disallow: /dashboard");
  const sitemap = await request.get("/sitemap.xml");
  expect(await sitemap.text()).toContain("/funcionalidades");
  expect((await request.get("/opengraph-image")).headers()["content-type"]).toContain("image/png");
});

test("unknown route returns 404 page", async ({ page }) => {
  const res = await page.goto("/nao-existe");
  expect(res?.status()).toBe(404);
});
