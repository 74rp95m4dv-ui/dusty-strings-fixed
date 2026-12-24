import { test, expect } from "@playwright/test";

test("a real writing pass starts the deck and reduced motion stops it", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("dusty-light-room", "1"));
  await page.goto("/");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("New Career").click();
  await page.getByRole("textbox", { name: "Artist Name" }).fill("Pearl Walker");
  await button("Start Career").click();
  await button("Start a session").click();
  await button("Start Recording").click();
  await expect(page.locator(".drawer .transport.running")).toHaveCount(0);
  await button("Songs").click();
  await page.getByLabel("Track title").fill("Take One");
  await button("Add song").click();
  await button("Review week →").click();
  await button("Confirm week →").click();
  await expect(page.locator(".dsx.Notes")).toBeAttached();
  await page.reload();
  const deck = page.locator(".session-hero .transport");
  await expect(deck).toHaveClass(/running/);
  const moving = () =>
    deck.evaluate(
      (el) =>
        el
          .getAnimations({ subtree: true })
          .filter((a) => a.playState === "running").length,
    );
  await expect.poll(moving).toBe(28);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(moving).toBe(0);
});
