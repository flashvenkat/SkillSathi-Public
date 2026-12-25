import { expect, test } from "@playwright/test";

test.describe("SkillSathi E2E mastery, playgrounds & multilingual workflow", () => {
  test("completes dashboard -> playground preset sync -> teach-back -> quiz -> mastery & captures EN/HI/TE", async ({
    page,
  }, testInfo) => {
    const prefix = testInfo.project.name.includes("mobile")
      ? "mobile"
      : "desktop";

    await page.goto("/");
    await expect(page.getByRole("heading", { name: "SkillSathi" })).toBeVisible();

    // Verify no horizontal overflow
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);

    // Exactly one active stage in navigation
    await expect(
      page.locator('nav[aria-label="Learning journey"] button[aria-current="step"]')
    ).toHaveCount(1);

    // 1. Dashboard screenshot (English)
    await page.screenshot({
      path: `e2e/screenshots/${prefix}-dashboard.png`,
      fullPage: true,
    });

    // Hindi & Telugu localized dashboard screenshots
    await page.getByRole("button", { name: "हिन्दी" }).click();
    await expect(
      page.getByText("अपनी भाषा में मुख्य तकनीकी कौशल सीखें।")
    ).toBeVisible();
    if (prefix === "desktop") {
      await page.screenshot({
        path: "e2e/screenshots/desktop-dashboard-hi.png",
        fullPage: true,
      });
    }

    await page.getByRole("button", { name: "తెలుగు" }).click();
    await expect(
      page.getByText("మీ స్వంత భాషలో కీలక టెక్నికల్ నైపుణ్యాలను నేర్చుకోండి.")
    ).toBeVisible();
    if (prefix === "desktop") {
      await page.screenshot({
        path: "e2e/screenshots/desktop-dashboard-te.png",
        fullPage: true,
      });
    }

    await page.getByRole("button", { name: "English" }).click();

    // 2. Start Linux Permissions lesson & verify preset sync
    await page.getByRole("button", { name: "Start Skill" }).first().click();
    await expect(
      page.getByRole("heading", { name: "Linux File Permissions & chmod" })
    ).toBeVisible();

    const playground = page.locator("#interactive-playground");
    await playground.scrollIntoViewIfNeeded();
    await playground.getByLabel("Group (g) Read (4)").uncheck();
    await expect(page.getByTestId("linux-octal-output")).toHaveText("600");
    await expect(playground.locator("[data-active-preset]")).toHaveAttribute(
      "data-active-preset",
      "600"
    );

    await page.screenshot({
      path: `e2e/screenshots/${prefix}-lesson-playground.png`,
      fullPage: false,
    });

    // 3. Teach-Back & Voice Tutor
    await page.getByRole("button", { name: /Continue to Teach-Back/i }).click();
    await expect(
      page.getByRole("heading", { name: "Explain in Your Own Words" })
    ).toBeVisible();

    await page
      .getByLabel("Explain in Your Own Words")
      .fill(
        "r means read, w means write, x means execute for owner, group, and others. chmod 640 gives owner rw and group read."
      );
    await page.getByRole("button", { name: /Check My Explanation/i }).click();
    await expect(page.getByText("Demo Score: 100/100")).toBeVisible();

    await page.screenshot({
      path: `e2e/screenshots/${prefix}-teachback.png`,
      fullPage: true,
    });

    // 4. Quiz (answer all 5 correctly)
    await page.getByRole("button", { name: /Continue to 5-Question Quiz/i }).click();
    await page
      .getByLabel("Owner: read & write; Group: read; Others: no access")
      .check();
    await page.getByLabel("r = 4, w = 2, x = 1").check();
    await page.getByLabel("chmod u+x script.sh").check();
    await page
      .getByLabel("Entering a directory requires execute (x) permission")
      .check();
    await page
      .getByLabel(
        "It grants read, write, and execute to every user on the system, violating least privilege"
      )
      .check();

    await expect(page.getByTestId("quiz-progress-fill")).toHaveAttribute(
      "style",
      /width:\s*100%/
    );

    await page.getByRole("button", { name: "Grade Quiz" }).click();
    await expect(page.getByText("Quiz Results: 5 / 5 correct")).toBeVisible();

    await page.screenshot({
      path: `e2e/screenshots/${prefix}-quiz.png`,
      fullPage: true,
    });

    // 5. Mastery & Review + Reset
    await page.getByRole("button", { name: /Update Mastery/i }).click();
    await expect(page.getByText("Demo-derived")).toBeVisible();
    await expect(page.getByText("100/100").first()).toBeVisible();

    await page.screenshot({
      path: `e2e/screenshots/${prefix}-mastery.png`,
      fullPage: true,
    });

    await page.getByRole("button", { name: "Reset Local Progress" }).click();
    await expect(page.getByText("Local progress cleared.")).toBeVisible();
  });

  test("verifies Python & Phishing playgrounds, mic denial, mocked TTS audio, failure recovery, and keyboard navigation", async ({
    page,
  }) => {
    // Mock mic permission denial in browser context
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "mediaDevices", {
        value: {
          getUserMedia: () => Promise.reject(new DOMException("Permission denied", "NotAllowedError")),
        },
        configurable: true,
      });
    });

    await page.goto("/");

    // Verify Python Input Validation Simulator in Hindi
    await page.getByRole("button", { name: "हिन्दी" }).click();
    await page.getByRole("button", { name: "शुरू करें" }).nth(1).click();
    await expect(
      page.getByRole("heading", { name: "Python इनपुट वैलिडेशन और सुरक्षित पार्सिंग" })
    ).toBeVisible();
    await page.getByRole("button", { name: '"abc"' }).click();
    await expect(
      page.getByText(/non-integer or code-like string safely rejected/i)
    ).toBeVisible();

    // Verify Phishing URL Lab in Telugu
    await page.getByRole("button", { name: "తెలుగు" }).click();
    await page.getByRole("button", { name: /ఫిషింగ్ URL గుర్తింపు/i }).click();
    await expect(
      page.getByRole("heading", { name: "ఫిషింగ్ URL తనిఖీ ల్యాబ్" })
    ).toBeVisible();
    await page.getByRole("button", { name: "అనుమానాస్పదం / ఫిషింగ్" }).first().click();
    await expect(page.getByText(/సరిగ్గా చెప్పారు!/)).toBeVisible();

    // Switch back to English and test Teach-Back voice denial, mocked TTS audio, and API failure recovery
    await page.getByRole("button", { name: "English" }).click();

    // Keyboard navigation to Teach-Back tab
    const teachBackTab = page.getByRole("button", { name: "2. Teach-Back" });
    await teachBackTab.focus();
    await page.keyboard.press("Enter");
    await expect(teachBackTab).toHaveAttribute("aria-current", "step");

    // Consent + Mic denial recovery
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: /Explain Using Voice/i }).click();
    await expect(
      page.getByText(/Microphone permission denied or unavailable/i)
    ).toBeVisible();

    // Mocked live TTS playback renders <audio>
    await page.route("**/api/tts", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          mode: "live",
          isLive: true,
          audioBase64: "UklGRg==",
          mimeType: "audio/wav",
          message: "Synthesized with Sarvam's latest TTS model.",
        }),
      });
    });
    await page.getByRole("button", { name: /Listen to Summary/i }).click();
    await expect(page.locator("audio")).toBeVisible();

    // Mocked /api/evaluate 500 failure recovery
    await page.route("**/api/evaluate", async (route) => {
      await route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({ ok: false, error: "Upstream unavailable" }),
      });
    });
    await page
      .getByLabel("Explain in Your Own Words")
      .fill("Domain sits before the first slash.");
    await page.getByRole("button", { name: /Check My Explanation/i }).click();
    await expect(page.locator('p[role="alert"]')).toContainText(
      "Upstream unavailable"
    );
  });

  test("converts browser MediaRecorder WebM/Opus to 16 kHz mono PCM WAV before uploading to /api/stt", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      // Deterministic fake MediaRecorder + Web Audio decoder returning 48 kHz mono samples
      class FakeMediaRecorder {
        mimeType = "audio/webm;codecs=opus";
        state: "inactive" | "recording" = "inactive";
        ondataavailable: ((ev: { data: Blob }) => void) | null = null;
        onstop: (() => void) | null = null;
        start() {
          this.state = "recording";
        }
        stop() {
          this.state = "inactive";
          const fakeWebm = new Blob([new Uint8Array([0x1a, 0x45, 0xdf, 0xa3])], {
            type: this.mimeType,
          });
          this.ondataavailable?.({ data: fakeWebm });
          this.onstop?.();
        }
      }
      class FakeAudioContext {
        createMediaStreamSource() {
          return { connect() {} };
        }
        createAnalyser() {
          return { fftSize: 64, frequencyBinCount: 32, getByteFrequencyData() {} };
        }
        async decodeAudioData() {
          return {
            sampleRate: 48000,
            numberOfChannels: 1,
            getChannelData: () => new Float32Array(4800), // 0.1s @ 48 kHz
          };
        }
        async close() {}
      }
      Object.defineProperty(window, "MediaRecorder", {
        value: FakeMediaRecorder,
        configurable: true,
      });
      Object.defineProperty(window, "AudioContext", {
        value: FakeAudioContext,
        configurable: true,
      });
      Object.defineProperty(navigator, "mediaDevices", {
        value: {
          getUserMedia: () =>
            Promise.resolve({ getTracks: () => [{ stop() {} }] }),
        },
        configurable: true,
      });
    });

    let uploaded: {
      filename: string;
      mimeType: string;
      header: string;
      sampleRate: number;
      channels: number;
      bitsPerSample: number;
      byteLength: number;
    } | null = null;

    await page.route("**/api/stt", async (route) => {
      const req = route.request();
      const postBuf = req.postDataBuffer() ?? Buffer.alloc(0);
      const text = postBuf.toString("latin1");
      const filenameMatch = text.match(/filename="([^"]+)"/);
      const contentTypeMatch = text.match(/Content-Type:\s*([^\r\n]+)/i);
      const riffIdx = postBuf.indexOf(Buffer.from("RIFF", "ascii"));
      const wavSlice = riffIdx >= 0 ? postBuf.subarray(riffIdx) : Buffer.alloc(0);
      uploaded = {
        filename: filenameMatch?.[1] ?? "",
        mimeType: contentTypeMatch?.[1]?.trim() ?? "",
        header: wavSlice.subarray(0, 4).toString("ascii") + "/" + wavSlice.subarray(8, 12).toString("ascii"),
        sampleRate: wavSlice.length >= 28 ? wavSlice.readUInt32LE(24) : 0,
        channels: wavSlice.length >= 24 ? wavSlice.readUInt16LE(22) : 0,
        bitsPerSample: wavSlice.length >= 36 ? wavSlice.readUInt16LE(34) : 0,
        byteLength: wavSlice.length,
      };
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          mode: "live",
          isLive: true,
          transcript: "chmod 640 protects secret files.",
        }),
      });
    });

    await page.goto("/");
    await page.getByRole("button", { name: "Start Skill" }).first().click();
    await page.getByRole("button", { name: "2. Teach-Back" }).click();
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: /Explain Using Voice/i }).click();
    await page.waitForTimeout(1100);
    await page.getByRole("button", { name: /Stop & Transcribe/i }).click();

    await expect(page.getByLabel("Explain in Your Own Words")).toHaveValue(
      "chmod 640 protects secret files."
    );
    expect(uploaded).not.toBeNull();
    const captured = uploaded as unknown as {
      filename: string;
      mimeType: string;
      header: string;
      sampleRate: number;
      channels: number;
      bitsPerSample: number;
      byteLength: number;
    };
    expect(captured.filename).toBe("teachback.wav");
    expect(captured.mimeType).toBe("audio/wav");
    expect(captured.header).toBe("RIFF/WAVE");
    expect(captured.sampleRate).toBe(16000);
    expect(captured.channels).toBe(1);
    expect(captured.bitsPerSample).toBe(16);
    expect(captured.byteLength).toBeGreaterThanOrEqual(44 + 1600 * 2);
  });
});
