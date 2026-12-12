import { test, expect } from "@playwright/test";

test("homepage loads with the brand heading", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toContainText("Binary Semaphore");
});

test("primary nav links are present in the header", async ({ page }) => {
  await page.goto("/");
  const header = page.locator("header");
  for (const href of ["/", "/products", "/threads", "/engineers", "/about"]) {
    await expect(header.locator(`a[href="${href}"]`).first()).toBeVisible();
  }
  // A platform, not a company: no contact button in the header.
  await expect(header.locator('a[href="/contact"]')).toHaveCount(0);
});

test("key routes return 200", async ({ page }) => {
  for (const path of [
    "/about",
    "/services",
    "/products",
    "/engineers",
    "/contact",
    "/threads",
  ]) {
    const res = await page.goto(path);
    expect(res?.status(), `${path} should be 200`).toBe(200);
  }
});

test("the contact email is reachable on the contact page", async ({ page }) => {
  await page.goto("/contact");
  await expect(
    page.locator('a[href^="mailto:"]').first(),
  ).toHaveAttribute("href", /@binarysemaphore\.com$/);
});

test("an engineer card opens the profile", async ({ page }) => {
  await page.goto("/engineers");
  await page.getByRole("link", { name: "Shahid Raza", exact: true }).click();
  await expect(page).toHaveURL(/\/engineers\/shahid$/);
});

test("an engineer profile links back to the engineers page, not the home page", async ({ page }) => {
  // Wait for the document, not every image: the link is what this test is
  // about, and on a busy CI runner the first resized image could push the
  // full load event past the timeout (#167, #168).
  await page.goto("/engineers/shahid", { waitUntil: "domcontentloaded" });
  await page.locator('main a[href="/engineers"]').first().click();
  await expect(page).toHaveURL(/\/engineers$/);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the tab bar reaches the main places, and More holds the rest", async ({ page }) => {
    await page.goto("/threads");
    const bar = page.locator("nav.tab-bar");
    await expect(bar).toBeVisible();
    for (const href of ["/", "/ai-stack", "/products", "/threads"]) {
      await expect(bar.locator(`a[href="${href}"]`)).toBeVisible();
    }
    await expect(bar.locator('a[aria-current="page"]')).toHaveAttribute("href", "/threads");

    await bar.getByRole("button", { name: "More" }).click();
    const sheet = page.getByRole("dialog", { name: "Everything else" });
    await expect(sheet).toBeVisible();
    await expect(sheet.getByRole("link", { name: "Engineers" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
  });
});
