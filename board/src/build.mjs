import { build } from "esbuild";
import { readFileSync as read, writeFileSync } from "node:fs";
const result = await build({
  entryPoints: ["main.js"],
  bundle: true,
  minify: true,
  write: false,
  globalName: "Mine",
  format: "iife",
  legalComments: "inline",
});
const notices = [
  "three",
  "motion",
  "motion-dom",
  "motion-utils",
  "framer-motion",
]
  .map(
    (name) =>
      name +
      "\n" +
      read(
        "node_modules/" + name + "/LICENSE" + (name === "three" ? "" : ".md"),
        "utf8",
      ),
  )
  .join("\n");
const html = read("template.html", "utf8")
  .replace("/*bundle*/", () =>
    result.outputFiles[0].text
      .replace(
        "QUARRY_ASSET",
        "data:image/webp;base64," + read("quarry.webp").toString("base64"),
      )
      .replaceAll("</script", "<\\/script"),
  )
  .replace("/*scene-css*/", () => read("scene.css", "utf8"));
const output = (html + "\n<!--\n" + notices + "\n-->\n").replace(
  /[ \t]+(?=\r?\n)/g,
  "",
);
if (Buffer.byteLength(output) > 5000000) throw Error("Size limit exceeded");
writeFileSync("../index.html", output);
