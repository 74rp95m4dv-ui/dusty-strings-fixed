import { test, expect } from "@playwright/test";

test("scout the national charts and keep them after reload", async ({page})=>{
  await page.goto(process.env.INDUSTRY_URL ?? "/");
  await page.getByRole("button",{name:"New Career"}).click();
  await page.getByPlaceholder("Enter name or roll the dice").fill("River Test");
  await page.getByRole("button",{name:"Start Career"}).click();
  const open = async ()=>{
    await page.getByRole("button",{name:"Studio",exact:true}).first().click();
    await page.getByRole("tab",{name:/^(Charts|Streaming)$/}).click();
    await page.getByText("Living industry",{exact:true}).click();
    await page.getByRole("button",{name:"Artists",exact:true}).click();
  };
  await open();
  const artists=page.locator(".industry article");
  await expect(artists).toHaveCount(216);
  const leader=await artists.first().innerText();
  await page.getByRole("searchbox",{name:"Search artists"}).fill("Blues");
  await expect(artists.first()).toContainText("Blues");
  await page.getByRole("button",{name:"Release calendar"}).click();
  await expect(artists).toHaveCount(9);
  expect(await page.evaluate(()=>document.body.scrollWidth<=innerWidth)).toBeTruthy();
  await page.reload();
  await open();
  expect(await artists.first().innerText()).toEqual(leader);
});
