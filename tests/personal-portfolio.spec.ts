import { test, expect } from "@playwright/test";
test("main navigation prioritizes the work, résumé and contact", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", {
    name: "Main navigation",
    exact: true,
  });
  await expect(nav.getByRole("link")).toHaveCount(4);
  await expect(
    nav.getByRole("link", { name: /Field guide|Make it yours|AI Assistant/ }),
  ).toHaveCount(0);
  const resume = await request.get("/resume.docx");
  expect(resume.status()).toBe(200);
  expect((await resume.body()).subarray(0, 2).toString()).toBe("PK");
  await nav.getByRole("link", { name: "About", exact: true }).click();
  await expect(page.locator("main")).not.toContainText("IN THE MAKING");
  await page.goto("/rag");
  await expect(page).toHaveURL(/\/reset$/);
});
test("project pages and articles work on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const route of [
    "/",
    "/about",
    "/work",
    "/work/portfolio-assistant",
    "/work/source-desk",
    "/portfolio-design",
    "/individual-final",
  ]) {
    await page.goto(route);
    await expect(page.locator("main h1")).toHaveCount(1);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      route,
    ).toBe(true);
  }
  await page.goto("/work");
  await expect(page.getByRole("link", { name: "Try the demo" })).toHaveCount(2);
});
