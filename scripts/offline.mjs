import {build} from "vite";
import react from "@vitejs/plugin-react";
import {mkdirSync, readdirSync, readFileSync, writeFileSync} from "node:fs";

// Build from source, so the portable edition and web edition share all gameplay.
const {output} = await build({
  configFile:false, plugins:[react()], publicDir:false,
  build:{write:false,assetsInlineLimit:4*1024*1024,cssCodeSplit:false,modulePreload:false,
    rollupOptions:{output:{inlineDynamicImports:true}}}
});
const images={};
for (const folder of ["studio","venues"]) {
  for (const name of readdirSync("public/"+folder)){
    const path="/"+folder+"/"+name;
    const type=name.endsWith("webp")?"webp":"jpeg";
    images[path]=(name.endsWith(".bin")?"data:application/octet-stream":"data:image/"+type)+";base64,"+readFileSync("public"+path).toString("base64");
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
writeFileSync("dist/Dusty-Strings.html",html+"\n<!--\n"+licenses.replaceAll("-->","-- >")+"\n-->");

