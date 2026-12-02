import fs from "node:fs";import assert from "node:assert/strict";
const html=fs.readFileSync("index.html","utf8");
assert.match(html,/id="editorialCollections"/);
for(const slug of ["beaches-water","mountains-snow","cities-streets","wildlife-nature","calm-scenic"])assert.ok(html.includes(`href="./discover/${slug}/"`),"missing discovery collection route "+slug);
assert.match(html,/Browse live webcams and current camera views by theme/);
console.log("Phase 8 homepage exposes all evergreen editorial collections without changing truth semantics");
