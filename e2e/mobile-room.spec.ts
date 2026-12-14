import {test,expect} from "@playwright/test";

test("the menu reserves the tape close-up for a failed 3D load",async({page})=>{
  let release!:()=>void;
  const pending=new Promise<void>(resolve=>{release=resolve});
  await page.route("**/studio/mobile.bin",async route=>{
    await pending;
    await route.abort();
  });
  const loading=page.waitForRequest("**/studio/mobile.bin");
  await page.goto("/",{waitUntil:"domcontentloaded"});
  await loading;
  const tape=page.locator(".title-screen .transport");
  try {
    await expect(page.getByRole("button",{name:"New Career"})).toBeVisible();
    await expect(tape).toHaveCount(0);
  } finally {
    release();
  }
  await expect(tape).toBeVisible();
});

test("mobile studio uses a live canvas and can switch to the lightweight room",async({page})=>{
  await page.goto("/");
  const button=(name:string)=>page.getByRole("button",{name,exact:true});
  await button("New Career").click();
  await page.getByRole("textbox",{name:"Artist Name"}).fill("June Walker");
  await button("Start Career").click();
  await button("Studio").click();
  const screen=page.locator(".soundview canvas");
  await expect(page.getByRole("button",{name:/3D on|Retry 3D/})).toBeVisible();
  if(await button("Retry 3D").isVisible()){
    await expect(page.locator(".soundview .transport")).toBeVisible();
    await button("Tape deck").click();
    await button("Test transport").click();
    await expect(page.locator(".soundview .running")).toBeVisible();
    return;
  }
  await expect(screen).toBeVisible();
  const bounds=await screen.boundingBox();
  if(!bounds)throw new Error("Missing studio canvas");
  await screen.click({position:{x:bounds.width*.582,y:bounds.height*.62}});
  await expect(button("Vocal mic")).toHaveAttribute("aria-pressed","true");
  await button("Reset view").click();
  await button("Tape deck").click();
  await button("Test transport").click();
  await expect(screen).toHaveAttribute("data-playing","true");
  await page.emulateMedia({reducedMotion:"reduce"});
  await expect(screen).toHaveAttribute("data-playing","false");
  await button("Reset view").click();
  await button("3D on").click();
  await expect(page.locator(".soundview .transport")).toBeVisible();
  await button("Inspect Vocal mic").click();
  await expect(page.getByRole("img",{name:"House microphone"})).toBeVisible();
  await button("Enable 3D").click();
  await expect(button("3D on")).toBeVisible();
});
