import {test,expect} from "@playwright/test";
for (const width of [390,1280]) test("choose a hometown at "+width, async ({page})=>{
  await page.setViewportSize({width,height:844});
  await page.goto("/");
  const click=(name:string)=>page.getByRole("button",{name,exact:true}).click();
  await click("New Career");
  await page.getByLabel("Artist Name",{exact:true}).fill("June Ellis");
  const town=page.locator("#hometown");
  await town.click();
  const search=page.getByLabel("Search hometowns");
  await search.fill("zzzzz");
  await expect(page.getByText(/No cities found/)).toBeVisible();
  await page.getByRole("dialog").getByRole("button",{name:"Close",exact:true}).click();
  await expect(town).toContainText("Nashville");
  await town.click();
  await expect(search).toHaveValue("");
  await search.fill("austin tx");
  if(width===390) await page.getByRole("button",{name:/Austin, TX/}).click();
  else {await search.press("ArrowDown");await page.keyboard.press("Enter")}
  await expect(town).toContainText("Austin, TX");
  await click("Start Career");
  await click(width===390?"Weekly actions":"More");
  await expect(page.getByRole("dialog",{name:"Weekly actions"})).toContainText("Austin, TX");
});
