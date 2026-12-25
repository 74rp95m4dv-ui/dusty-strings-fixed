import {test,expect} from "@playwright/test";

for(const width of [1360,390])test("visit Nashville and return to the same career "+width,async({page})=>{
  test.setTimeout(115000);
  await page.setViewportSize({width,height:900});
  const click=(name:string)=>page.getByRole("button",{name,exact:true}).click();
  await page.goto(process.env.CITY_GAME_URL??"/");
  await click("New Career");
  await page.getByLabel("Artist Name",{exact:true}).fill("June Ellis");
  await click("Start Career");
  const week=await page.locator(".clock").first().textContent();
  await click("Explore Nashville");
  const city=page.frameLocator('iframe[title="Nashville city"]');
  await expect(city.locator("#orbit canvas")).toBeVisible({timeout:20000});
  await expect(city.locator("#roam")).toBeEnabled({timeout:20000});
  await city.locator("#roam").click();
  await expect(city.locator("#streetDoor")).toContainText("Tootsie");
  await city.locator("#streetDoor").click();
  // The band keeps playing while you stand still.
  const bar=city.locator("#walkthrough canvas");
  await expect(bar).toBeVisible({timeout:10000});
  const first=await bar.screenshot();
  await page.waitForTimeout(500);
  expect((await bar.screenshot()).equals(first)).toBe(false);
  await city.getByRole("button",{name:"Rooftop",exact:true}).click();
  await expect(city.getByRole("button",{name:"Rooftop",exact:true})).toHaveAttribute("aria-pressed","true");
  await city.getByRole("button",{name:/Exit room/}).click();
  // The sound button keeps its setting between the room and the street.
  const sound=city.locator("#streetUI .sound");
  await expect(sound).toHaveAttribute("aria-pressed","true");
  await sound.click();
  await expect(sound).toHaveAttribute("aria-pressed","false");
  await city.locator("#leaveStreet").click();
  // Start outside a chosen venue.
  await city.locator("#places").click();
  await city.locator('[data-id="palace"]').click();
  await city.getByRole("button",{name:"Walk the street here"}).click();
  await expect(city.locator("#streetDoor")).toContainText("The Palace");
  await city.locator("#leaveStreet").click();
  // Ride to New Orleans and back.
  await city.locator("#places").click();
  await city.locator("#bend").click();
  await expect(city.locator("#walkthrough canvas")).toBeVisible({timeout:20000});
  await city.getByRole("button",{name:"Second Line Social",exact:true}).click();
  await expect(city.getByRole("button",{name:"Second Line Social",exact:true})).toHaveAttribute("aria-pressed","true");
  await city.getByRole("button",{name:/Nashville$/}).click();
  await expect(city.locator("#walkthrough")).toHaveCount(0);
  await city.locator("#mode").click();
  await expect(city.locator("#stage img")).toBeVisible();
  // Hold the guests still so only walking can change the picture.
  await page.emulateMedia({reducedMotion:"reduce"});
  await city.locator("#places").click();
  await city.locator('[data-id="guitars"]').click();
  await city.getByRole("button",{name:"Walk inside"}).click();
  const room=city.locator("#walkthrough canvas");
  await expect(room).toBeVisible({timeout:10000});
  await page.waitForTimeout(400);
  const entry=await room.screenshot();
  await page.waitForTimeout(400);
  expect((await room.screenshot()).equals(entry)).toBe(true);
  await page.keyboard.down("KeyW");
  await page.waitForTimeout(550);
  await page.keyboard.up("KeyW");
  expect((await room.screenshot()).equals(entry)).toBe(false);
  // Jump to a back room, then walk through its doorway from the shop.
  const vault=city.getByRole("button",{name:"Vintage vault",exact:true});
  await vault.click();
  await expect(vault).toHaveAttribute("aria-pressed","true");
  await city.getByRole("button",{name:"Shop floor",exact:true}).click();
  await expect(vault).toHaveAttribute("aria-pressed","false");
  await page.keyboard.down("KeyD");
  await expect(vault).toHaveAttribute("aria-pressed","true",{timeout:9000});
  await page.keyboard.up("KeyD");
  if(width===390)await city.getByRole("button",{name:/Exit room/}).click();
  else await page.keyboard.press("KeyE");
  await expect(room).toHaveCount(0);
  await city.locator("#enter").click();
  await expect(city.locator("#room img")).toBeVisible();
  await city.getByRole("button",{name:"Test amplifier"}).click();
  await expect(city.locator("#observations")).toContainText("Test amplifier");
  await city.locator("#room [data-close]").click();
  await page.getByRole("button",{name:/Back to career/}).click();
  await expect(page.locator("iframe[title='Nashville city']")).toHaveCount(0);
  await expect(page.locator(".clock").first()).toHaveText(week!);
});
