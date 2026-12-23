// Annual CPI-U, US city average (BLS), 1990-2025. EIA regular gasoline
// starts in 1992, so the first two entries are estimates. Later years are scenarios.
const cpi = [130.7,136.2,140.3,144.5,148.2,152.4,156.9,160.5,163,166.6,
  172.2,177.1,179.9,184,188.9,195.3,201.6,207.342,215.303,214.537,
  218.056,224.939,229.594,232.957,236.736,237.017,240.007,245.12,251.107,255.657,
  258.811,270.97,292.655,304.702,313.689,321.943];
const fuel = [1.16,1.14,1.087,1.067,1.075,1.111,1.199,1.199,1.03,1.136,
  1.484,1.42,1.345,1.561,1.852,2.27,2.572,2.796,3.246,2.353,
  2.782,3.521,3.618,3.505,3.358,2.429,2.143,2.415,2.719,2.604,
  2.168,3.008,3.951,3.519,3.304,3.10];
const index = (year:number) => Math.min(35,Math.max(0,year-1990));
const future = (year:number) => 1.025 ** Math.max(0,year-2025);
export const prices = (year:number) => cpi[index(year)] / cpi[35] * future(year);
export const gasoline = (year:number) => fuel[index(year)] * future(year);
export const cents = (amount:number) => Math.round(amount*100);
export const dollars = (amount:number) => amount/100;
export const roundCash = (amount:number) => dollars(cents(amount));
export const cashText = (n:number) => n.toLocaleString("en-US",{style:"currency",currency:"USD"});
export function ticketPrice(base:number,tier:number,year?:number) {
  if (!year) return base;
  const i=tier-1;
  const old=[6,8,12,18,24,30,40][i];
  const mid=[12,15,22,35,45,65,80][i];
  const modern=[20,28,40,70,90,125,155][i];
  const rate=year<2005 ? old+(mid-old)*(year-1990)/15 : mid+(modern-mid)*Math.min(1,(year-2005)/20);
  return Math.max(1,Math.round(base / [8,12,18,25,35,55,85][i] * rate * future(year)));
}

// City centres, rounded. Road legs use great-circle distance plus a routing allowance.
export const cities:Record<string,[number,number]>={
  Nashville:[36.16,-86.78],Memphis:[35.15,-90.05],"New Orleans":[29.95,-90.07],Austin:[30.27,-97.74],
  Atlanta:[33.75,-84.39],"Muscle Shoals":[34.74,-87.67],Macon:[32.84,-83.63],Jackson:[32.3,-90.18],
  "Baton Rouge":[30.45,-91.19],Birmingham:[33.52,-86.8],Clarksdale:[34.2,-90.57],Tulsa:[36.15,-95.99],
  Dallas:[32.78,-96.8],Charlotte:[35.23,-80.84],Knoxville:[35.96,-83.92],Louisville:[38.25,-85.76],
  Chicago:[41.88,-87.63],Houston:[29.76,-95.37],"San Antonio":[29.42,-98.49],"Fort Worth":[32.75,-97.33],
  Lubbock:[33.58,-101.85],Lafayette:[30.22,-92.02],Shreveport:[32.53,-93.75],Asheville:[35.6,-82.55],
  Raleigh:[35.78,-78.64],Greenville:[34.85,-82.4],Athens:[33.95,-83.38],Savannah:[32.08,-81.09],
  Tampa:[27.95,-82.46],Jacksonville:[30.33,-81.66],Tupelo:[34.26,-88.7],Helena:[34.53,-90.59],
  "Little Rock":[34.75,-92.29],"Kansas City":[39.1,-94.58],"St. Louis":[38.63,-90.2],
  "Oklahoma City":[35.47,-97.52],Lexington:[38.04,-84.5],Bristol:[36.59,-82.19]
};
export function miles(a:string,b:string) {
  if (a===b) return 0;
  // Ground transfer equivalent for routing. The flight and cargo are billed separately.
  if(a==="London, UK"||b==="London, UK")return 960;
  const x=cities[a.split(",")[0]], y=cities[b.split(",")[0]];
  if (!x || !y) return 200;
  const r=Math.PI/180;
  const h=Math.sin((x[0]-y[0])*r/2)**2+Math.cos(x[0]*r)*Math.cos(y[0]*r)*Math.sin((x[1]-y[1])*r/2)**2;
  return Math.round(2*3959*Math.asin(Math.sqrt(h))*1.19);
}

export const studioRate = (base:number, state:{finance?:unknown;currentYear:number}) =>
  state.finance ? Math.round(base*prices(state.currentYear)) : base;
