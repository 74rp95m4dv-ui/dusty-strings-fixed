import {build} from "vite";
import react from "@vitejs/plugin-react";
import {cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync} from "node:fs";

// Build from source, so the portable edition and web edition share all gameplay.
const screening=process.argv.includes("--screening");
const {output} = await build({
  configFile:false, plugins:[react()], publicDir:false,
  build:{write:false,assetsInlineLimit:4*1024*1024,cssCodeSplit:false,modulePreload:false,
    rollupOptions:{input:screening?"scripts/screening.tsx":"index.html",output:{inlineDynamicImports:true}}}
});
const images={};
for (const folder of screening?["air"]:["desk","studio","venues","air","wealth","directory","row","calendar","ridgeline"]) {
  for (const name of readdirSync("public/"+folder)){
    const path="/"+folder+"/"+name;
    const type=name.endsWith("png")?"png":name.endsWith("webp")?"webp":"jpeg";
    const mime=({mp4:"video/mp4",webm:"video/webm",mp3:"audio/mpeg",bin:"application/octet-stream"})[name.split(".").pop()]||"image/"+type;
    images[path]="data:"+mime+";base64,"+readFileSync("public"+path).toString("base64");
  }
}
const licenses=["@fontsource/ibm-plex-sans","@fontsource/ibm-plex-mono","@fontsource/barlow-condensed","react","react-dom","scheduler"]
  .map(pkg=>pkg+"\n"+readFileSync("node_modules/"+pkg+"/LICENSE","utf8")).join("\n");
const css=output.find(entry=>entry.fileName.endsWith(".css")).source;
const js=output.find(entry=>entry.type==="chunk").code;
const html=readFileSync("index.html","utf8")
  .replace("</head>",()=>"<style>"+css+"</style></head>")
  .replace(/<script type="module"[^>]*><\/script>/,()=>"<script>globalThis.dustyArt="+JSON.stringify(images)+"</script><script type=\"module\">"+js.replace(/<\/script/gi,"<\\/script")+"</script>");
mkdirSync("dist",{recursive:true});
if(!screening)cpSync("public/city","dist/city",{recursive:true});
writeFileSync(screening?"dist/On-the-Air.html":"dist/Dusty-Strings.html",html+"\n<!--\n"+licenses.replaceAll("-->","-- >")+"\n-->");
