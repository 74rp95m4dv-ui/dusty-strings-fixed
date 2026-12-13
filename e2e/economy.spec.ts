import { test, expect } from "@playwright/test";
import { SAVE_KEY } from "../src/persistence";

test("new careers retain team terms, route quotes and settlements",async({page})=>{
  const button=(name:string|RegExp)=>page.getByRole("button",{name,exact:true});
  const save=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)!).state,SAVE_KEY);
  await page.goto("/");
  await button("New Career").click();
  await page.getByRole("textbox",{name:"Artist Name"}).fill("Ivy West");
  await button("Blues").click();
  await button("Start Career").click();
  await button("Office").click();
  await button(/finances/i).click();
  await page.getByText("Team & commissions").click();
  await button(/Hire Booking agent/i).click();
  await expect.poll(async()=> (await save()).finance.agent).toBe(true);
  await page.reload();
  await button("Live").click();
  await page.locator("button.city-row").first().click();
  await expect(page.getByText("Due at booking",{exact:true})).toBeVisible();
  await button(/^Launch Tour \(/).click();
  await button("Launch tour").click();
  await expect.poll(async()=> (await save()).tourActive?.shows[0].booking.agent).toBe(.1);
  await page.reload();
  await page.getByRole("button",{name:/End Week/i}).first().click();
  await expect.poll(async()=> (await save()).tourHistory[0]?.receipt).toBeTruthy();
  const state=await save();
  expect(state.cashJournal[0].closing).toEqual(Math.round(state.money*100));
});
