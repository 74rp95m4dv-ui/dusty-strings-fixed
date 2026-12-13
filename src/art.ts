/** The downloadable edition embeds these exact files, the web build fetches on demand. */
export function art(path:string){
  const embedded=(globalThis as typeof globalThis & {dustyArt?:Record<string,string>}).dustyArt;
  return embedded?.[path] ?? import.meta.env.BASE_URL+path.replace(/^\//,"");
}
