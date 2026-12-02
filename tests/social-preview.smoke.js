import assert from "node:assert/strict";
import fs from "node:fs";
const html=fs.readFileSync(new URL("../index.html",import.meta.url),"utf8");
const imageUrl="https://earthrightnow.app/assets/ern-social-card-v2.png?v=20261005-social3";
for(const [key,value] of [
["property=\"og:title\"","Live Webcams Around the World | Earth Right Now"],
["property=\"og:description\"","Explore live webcams and recently refreshed camera views from around the world. Find city skylines, snowy mountains, beaches and wildlife."],
["property=\"og:url\"","https://earthrightnow.app/"],
["property=\"og:image\"",imageUrl],
["property=\"og:image:width\"","1200"],
["property=\"og:image:height\"","630"],
["property=\"og:image:alt\"","Earth Right Now — The Live Discovery Engine. See before you go."],
["name=\"twitter:card\"","summary_large_image"],
["name=\"twitter:image\"",imageUrl]
]) assert.ok(html.includes(`<meta ${key} content="${value}">`),`missing social metadata ${key}`);
const chunks = [0, 1, 2, 3].map(index =>
  fs.readFileSync(new URL(`../assets/ern-social-card-v2.b64.${index}`, import.meta.url), "utf8").trim()
);
const png = Buffer.from(chunks.join(""), "base64");
assert.deepEqual([...png.subarray(0,8)],[137,80,78,71,13,10,26,10],"social preview must be PNG");
assert.equal(png.readUInt32BE(16),1200,"social preview width");
assert.equal(png.readUInt32BE(20),630,"social preview height");
assert.ok(png.byteLength>1000,"social preview must contain real image data");
console.log("ERN social preview metadata and 1200x630 PNG asset passed");
