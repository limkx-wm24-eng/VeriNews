import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("real API: submission, unavailable results, evidence details and return", async ({
  page,
}, testInfo) => {
  const failures: string[] = [];
  page.on("pageerror", (error) => failures.push(error.message));
  await page.goto("/");
  await expect(page.getByText("API connected")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Financial claims.",
  );
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.screenshot({
    path: testInfo.outputPath("submission.png"),
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Verify Claims", exact: true })
    .click();
  await expect(page.getByRole("alert")).toContainText(
    "Enter English-language financial text",
  );
  const original =
    "  Acme did not increase revenue by RM 2.5 million on 1 May 2025.\n📈  ";
  await page.getByLabel("Financial text", { exact: false }).fill(original);
  await page.getByLabel("Article URL").fill("https://example.com/article");
  await page
    .getByRole("button", { name: "Verify Claims", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Verification results", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("0 extracted claims")).toBeVisible();
  await expect(
    page.getByText("Claim extraction unavailable", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Content-Based Result Unavailable", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Verification Unavailable", { exact: true }),
  ).toBeVisible();
  await page.getByText("Original submitted text", { exact: true }).click();
  await expect(page.locator(".submitted-text p")).toHaveText(original);
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.screenshot({
    path: testInfo.outputPath("results.png"),
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "View Evidence Details", exact: true })
    .click();
  await expect(
    page.getByRole("heading", {
      name: "Evidence & source details",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Evidence retrieval unavailable",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByText("0 evidence passages")).toBeVisible();
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.screenshot({
    path: testInfo.outputPath("evidence.png"),
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Back to Results", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Back to submission", exact: true })
    .click();
  await expect(page.getByLabel("Financial text", { exact: false })).toHaveValue(
    original,
  );
  expect(failures).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("real API: unsafe URL receives a field error without erasing text", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByLabel("Financial text", { exact: false })
    .fill("Acme reported its annual revenue.");
  await page.getByLabel("Article URL").fill("http://127.0.0.1/private");
  await page
    .getByRole("button", { name: "Verify Claims", exact: true })
    .click();
  await expect(page.locator("#url-error")).toContainText(
    "public HTTP or HTTPS URL",
  );
  await expect(page.getByLabel("Financial text", { exact: false })).toHaveValue(
    "Acme reported its annual revenue.",
  );
});

test("network failure produces an error without a factual verdict", async ({
  page,
}) => {
  await page.route(/\/api\/(health|verify)(?:\?.*)?$/, (route) =>
    route.abort(),
  );
  await page.goto("/");
  await expect(page.getByText("API offline")).toBeVisible();
  await page
    .getByLabel("Financial text", { exact: false })
    .fill("Acme reported revenue.");
  await page
    .getByRole("button", { name: "Verify Claims", exact: true })
    .click();
  await expect(page.getByRole("alert")).toContainText(
    "Cannot connect to the API",
  );
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Financial claims.",
  );
});
