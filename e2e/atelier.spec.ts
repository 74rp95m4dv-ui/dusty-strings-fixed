import { test, expect } from "@playwright/test";

test("the illustrated departments fit small screens and open their live controls", async ({ page }) => {
  await page.setViewportSize({width:320, height:720});
  await page.goto("/");
  const click = (name:string) => page.getByRole("button", { name, exact:true }).click();
  await click("New Career");
  await page.getByRole("textbox", {name:"Artist Name"}).fill("June Ellis");
  await click("Start Career");
  for (const [tab,asset] of Object.entries({home:"Home",music:"Studio",streaming:"Streaming",live:"Live",career:"Career",office:"Office"})) {
    if(tab==="streaming"||tab==="office"){
      await click("More");
      await click(tab==="streaming"?"Charts":"Office");
    } else await page.locator('[data-tab="'+tab+'"]').click();
    if (tab === "live") {
      await expect(page.getByRole("group", {name:"Schematic tour map"})).toBeVisible();
    } else {
      const image=page.locator('.atelier-stage[data-art="'+asset+'"] .art-frame img');
      await expect.poll(()=>image.evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBeGreaterThan(0);
    }
    expect(await page.locator(".ds-content,.subtabs,.ds-rail__nav").evaluateAll(nodes=>nodes.every(el=>el.scrollWidth<=el.clientWidth+1))).toBeTruthy();
  }
  await click("Record contracts");
  await expect(page.locator("#contracts")).toBeFocused();
  await click("Home");
  await click("Weekly actions");
  await click("Calendar");
  await expect(page.locator(".subtab-btn.active")).toHaveText("Calendar");
  await click("Home");
  await click("Weekly actions");
  await click("Record");
  await expect(page.locator(".drawer").first()).toBeVisible();
});
