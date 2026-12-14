import { test, expect } from "@playwright/test";
const item = {
  id: "RST-01",
  title: "Desk doodle",
  steps: "Draw ten little shapes, then turn each one into something different.",
  minutes: 5,
  energy: "low",
  place: "desk",
  supplies: "Paper and a pen",
};
test("Reset choices, cited receipt and saved break survive reload", async ({
  page,
}) => {
  await page.route("**/api/reset", async (route) => {
    const body = route.request().postDataJSON();
    await route.fulfill({
      json:
        body.action === "browse"
          ? { items: [item] }
          : {
              item,
              answer: item.steps,
              mode: "source",
              model: "mock-model",
              version: "fixture-version",
            },
    });
  });
  await page.goto("/reset");
  await page.getByRole("button", { name: "Find my break" }).click();
  await page.getByRole("button", { name: "Creative", exact: true }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "5 minutes", exact: true }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: /Keep it gentle/ }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "At my desk", exact: true }).click();
  await page.getByRole("button", { name: "Find my picks" }).click();
  await page.getByRole("button", { name: "Pick this break" }).click();
  await expect(
    page.getByRole("heading", { name: "Desk doodle", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Open this activity/ }),
  ).toHaveAttribute("href", "/reset/sources#RST-01");
  await page.getByRole("button", { name: "Save this break" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Saved (1)" }).click();
  await page.getByRole("button", { name: /Desk doodle/ }).click();
  await expect(
    page.getByRole("heading", { name: "Desk doodle", exact: true }),
  ).toBeVisible();
});
test("Reset handles no results and invalid requests", async ({
  page,
  request,
}) => {
  const invalid = await request.post("/api/reset", {
    data: { action: "browse", minutes: -1 },
  });
  expect(invalid.status()).toBe(400);
  await page.route("**/api/reset", (route) =>
    route.fulfill({ json: { items: [] } }),
  );
  await page.goto("/reset");
  await page.getByRole("button", { name: "Find my break" }).click();
  for (let i = 0; i < 3; i++)
    await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Find my picks" }).click();
  await expect(
    page.getByRole("heading", { name: "No match this time." }),
  ).toBeVisible();
});
test("Reset phone width and keyboard start", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/reset");
  await page.getByRole("button", { name: "Find my break" }).focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "How are you feeling?" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
