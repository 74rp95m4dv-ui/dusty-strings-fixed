import { test, expect } from "@playwright/test";

test("motion settings, registration and department navigation", async ({page}) => {
  await page.goto("/");
  await page.getByRole("button", {name:"Settings"}).click();
  const motion = page.getByRole("switch", {name:"Reduce motion"});
  await motion.click();
  await page.keyboard.press("Escape");
  await page.reload();
  await page.getByRole("button", {name:"Settings"}).click();
  await expect(motion).toBeChecked();
  await page.getByRole("button", {name:"Close"}).click();
  await page.getByRole("button", {name:"New Career"}).click();
  await page.getByRole("textbox", { name: "Artist Name" }).fill("Pearl Walker");
  await page.getByRole("button", {name:"Blues",exact:true}).click();
  await expect(page.getByRole("button", {name:/Delta Blues/})).toHaveAttribute("aria-pressed","true");
  await page.getByRole("button", {name:"Start Career"}).click();
  for (const name of ["Career","Studio","Live","Office","Home"]) {
    const tab = page.getByRole("navigation").getByRole("button",{name, exact:true});
    if(name==="Office"){
      await page.getByRole("navigation").getByRole("button",{name:"More"}).click();
      await page.getByRole("dialog").getByRole("button",{name}).click();
    } else await tab.click();
    await expect(name==="Office"?page.locator('[data-tab="office"]'):tab).toHaveAttribute("aria-current","page");
    await expect(page.getByRole("main")).toBeVisible();
    if (name === "Studio") await expect(page.getByRole("meter")).toHaveCount(2);
    expect(await page.locator(".ds-content").evaluate(el=>el.scrollWidth <= el.clientWidth+1)).toBeTruthy();
  }
});
