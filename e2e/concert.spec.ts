import { test, expect } from "@playwright/test";
import { SAVE_KEY } from "../src/persistence";

test("rehearsal is free and an interrupted live show settles once", async ({ page }) => {
  const click = async (name: string | RegExp) => page.getByRole("button", { name, exact: true }).click();
  const save = () => page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).state, SAVE_KEY);
  await page.goto("/");
  await click("New Career");
  await page.getByRole("textbox", { name: "Artist Name" }).fill("June Page");
  await click("Start Career");
  await click("Live");
  const before = await save();
  await click(/Rehearse/);
  await page.locator(".gig-place button").click();
  await expect(page.locator(".gig-place")).toContainText("400 / 400");
  await click("Exit");
  expect(await save()).toEqual(before);
  await click("Every show");
  await page.locator("button.city-row").first().click();
  await click(/^Launch Tour \(/);
  await click("Launch tour");
  await page.reload();
  await click("End Week");
  const buttons = page.locator(".gig-choices button");
  await expect(buttons.first()).toBeVisible();
  const atDoors = await save();
  for (let i = 0; i < 3; i++) {
    await page.reload();
    await expect(buttons.first()).toBeVisible();
    const snapshot = await save();
    expect(snapshot.week).toBe(atDoors.week);
    expect(snapshot.money).toBe(atDoors.money);
    expect(snapshot.tourHistory).toHaveLength(0);
    await buttons.first().click();
  }
  await expect(page.locator(".gig-recap")).toBeVisible();
  await page.reload();
  await page.locator(".gig-continue").click();
  const after = await save();
  expect(after.week).toBe(atDoors.week + 1);
  expect(after.tourHistory).toHaveLength(1);
  expect(after.cashJournal[0].closing).toBe(Math.round(after.money * 100));
});
