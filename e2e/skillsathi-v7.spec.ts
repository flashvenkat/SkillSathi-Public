import { expect, test } from "@playwright/test";

test.describe("SkillSathi 7.0 — Adaptive Mastery, Cowork Planner & 6-Viewport QA", () => {
  test("clean student CTA, U1 grading fix, Telugu starter, Cowork planner & Prove Your Mastery", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    // Calm student-first CTA
    await expect(page.getByTestId("recommended-next-cta")).toContainText("Start full lesson track");
    await page.screenshot({ path: "e2e/screenshots/v7-desktop-home.png", fullPage: true });

    // U1 Teach-Back shorthand regression via UI (enter lesson workspace first)
    await page.getByRole("button", { name: "Start Skill" }).first().click();
    await page.getByRole("button", { name: /2\. Teach-Back/i }).click();
    await expect(page.getByText("Explain it in your own words.")).toBeVisible();
    await page
      .locator("#teach-back-input")
      .fill("chmod r=2 w=1 x=4 means everyone gets read and write access with 640.");
    await page.getByRole("button", { name: /Check My Explanation/i }).click();
    await expect(page.getByText(/Coverage: (0|33)\/100/)).toBeVisible();

    // Telugu quick-start example clears misconceptions (marks Assisted)
    await page.getByRole("button", { name: "Try Telugu example" }).click();
    await page.getByRole("button", { name: /Check My Explanation/i }).click();
    await expect(page.getByText(/Coverage: (100|67)\/100/)).toBeVisible();

    // Progress -> Teach-Back persisted BEFORE Quiz + survives reload!
    // Must show "In Progress — Quiz Pending" & "In Progress · Developing" (NEVER "Not Started", "Relearn", or a 100% filled bar!)
    await page.getByRole("button", { name: "4. Mastery" }).click();
    await expect(page.getByTestId("progress-band-label")).toContainText("In Progress — Quiz Pending");
    await expect(page.getByTestId("mastery-tier-badge")).toContainText("In Progress · Developing");
    await expect(page.getByTestId("skill-progress-bar-linux-permissions-01")).toHaveAttribute(
      "style",
      /width:\s*33%/
    );
    await expect(page.getByTestId("prove-your-mastery-panel")).toBeVisible();
    await expect(page.getByTestId("prove-your-mastery-panel")).toContainText(
      "Verification In Progress"
    );
    await expect(page.getByTestId("learning-impact-report")).toContainText("100%");

    await page.reload();
    await page.getByRole("button", { name: "Progress", exact: true }).click();
    await expect(page.getByTestId("progress-band-label")).toContainText("In Progress — Quiz Pending");
    await expect(page.getByTestId("mastery-tier-badge")).toContainText("In Progress · Developing");
    await expect(page.getByTestId("learning-impact-report")).toContainText("100%");
    await expect(page.getByTestId("prove-your-mastery-panel")).toContainText(
      "Verification In Progress"
    );

    await page.getByTestId("generate-cowork-plan-btn").click();
    await expect(page.getByTestId("seven-day-revision-plan")).toBeVisible();
    await expect(page.getByTestId("cowork-plan-source-badge")).toContainText(
      "Offline Deterministic Plan"
    );

    // Apply real modification chip
    await page.getByRole("button", { name: "Only 15 minutes daily" }).click();
    await expect(page.getByTestId("seven-day-revision-plan")).toContainText("15m");
    await page.screenshot({ path: "e2e/screenshots/v7-desktop-plan.png", fullPage: true });

    // Mobile check of the same plan view
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: "e2e/screenshots/v7-mobile-plan.png", fullPage: true });
    const overflow390 = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow390).toBe(false);
  });

  test("zero horizontal overflow across all 6 canonical viewports", async ({ page }) => {
    const viewports = [
      { width: 320, height: 640 },
      { width: 360, height: 740 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1280, height: 800 },
      { width: 1920, height: 1080 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.goto("/");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
      );
      expect(overflow, `Horizontal overflow at ${vp.width}x${vp.height}`).toBe(false);
    }
  });
});
