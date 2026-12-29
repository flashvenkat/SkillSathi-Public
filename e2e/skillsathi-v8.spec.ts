import { expect, test } from "@playwright/test";

const ANSWER_A =
  "Read is 4, write is 2 and execute is 1. With chmod 640 the owner can read and write, the group can only read, and everyone else has no permissions. Giving everyone full access with 777 is unsafe.";

const ANSWER_B =
  "Read is 4, write is 2 and execute is 1. With chmod 640 the owner can only read, the group can read and write, and everyone else has no permissions. Giving everyone full access with 777 is unsafe.";

test.describe("SkillSathi 8.0 — P0 chmod 640 Binding & Fix My Mistake Loop", () => {
  test("Answer B fails role check (blocks mastery) while Answer A passes cleanly", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await page.getByRole("button", { name: "Start Skill" }).first().click();
    await page.getByRole("button", { name: /2\. Teach-Back/i }).click();

    // Answer B (owner/group swapped on 640) MUST fail with learner-friendly copy and block mastery
    await page.locator("#teach-back-input").fill(ANSWER_B);
    await page.getByRole("button", { name: /Check My Explanation/i }).click();
    await expect(page.getByTestId("role-check-failed-banner")).toContainText(
      "owner/group swap"
    );
    await expect(page.getByTestId("role-check-failed-banner")).toHaveAttribute(
      "data-misconception-codes",
      /mode_role_mismatch/
    );
    await expect(page.getByText(/Coverage: (0|33)\/100/)).toBeVisible();
    await page.screenshot({
      path: "e2e/screenshots/v8-desktop-answer-b.png",
      fullPage: true,
    });

    // Answer A (correct role bindings) — first verify stale-result warning appears upon edit!
    await page.locator("#teach-back-input").fill(ANSWER_A);
    await expect(page.getByTestId("stale-eval-warning")).toContainText("Explanation edited");
    await page.getByRole("button", { name: /Check My Explanation/i }).click();
    await expect(page.getByText("Coverage: 100/100")).toBeVisible();
    await expect(page.getByTestId("stale-eval-warning")).toHaveCount(0);
    await expect(page.getByTestId("role-check-failed-banner")).toHaveCount(0);

    expect(errors).toEqual([]);
  });

  test("Fix My Mistake: 460->640 worked example, fresh 650 transfer, viva & Python boundary", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await page.getByTestId("open-fix-mistake-cta").click();
    await expect(page.getByTestId("fix-task-1")).toBeVisible();
    await expect(page.getByTestId("task1-octal")).toHaveText("460");

    // Highlighted wrong cells exist on swapped 460 setup
    const wrongCount = await page.locator('[data-testid="fix-task-1"] [data-cell-wrong="true"]').count();
    expect(wrongCount).toBe(2);

    // Worked example + Transcript toggle
    await page.getByTestId("task1-worked-btn").click();
    await expect(page.getByTestId("worked-example-player")).toBeVisible();
    await page.getByRole("button", { name: "Transcript" }).click();
    await expect(page.getByTestId("worked-example-player")).toContainText("owner");

    // Fix 460 -> 640 (check owner.w, uncheck group.w)
    await page.getByTestId("task1-owner-w").check();
    await page.getByTestId("task1-group-w").uncheck();
    await expect(page.getByTestId("task1-octal")).toHaveText("640");
    await page.getByTestId("task1-check-btn").click();
    await expect(page.getByTestId("task1-feedback")).toContainText("Exact match for chmod 640");

    // Fresh transfer task: team-report.sh (640 -> 650)
    await page.getByTestId("task2-group-x").check();
    await expect(page.getByTestId("task2-octal")).toHaveText("650");
    await page.getByTestId("task2-check-btn").click();
    await expect(page.getByTestId("task2-feedback")).toContainText("Independent transfer verified");

    // Offline viva check (unambiguous chmod 650 -> 640 wording)
    await expect(
      page.getByRole("paragraph").filter({
        hasText: "Which permission does the group lose when chmod 650 changes to 640?",
      })
    ).toBeVisible();
    await page.locator("#viva-middle-digit").fill("Execute permission. Read remains.");
    await page.getByTestId("viva-check-btn").click();
    await expect(page.getByTestId("viva-feedback")).toContainText("Correct!");

    // Python unseen boundary case (150 out of 1..100)
    await page.getByTestId("py-boundary-btn").click();
    await expect(page.getByTestId("py-boundary-feedback")).toContainText("outside the allowed 1–100");

    // Verify Fix My Mistake progress persists across full page reload (zero raw learner prose!)
    await page.reload();
    await page.getByTestId("open-fix-mistake-cta").click();
    await expect(page.getByTestId("task1-octal")).toHaveText("640");
    await expect(page.getByTestId("task2-octal")).toHaveText("650");
    await expect(page.getByTestId("task2-feedback")).toContainText("Independent transfer verified");
    await expect(page.getByTestId("viva-feedback")).toContainText("Correct (saved)!");
    await expect(page.getByTestId("honest-learning-record")).toContainText("Verified (independent)");
    const rawSaved = await page.evaluate(() => localStorage.getItem("skillsathi.progress.v1") ?? "");
    expect(rawSaved).not.toContain("Execute permission. Read remains.");

    await page.screenshot({ path: "e2e/screenshots/v8-desktop-fix.png", fullPage: true });

    // Responsive check across 320, 390, 768, 1440 px
    for (const vp of [
      { width: 320, height: 640 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(vp);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
      );
      expect(overflow, `Overflow at ${vp.width}x${vp.height}`).toBe(false);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: "e2e/screenshots/v8-mobile-fix.png", fullPage: true });
  });

  test("Assisted hint state persists across reload and stays separated in exported JSON/Markdown", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await page.getByTestId("open-fix-mistake-cta").click();
    // Reveal hint on Task 2 -> MUST stay Assisted after reload and in exported reports
    await page.locator('[data-testid="fix-task-2"]').getByRole("button", { name: /Show Hint/i }).click();
    await page.getByTestId("task2-group-x").check();
    await page.getByTestId("task2-check-btn").click();
    await expect(page.getByTestId("task2-feedback")).toContainText("Assisted");

    await page.reload();
    await page.getByTestId("open-fix-mistake-cta").click();
    await expect(page.getByTestId("honest-learning-record")).toContainText("Assisted (hint revealed)");
    await expect(page.getByTestId("honest-learning-record")).toContainText("Correct (assisted)");

    await page.getByRole("button", { name: /View Mastery Report/i }).click();
    await expect(page.getByTestId("mastery-tier-badge")).toContainText("Assisted (Hints Used)");

    const [jsonDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Export JSON" }).click(),
    ]);
    const jsonStream = await jsonDownload.createReadStream();
    const chunks: Buffer[] = [];
    for await (const chunk of jsonStream!) chunks.push(chunk as Buffer);
    const exportedJson = JSON.parse(Buffer.concat(chunks).toString("utf8")) as {
      achievementSummary?: { assisted: boolean; independent: boolean; status: string };
    };
    expect(exportedJson.achievementSummary?.assisted).toBe(true);
    expect(exportedJson.achievementSummary?.independent).toBe(false);
    expect(exportedJson.achievementSummary?.status).toBe("assisted_hints_used");

    const [mdDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Export Markdown" }).click(),
    ]);
    const mdStream = await mdDownload.createReadStream();
    const mdChunks: Buffer[] = [];
    for await (const chunk of mdStream!) mdChunks.push(chunk as Buffer);
    const exportedMd = Buffer.concat(mdChunks).toString("utf8");
    expect(exportedMd).toContain("Assisted (Hints Used): yes");
    expect(exportedMd).toContain("Independent Mastery Verified: no");
  });

  test("Compact 4-destination nav stays on 1 row (320-1920px) with interactive chmod preview", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await expect(page.getByTestId("fix-mistake-spotlight")).toBeVisible();
    await expect(page.getByTestId("open-fix-mistake-cta")).toBeVisible();

    // Verify functional interactive chmod 460 -> 640 preview right on homepage!
    await expect(page.getByTestId("home-preview-octal")).toHaveText("460");
    await page.getByTestId("home-preview-toggle-owner-w").click();
    await page.getByTestId("home-preview-toggle-group-w").click();
    await expect(page.getByTestId("home-preview-octal")).toHaveText("640");
    await expect(page.getByTestId("home-preview-status")).toContainText("Fixed!");

    const checkOneRow = async () =>
      page.evaluate(() => {
        const buttons = Array.from(
          document.querySelectorAll('[data-testid="learning-journey-nav"] button')
        );
        const tops = buttons.map((b) => Math.round(b.getBoundingClientRect().top));
        const activeCount = buttons.filter(
          (b) => b.getAttribute("aria-current") === "step"
        ).length;
        return { count: buttons.length, uniqueRows: new Set(tops).size, activeCount, tops };
      });

    const desktopNav = await checkOneRow();
    expect(desktopNav.count).toBe(4);
    expect(desktopNav.uniqueRows, `Expected 1 nav row at 1280px, got ${JSON.stringify(desktopNav)}`).toBe(1);
    expect(desktopNav.activeCount).toBe(1);
    await page.screenshot({ path: "e2e/screenshots/v8-desktop-home.png", fullPage: true });

    for (const vp of [
      { width: 320, height: 640 },
      { width: 360, height: 740 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1024, height: 768 },
      { width: 1280, height: 800 },
      { width: 1440, height: 900 },
      { width: 1920, height: 1080 },
    ]) {
      await page.setViewportSize(vp);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
      );
      expect(overflow, `Overflow at ${vp.width}x${vp.height}`).toBe(false);
      const navRow = await checkOneRow();
      expect(navRow.uniqueRows, `Expected 1 nav row at ${vp.width}px`).toBe(1);
      expect(navRow.activeCount, `Expected 1 active nav item at ${vp.width}px`).toBe(1);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: "e2e/screenshots/v8-mobile-home.png", fullPage: true });
  });

  test("Uchaarit-inspired UX: Stuck? Explain in your language drawer & humanized Home misconception prompt", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await page.getByRole("button", { name: "Start Skill" }).first().click();
    await page.getByRole("button", { name: /2\. Teach-Back/i }).click();
    await page.getByTestId("stuck-language-help-btn").click();
    await expect(page.getByTestId("stuck-language-drawer")).toBeVisible();
    await expect(page.getByTestId("stuck-language-drawer")).toContainText("other 8 Indic scripts");
    await page.getByRole("button", { name: "తెలుగు వాక్య నిర్మాణం" }).click();
    await expect(page.locator("#teach-back-input")).toHaveValue(/chmod 640 లో యజమాని/);
    await expect(page.getByTestId("teachback-assisted-badge")).toBeVisible();
    await page.screenshot({ path: "e2e/screenshots/v9-ux-teachback-stuck.png", fullPage: true });

    // Trigger active misconception (Answer B swap) -> return Home -> personalized prompt surfaces humanized copy!
    await page.locator("#teach-back-input").fill(ANSWER_B);
    await page.getByRole("button", { name: /Check My Explanation/i }).click();
    await expect(page.getByTestId("role-check-failed-banner")).toBeVisible();
    await page.getByRole("button", { name: "Home", exact: true }).click();
    await expect(page.getByTestId("personalized-next-prompt")).toContainText(
      "your chmod 640 owner/group swap"
    );
    await page.screenshot({ path: "e2e/screenshots/v9-ux-home-personalized.png", fullPage: true });
  });
});
