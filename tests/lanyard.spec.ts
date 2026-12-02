import { expect, test } from "@playwright/test";

test("drag moves the credential and release returns it to rest", async ({
  page,
}) => {
  await page.goto("/");
  const badge = page.getByRole("img", {
    name: "Draggable 3D credential for Arief Gusti",
  });
  await expect(badge).toBeVisible();
  await page.getByRole("button", { name: "Reset badge position" }).click();
  const rest = (await badge.boundingBox())!;
  await page.mouse.move(rest.x + rest.width / 2, rest.y + rest.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    rest.x + rest.width / 2 + 160,
    rest.y + rest.height / 2 - 65,
    { steps: 12 },
  );
  await expect
    .poll(async () => (await badge.boundingBox())!.x)
    .toBeGreaterThan(rest.x + 70);
  await page.mouse.up();
  await expect
    .poll(async () => Math.abs((await badge.boundingBox())!.x - rest.x), {
      timeout: 10_000,
    })
    .toBeLessThan(2);
  await expect
    .poll(async () => Math.abs((await badge.boundingBox())!.y - rest.y))
    .toBeLessThan(2);
});

test("keyboard users can flip and reset with reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const badge = page.getByRole("img", {
    name: "Draggable 3D credential for Arief Gusti",
  });
  await badge.focus();
  await badge.press("Enter");
  await expect(
    page.getByRole("button", { name: "Turn the card" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[aria-live="polite"]')).toContainText(
    "Reverse: product strategy",
  );
  await badge.press("Escape");
  await expect(
    page.getByRole("button", { name: "Turn the card" }),
  ).toHaveAttribute("aria-pressed", "false");
  await expect(badge).toBeFocused();
});

for (const mode of ["no JavaScript", "no WebGL"] as const) {
  test(`portrait and navigation remain available with ${mode}`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: mode !== "no JavaScript",
    });
    if (mode === "no WebGL") {
      await context.addInitScript(() => {
        const original = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (
          this: HTMLCanvasElement,
          ...args: Parameters<typeof original>
        ) {
          if (String(args[0]).includes("webgl")) return null;
          return original.apply(this, args);
        } as typeof original;
      });
    }
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4322/");
    await expect(
      page.getByRole("img", { name: "Arief Gusti", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Turn the card" }),
    ).toBeHidden();
    await page.getByRole("link", { name: "Explore my experience" }).click();
    await expect(page).toHaveURL(/\/work\//);
    await context.close();
  });
}
